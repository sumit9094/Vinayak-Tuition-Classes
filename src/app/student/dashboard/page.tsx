'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  User,
  Calendar,
  Percent,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle,
  DollarSign,
  Copy,
  Check,
  Download,
  X,
  Home,
  ChevronRight,
} from 'lucide-react';
import QRCode from 'qrcode';
import { MONTHLY_FEE_BY_STANDARD } from '@/lib/constants';
import { ListSkeleton } from '@/components/ui/Skeleton';

interface AttendanceRecord {
  _id: string;
  subject: string;
  branch: string;
  date: string;
  status: 'present' | 'absent';
}

interface TestMarkRecord {
  _id: string;
  subject: string;
  branch: string;
  testName: string;
  marksObtained: number;
  totalMarks: number;
  createdAt: string;
}

function StudentDashboardContent() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const searchParams = useSearchParams();

  const subjects = user?.subjects || [];
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  const initialTab = (searchParams.get('tab') as any) || 'home';
  const [activeTab, setActiveTab] = useState<'home' | 'attendance' | 'marks' | 'fees' | 'profile'>(
    ['home', 'attendance', 'marks', 'fees', 'profile'].includes(initialTab) ? initialTab : 'home'
  );

  const handleTabChange = (tab: 'home' | 'attendance' | 'marks' | 'fees' | 'profile') => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  };

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [marks, setMarks] = useState<TestMarkRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [feesBreakdown, setFeesBreakdown] = useState<any[]>([]);
  const [totalPendingFees, setTotalPendingFees] = useState<number>(0);
  const [upiSettings, setUpiSettings] = useState<{ upiId: string; upiPayeeName: string } | null>(null);

  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [cleanUpiId, setCleanUpiId] = useState<string>('');
  const [cleanPayeeName, setCleanPayeeName] = useState<string>('');
  const [downloadingReceiptId, setDownloadingReceiptId] = useState<string | null>(null);

  const handleDownloadReceipt = async (paymentId: string, monthYear: string) => {
    if (!paymentId) return;
    setDownloadingReceiptId(paymentId);
    try {
      const res = await fetch(`/api/fees/receipt/${paymentId}`);
      if (!res.ok) {
        let errText = 'Failed to download receipt';
        try {
          const errJson = await res.json();
          errText = errJson.error || errText;
        } catch {}
        alert(`Receipt Download Error: ${errText}`);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${monthYear}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Network error downloading receipt. Please try again.');
    } finally {
      setDownloadingReceiptId(null);
    }
  };

  useEffect(() => {
    if (showPayModal) {
      window.history.pushState({ modalOpen: true }, '');
      const handlePopState = () => setShowPayModal(false);
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [showPayModal]);

  const handleOpenPayModal = async () => {
    if (!upiSettings?.upiId) return;
    const sanitizedUpiId = (upiSettings.upiId || '').replace(/\s+/g, '').trim();
    const sanitizedPayeeName = (upiSettings.upiPayeeName || 'Vinayak Tuition Classes').trim();
    const cleanStudentName = (user?.name || 'Student').replace(/[^a-zA-Z0-9\s]/g, '').trim();

    const paParam = encodeURIComponent(sanitizedUpiId);
    const pnParam = encodeURIComponent(sanitizedPayeeName);
    const tnParam = encodeURIComponent(`${cleanStudentName}-Fee`);
    const upiParams = `pa=${paParam}&pn=${pnParam}&am=${totalPendingFees}&cu=INR&tn=${tnParam}`;

    setCleanUpiId(sanitizedUpiId);
    setCleanPayeeName(sanitizedPayeeName);

    try {
      const qrLink = `upi://pay?${upiParams}`;
      const url = await QRCode.toDataURL(qrLink, { width: 240, margin: 2 });
      setQrDataUrl(url);
    } catch (err) {
      console.error('QR generation error:', err);
    }

    setShowPayModal(true);
  };

  const handleCopyUpi = () => {
    if (!cleanUpiId) return;
    navigator.clipboard.writeText(cleanUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const formatMonthLabel = (monthYearStr: string) => {
    if (!monthYearStr) return '';
    const [year, month] = monthYearStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('default', { month: 'long', year: 'numeric' });
  };

  useEffect(() => {
    const subjectParam = searchParams.get('subject');
    if (subjectParam && subjects.includes(subjectParam)) {
      setSelectedSubject(subjectParam);
    } else if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0]);
    }

    const tab = searchParams.get('tab');
    if (tab && ['home', 'attendance', 'marks', 'fees', 'profile'].includes(tab)) {
      setActiveTab(tab as any);
    }
  }, [searchParams, subjects, selectedSubject]);

  useEffect(() => {
    if (!selectedSubject || !user?.branch) return;

    const fetchSubjectData = async () => {
      setLoading(true);
      setError(null);
      try {
        const queryParams = new URLSearchParams({
          branch: user.branch || '',
          subject: selectedSubject,
        });

        const [attRes, marksRes] = await Promise.all([
          fetch(`/api/attendance?${queryParams.toString()}`),
          fetch(`/api/marks?${queryParams.toString()}`),
        ]);

        if (attRes.ok && marksRes.ok) {
          const attData = await attRes.json();
          const marksData = await marksRes.json();
          setAttendance(attData.records || []);
          setMarks(marksData.records || []);
        } else {
          setError('Failed to retrieve performance logs');
        }
      } catch {
        setError('Network error. Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchSubjectData();
  }, [selectedSubject, user]);

  useEffect(() => {
    if (!user?._id) return;
    const fetchFees = async () => {
      try {
        const feesRes = await fetch(`/api/fees/${user._id}`);
        if (feesRes.ok) {
          const data = await feesRes.json();
          setFeesBreakdown(data.breakdown || []);
          const pendingTotal = (data.breakdown || [])
            .filter((b: any) => !b.paid)
            .reduce((sum: number, b: any) => sum + b.amount, 0);
          setTotalPendingFees(pendingTotal);
        }
      } catch (e) {
        console.error('Fetch student fees error:', e);
      }
    };
    fetchFees();
  }, [user]);

  useEffect(() => {
    const fetchUpiSettings = async () => {
      try {
        const res = await fetch('/api/settings/upi');
        if (res.ok) {
          const data = await res.json();
          setUpiSettings(data);
        }
      } catch (e) {
        console.error('Error fetching UPI settings:', e);
      }
    };
    fetchUpiSettings();
  }, []);

  const totalClasses = attendance.length;
  const presentCount = attendance.filter((r) => r.status === 'present').length;
  const attendanceRate = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 100;

  const averageTestScore =
    marks.length > 0
      ? Math.round(
          (marks.reduce((acc, curr) => acc + curr.marksObtained / curr.totalMarks, 0) / marks.length) * 100
        )
      : 0;

  const tabs = [
    { id: 'home', labelEN: 'Home', labelGJ: 'હોમ', icon: Home },
    { id: 'attendance', labelEN: 'Attendance', labelGJ: 'હાજરી', icon: Calendar },
    { id: 'marks', labelEN: 'Marks', labelGJ: 'ગુણ', icon: Award },
    { id: 'fees', labelEN: 'Fees', labelGJ: 'ફી', icon: DollarSign },
    { id: 'profile', labelEN: 'Profile', labelGJ: 'પ્રોફાઇલ', icon: User },
  ] as const;

  return (
    <div className="max-w-3xl w-full mx-auto px-4 py-6 pb-28 space-y-6 text-left">
      {/* Simple Greeting Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
          {language === 'EN' ? `Hi, ${user?.name}` : `નમસ્તે, ${user?.name}`}
        </h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Std. {user?.standard || '10'} • {user?.branch || 'Vinayak'}
        </p>
      </div>

      {/* Desktop Tabs */}
      <div className="hidden lg:flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors ${
                isActive
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {language === 'GJ' ? tab.labelGJ : tab.labelEN}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-sm font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Subject Filter (shown on Home, Attendance, Marks) */}
      {(activeTab === 'home' || activeTab === 'attendance' || activeTab === 'marks') && subjects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors border ${
                selectedSubject === sub
                  ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* TAB 1: HOME */}
      {activeTab === 'home' && (
        <div className="space-y-4">
          {totalPendingFees > 0 && (
            <div className="rounded-2xl bg-[#8B5CF6] text-white p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-white/80">
                  {language === 'EN' ? 'Pending Fees' : 'બાકી ફી'}
                </p>
                <p className="text-2xl font-black mt-1">₹{totalPendingFees.toLocaleString('en-IN')}</p>
              </div>
              <button
                type="button"
                onClick={() => handleTabChange('fees')}
                className="min-h-[48px] px-6 rounded-xl bg-white text-[#8B5CF6] font-bold text-sm shrink-0 hover:bg-slate-100 transition-colors"
              >
                {language === 'EN' ? 'Pay Now' : 'ફી ભરો'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleTabChange('attendance')}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left flex items-center justify-between gap-4 hover:border-[#8B5CF6] transition-colors"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {language === 'EN' ? 'Attendance' : 'હાજરી'}
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">{attendanceRate}%</p>
                <p className="text-xs text-slate-500">
                  {presentCount} / {totalClasses} days
                </p>
              </div>
              <div className="flex items-center gap-2 text-[#8B5CF6]">
                <Percent className="w-6 h-6" />
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('marks')}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left flex items-center justify-between gap-4 hover:border-[#8B5CF6] transition-colors"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {language === 'EN' ? 'Latest Test' : 'છેલ્લો ટેસ્ટ'}
                </span>
                <p className="text-3xl font-black text-slate-900 dark:text-white">
                  {marks.length > 0 ? `${marks[0].marksObtained}/${marks[0].totalMarks}` : '—'}
                </p>
                <p className="text-xs text-slate-500 truncate max-w-[160px]">
                  {marks.length > 0 ? marks[0].testName : 'No tests yet'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-[#8B5CF6]">
                <Award className="w-6 h-6" />
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {language === 'EN' ? 'Attendance' : 'હાજરી'}
            </h2>
            <span className="text-sm font-bold text-[#8B5CF6]">{attendanceRate}%</span>
          </div>

          {loading ? (
            <ListSkeleton count={4} />
          ) : attendance.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
              No attendance records for {selectedSubject || 'this subject'} yet.
            </div>
          ) : (
            <div className="space-y-2">
              {attendance.map((rec) => (
                <div
                  key={rec._id}
                  className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {new Date(rec.date).toLocaleDateString(language === 'EN' ? 'en-US' : 'gu-IN', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-xs text-slate-500">{rec.subject}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      rec.status === 'present' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                    }`}
                  >
                    {rec.status === 'present' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span>{rec.status === 'present' ? 'Present' : 'Absent'}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MARKS */}
      {activeTab === 'marks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {language === 'EN' ? 'Test Marks' : 'ટેસ્ટ ગુણ'}
            </h2>
            <span className="text-sm font-bold text-[#8B5CF6]">Avg {averageTestScore}%</span>
          </div>

          {loading ? (
            <ListSkeleton count={4} />
          ) : marks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
              No marks uploaded for {selectedSubject || 'this subject'} yet.
            </div>
          ) : (
            <div className="space-y-2">
              {marks.map((mark) => {
                const pct = Math.round((mark.marksObtained / mark.totalMarks) * 100);
                return (
                  <div
                    key={mark._id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{mark.testName}</p>
                      <p className="text-xs text-slate-500">
                        {mark.subject} • {new Date(mark.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-black text-[#8B5CF6]">
                        {mark.marksObtained}/{mark.totalMarks}
                      </p>
                      <p className="text-xs font-semibold text-slate-500">{pct}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FEES (Stacked Cards — zero horizontal scroll) */}
      {activeTab === 'fees' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {language === 'EN' ? 'Pending Amount' : 'બાકી રકમ'}
                </p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  ₹{totalPendingFees.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500">
                  {language === 'EN' ? 'Monthly Fee' : 'માસિક ફી'}
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  ₹{(MONTHLY_FEE_BY_STANDARD[user?.standard || ''] || 0).toLocaleString()}
                </p>
              </div>
            </div>

            {upiSettings?.upiId && totalPendingFees > 0 && (
              <button
                type="button"
                onClick={handleOpenPayModal}
                className="w-full min-h-[48px] rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <DollarSign className="w-4 h-4" />
                <span>{language === 'EN' ? 'Pay Fees Online' : 'ઓનલાઇન ફી ચૂકવો'}</span>
              </button>
            )}
          </div>

          {feesBreakdown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
              No fee records configured yet.
            </div>
          ) : (
            <div className="space-y-2">
              {feesBreakdown.map((item) => (
                <div
                  key={item.monthYear}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatMonthLabel(item.monthYear)}
                    </p>
                    <p className="text-xs text-slate-500">
                      ₹{item.amount.toLocaleString()}
                      {item.paid && item.paidAt
                        ? ` • ${item.mode || 'Paid'} (${new Date(item.paidAt).toLocaleDateString()})`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.paid ? (
                      item.paymentId ? (
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(item.paymentId, item.monthYear)}
                          disabled={downloadingReceiptId === item.paymentId}
                          className="min-h-[44px] px-4 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] font-bold text-xs flex items-center gap-1.5 hover:bg-[#8B5CF6]/20 disabled:opacity-50"
                        >
                          <Download className="w-4 h-4" />
                          <span>
                            {downloadingReceiptId === item.paymentId
                              ? language === 'EN'
                                ? 'Saving...'
                                : 'સેવ...'
                              : language === 'EN'
                              ? 'Receipt'
                              : 'રસીદ'}
                          </span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Paid</span>
                      )
                    ) : (
                      <span className="text-xs font-bold text-red-500">Pending</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PROFILE */}
      {activeTab === 'profile' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name}</h2>
            <p className="text-xs text-slate-500">
              Std. {user?.standard || '10'} • {user?.branch}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Email</span>
              <span className="font-semibold text-slate-900 dark:text-white">{user?.email || 'N/A'}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Phone</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {(user as any)?.phone || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Subjects</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {subjects.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay Fees Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/60">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {language === 'EN' ? 'Pay Fees' : 'ફી ચૂકવો'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#8B5CF6]/10 text-center">
              <p className="text-xs font-semibold text-[#8B5CF6]">
                {language === 'EN' ? 'Amount Due' : 'ભરવાપાત્ર રકમ'}
              </p>
              <p className="text-3xl font-black text-[#8B5CF6] mt-1">
                ₹{totalPendingFees.toLocaleString()}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Payee</span>
                <span className="font-bold text-slate-900 dark:text-white">{cleanPayeeName}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="font-bold text-[#8B5CF6] truncate">{cleanUpiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  {copiedUpi ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {qrDataUrl && (
              <div className="text-center space-y-4">
                <img
                  src={qrDataUrl}
                  alt="UPI QR Code"
                  className="w-44 h-44 mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-2"
                />
                <a
                  href={qrDataUrl}
                  download="Vinayak_Tuition_UPI_QR.png"
                  className="w-full min-h-[48px] rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{language === 'EN' ? 'Download QR Code' : 'QR કોડ ડાઉનલોડ કરો'}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fixed Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 backdrop-blur-md">
        <div className="max-w-md mx-auto flex items-center justify-around px-2 py-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`min-h-[52px] flex-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                  isActive ? 'text-[#8B5CF6] font-bold' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px]">{language === 'GJ' ? item.labelGJ : item.labelEN}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto p-4">
          <ListSkeleton count={4} />
        </div>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}
