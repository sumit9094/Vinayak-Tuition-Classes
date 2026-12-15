'use client';
import { SkeletonCards, SkeletonRows } from '@/components/ui/Skeleton';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import PushNotificationRow from '@/components/push/PushNotificationRow';
import PushEnableBanner from '@/components/push/PushEnableBanner';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { isOfflineNow, offlineWriteMsg } from '@/lib/offlineWriteGuard';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { 
  User, 
  MapPin, 
  BookOpen, 
  Calendar, 
  GraduationCap, 
  Percent, 
  Award,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  IndianRupee,
  CreditCard,
  Briefcase,
  TrendingUp,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Download,
  Loader2,
  X,
  Home,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MONTHLY_FEE_BY_STANDARD } from '@/lib/constants';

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

const subjectIcon = (s: string) => {
  const k = s.toLowerCase();
  if (k.includes('account')) return CreditCard;
  if (k.includes('business')) return Briefcase;
  if (k.includes('econom')) return TrendingUp;
  if (k.includes('stat')) return BarChart3;
  return BookOpen;
};

function SummaryCard({ onClick, Icon, iconClass, badge, badgeClass, label, children }: {
  onClick: () => void; Icon: React.ElementType; iconClass: string; badge: string; badgeClass: string; label: string; children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick}
      className="relative text-left rounded-2xl glass p-4 shadow-sm active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[132px] cursor-pointer">
      <div className="flex items-start justify-between gap-2">
        <div className={`p-2 rounded-xl ${iconClass}`}><Icon className="w-4 h-4" /></div>
        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full whitespace-nowrap ${badgeClass}`}>{badge}</span>
      </div>
      <div className="mt-2.5 pr-5 min-w-0">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">{label}</span>
        {children}
      </div>
      <ChevronRight className="absolute bottom-3.5 right-3 w-4 h-4 text-slate-300 dark:text-slate-600" />
    </button>
  );
}

function StudentDashboardContent() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const subjects = user?.subjects || [];
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  const validStudentTabs = ['home', 'attendance', 'marks', 'fees', 'profile'];
  const [activeTab, setActiveTab] = useState<'home' | 'attendance' | 'marks' | 'fees' | 'profile'>(() => {
    const param = (searchParams.get('tab') || '').toLowerCase();
    if (validStudentTabs.includes(param)) return param as any;
    if (typeof window !== 'undefined') {
      const saved = (sessionStorage.getItem('vtc_student_tab') || '').toLowerCase();
      if (validStudentTabs.includes(saved)) return saved as any;
    }
    return 'home';
  });

  const syncStudentParams = (nextTab: string, nextSubject: string) => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('vtc_student_tab', nextTab);
        if (nextSubject) sessionStorage.setItem('vtc_student_subject', nextSubject);
      } catch {}
    }
    const params = new URLSearchParams();
    if (nextTab) params.set('tab', nextTab);
    if (nextSubject) params.set('subject', nextSubject);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    syncStudentParams(tab, selectedSubject);
  };

  const handleSubjectChange = (sub: string) => {
    setSelectedSubject(sub);
    syncStudentParams(activeTab, sub);
  };

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [marks, setMarks] = useState<TestMarkRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Student fees breakdown
  const [feesBreakdown, setFeesBreakdown] = useState<any[]>([]);
  const [totalPendingFees, setTotalPendingFees] = useState<number>(0);
  const [upiSettings, setUpiSettings] = useState<{ upiId: string, upiPayeeName: string } | null>(null);

  // Pay Now Modal & QR states
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [payUpiLink, setPayUpiLink] = useState<string>('');
  const [cleanUpiId, setCleanUpiId] = useState<string>('');
  const [cleanPayeeName, setCleanPayeeName] = useState<string>('');

  // Payment Notification States & Rate Limiting Cooldown
  const [notifyingPayment, setNotifyingPayment] = useState<boolean>(false);
  const [notifySuccessMsg, setNotifySuccessMsg] = useState<string | null>(null);
  const [downloadingReceiptId, setDownloadingReceiptId] = useState<string | null>(null);

  const handleDownloadReceipt = async (paymentId: string, monthYear: string) => {
    if (!paymentId) return;
    if (isOfflineNow()) {
      alert(offlineWriteMsg(language === 'GJ'));
      return;
    }
    setDownloadingReceiptId(paymentId);
    try {
      const res = await fetch(`/api/fees/receipt/${paymentId}`);

      if (!res.ok) {
        let errText = language === 'GJ' ? 'રસીદ ડાઉનલોડ કરવામાં નિષ્ફળ' : 'Failed to download receipt';
        try {
          const errJson = await res.json();
          errText = errJson.error || errText;
        } catch (e) {}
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
    } catch (err: any) {
      console.error('Download receipt error:', err);
      alert(language === 'GJ' ? 'રસીદ ડાઉનલોડ કરવામાં નેટવર્ક ભૂલ. ફરી પ્રયાસ કરો.' : 'Network error downloading receipt. Please try again.');
    } finally {
      setDownloadingReceiptId(null);
    }
  };


  // Mobile Hardware Back-Button Listener for Pay Modal
  useEffect(() => {
    if (showPayModal) {
      window.history.pushState({ modalOpen: true }, '');
      const handlePopState = () => setShowPayModal(false);
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [showPayModal]);

  // Fallback state for UPI app launch
  const [showUpiFallbackNote, setShowUpiFallbackNote] = useState<boolean>(false);

  const handleUpiClick = () => {
    setTimeout(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        setShowUpiFallbackNote(true);
      }
    }, 1500);
  };

  const handleOpenPayModal = async () => {
    if (!upiSettings?.upiId) return;
    setShowUpiFallbackNote(false);
    const sanitizedUpiId = (upiSettings.upiId || '').replace(/\s+/g, '').trim();
    const sanitizedPayeeName = (upiSettings.upiPayeeName || 'Vinayak Tuition Classes').trim();
    const cleanStudentName = (user?.name || 'Student').replace(/[^a-zA-Z0-9\s]/g, '').trim();

    const paParam = encodeURIComponent(sanitizedUpiId);
    const pnParam = encodeURIComponent(sanitizedPayeeName);
    const tnParam = encodeURIComponent(`${cleanStudentName}-Fee`);
    
    const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
    const upiParams = `pa=${paParam}&pn=${pnParam}&am=${totalPendingFees}&cu=INR&tn=${tnParam}`;

    // For Android, use intent:// scheme (without package restriction so all UPI apps appear in chooser)
    const androidIntentLink = `intent://pay?${upiParams}#Intent;scheme=upi;end`;
    const standardUpiLink = `upi://pay?${upiParams}`;

    const targetLink = isAndroid ? androidIntentLink : standardUpiLink;

    setCleanUpiId(sanitizedUpiId);
    setCleanPayeeName(sanitizedPayeeName);
    setPayUpiLink(targetLink);

    try {
      // Use standard upi:// scheme for QR code generation
      const QRCode = (await import('qrcode')).default;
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

  // Handle deep-linked tab auto-select and subject parameter (with sessionStorage fallback)
  useEffect(() => {
    const subjectParam = searchParams.get('subject') || '';
    const savedSubject = typeof window !== 'undefined' ? (sessionStorage.getItem('vtc_student_subject') || '') : '';
    if (subjectParam && subjects.includes(subjectParam)) {
      setSelectedSubject(subjectParam);
    } else if (savedSubject && subjects.includes(savedSubject) && !selectedSubject) {
      setSelectedSubject(savedSubject);
    } else if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0]);
    }

    const tab = (searchParams.get('tab') || '').toLowerCase();
    if (tab && validStudentTabs.includes(tab)) {
      setActiveTab(tab as any);
    }
  }, [searchParams, subjects]);

  const subjectCacheRef = useRef<Record<string, { attendance: AttendanceRecord[]; marks: TestMarkRecord[] }>>({});

  // Fetch data when subject changes (cached per subject)
  useEffect(() => {
    if (!selectedSubject || !user?.branch) return;

    const cached = subjectCacheRef.current[selectedSubject];
    if (cached) {
      setAttendance(cached.attendance);
      setMarks(cached.marks);
      return;
    }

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
          const attList = attData.records || [];
          const marksList = marksData.records || [];
          subjectCacheRef.current[selectedSubject] = { attendance: attList, marks: marksList };
          setAttendance(attList);
          setMarks(marksList);
        } else if (attRes.status === 503 || marksRes.status === 503) {
          if (attendance.length === 0 && marks.length === 0) {
            setError(
              language === 'GJ'
                ? 'હજુ કોઈ સાચવેલો ડેટા નથી. એકવાર ઇન્ટરનેટ જોડો.'
                : 'No saved data yet. Connect to the internet once.'
            );
          }
        } else {
          setError(language === 'GJ' ? 'પર્ફોર્મન્સ માહિતી મેળવવામાં નિષ્ફળ' : 'Failed to retrieve performance logs');
        }
      } catch (err) {
        console.error('Fetch student data error:', err);
        if (attendance.length === 0 && marks.length === 0) {
          setError(
            language === 'GJ'
              ? 'હજુ કોઈ સાચવેલો ડેટા નથી. એકવાર ઇન્ટરનેટ જોડો.'
              : 'No saved data yet. Connect to the internet once.'
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSubjectData();
  }, [selectedSubject, user]);

  // Fetch fees breakdown when student profile loads
  const fetchFees = async () => {
    if (!user?._id) return;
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

  useEffect(() => {
    fetchFees();
  }, [user]);

  // Fetch UPI Settings only when Fees tab is active
  useEffect(() => {
    if (activeTab !== 'fees' || upiSettings) return;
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
  }, [activeTab, upiSettings]);

  // Calculate statistics
  const totalClasses = attendance.length;
  const presentCount = attendance.filter(r => r.status === 'present').length;
  const absentCount = totalClasses - presentCount;
  const attendanceRate = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 100;

  const averageTestScore = marks.length > 0
    ? Math.round(
        (marks.reduce((acc, curr) => acc + (curr.marksObtained / curr.totalMarks), 0) / marks.length) * 100
      )
    : 0;

  const isGj = language === 'GJ';
  const firstName = (user?.name || (isGj ? 'વિદ્યાર્થી' : 'Student')).split(' ')[0];
  const sortedAttendance = [...attendance].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 max-w-5xl flex-grow flex flex-col justify-start text-left pb-24">
      {/* Compact Header */}
      <div className="mb-3 space-y-1">
        <div className="flex items-center gap-2.5">
          {activeTab === 'home' ? (
            <Link
              href="/"
              aria-label={isGj ? 'પાછળ' : 'Back'}
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#8B5CF6] shadow-sm shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => handleTabChange('home')}
              aria-label={isGj ? 'પાછળ' : 'Back'}
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#8B5CF6] shadow-sm shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight truncate">
            {isGj ? `નમસ્તે, ${firstName}` : `Hi, ${firstName}`}
          </h1>
        </div>
        <p className="text-xs font-semibold text-slate-400 pl-11">
          {isGj ? 'ધોરણ' : 'Std.'} {user?.standard || '10'} • {user?.branch || 'Vinayak'}
        </p>
      </div>

      {/* Single Sticky Subject Strip (Home, Attendance, Marks only when > 1 subject) */}
      {(activeTab === 'home' || activeTab === 'attendance' || activeTab === 'marks') && subjects.length > 1 && (
        <div className="sticky top-[56px] z-30 bg-slate-50/95 dark:bg-darkObsidian/95 backdrop-blur py-2 -mx-4 px-4 sm:-mx-6 sm:px-6 mb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => handleSubjectChange(sub)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition-all border shrink-0 cursor-pointer ${
                  selectedSubject === sub
                    ? 'bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                }`}
              >
                {React.createElement(subjectIcon(sub), { className: 'w-3.5 h-3.5' })}
                <span>{sub}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Global Error Banner */}
      {error && (
        <div className="flex items-center gap-2 p-4 mb-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: HOME OVERVIEW SCREEN */}
      {activeTab === 'home' && (
        <div className="space-y-4">
          <PushEnableBanner isGj={isGj} />
          {/* 4 Interactive Summary Cards Grid */}
          {loading ? (
            <SkeletonCards count={4} />
          ) : (
          <div className="grid grid-cols-2 gap-3">
            <SummaryCard onClick={() => handleTabChange('attendance')} Icon={Percent}
              iconClass="bg-emerald-500/10 text-emerald-500" badge={`${presentCount}/${totalClasses}`}
              badgeClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              label={isGj ? 'હાજરી' : 'Attendance'}>
              <span className="text-2xl font-black text-slate-900 dark:text-white">{attendanceRate}%</span>
            </SummaryCard>

            <SummaryCard onClick={() => handleTabChange('marks')} Icon={Award}
              iconClass="bg-blue-500/10 text-blue-500" badge={isGj ? `સરેરાશ ${averageTestScore}%` : `Avg ${averageTestScore}%`}
              badgeClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
              label={isGj ? 'છેલ્લો સ્કોર' : 'Latest Score'}>
              <span className="text-2xl font-black text-slate-900 dark:text-white block truncate">
                {marks.length > 0 ? `${marks[0].marksObtained}/${marks[0].totalMarks}` : (isGj ? 'કોઈ ટેસ્ટ નથી' : 'No Tests')}
              </span>
              {marks.length > 0 && (
                <span className="text-[11px] font-bold text-slate-400 block truncate">
                  <span className="text-[#8B5CF6]">{Math.round((marks[0].marksObtained / marks[0].totalMarks) * 100)}%</span> {marks[0].testName}
                </span>
              )}
            </SummaryCard>

            <SummaryCard onClick={() => handleTabChange('fees')} Icon={IndianRupee}
              iconClass={totalPendingFees > 0 ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}
              badge={totalPendingFees > 0 ? (isGj ? 'બાકી' : 'Pending') : (isGj ? 'ચૂકવેલ' : 'Paid')}
              badgeClass={totalPendingFees > 0 ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}
              label={isGj ? 'ફી' : 'Fees'}>
              <span className={`text-2xl font-black block ${totalPendingFees > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                {totalPendingFees > 0 ? `₹${totalPendingFees.toLocaleString('en-IN')}` : (isGj ? 'બધું ચૂકવેલ ✓' : 'All Paid ✓')}
              </span>
            </SummaryCard>

            <SummaryCard onClick={() => handleTabChange('profile')} Icon={User}
              iconClass="bg-purple-500/10 text-[#8B5CF6]" badge={`Std. ${user?.standard || '10'}`}
              badgeClass="bg-[#8B5CF6]/10 text-[#8B5CF6]"
              label={isGj ? 'પ્રોફાઇલ' : 'Profile'}>
              <span className="text-base font-black text-slate-900 dark:text-white block truncate">{firstName}</span>
              <span className="text-[11px] font-semibold text-slate-400 block truncate">{user?.branch}</span>
            </SummaryCard>
          </div>
          )}
        </div>
      )}

      {/* TAB 2: ATTENDANCE LOG */}
      {activeTab === 'attendance' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {presentCount} {isGj ? 'હાજર' : 'Present'} • {absentCount} {isGj ? 'ગેરહાજર' : 'Absent'}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
              attendanceRate >= 75
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : attendanceRate >= 60
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'bg-red-500/10 text-red-500'
            }`}>
              {attendanceRate}%
            </span>
          </div>

          {loading ? (
            <SkeletonRows rows={4} />
          ) : sortedAttendance.length === 0 ? (
            <div className="text-center py-12 text-xs font-semibold border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-2 p-6">
              <Clock className="w-8 h-8 text-slate-300 dark:text-slate-700" />
              <span className="text-sm font-black text-slate-700 dark:text-slate-300">{isGj ? 'હાજરીની કોઈ નોંધ નથી' : 'No attendance logs'}</span>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden shadow-sm">
              {sortedAttendance.map((rec) => (
                <div key={rec._id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 text-left">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {new Date(rec.date).toLocaleDateString(isGj ? 'gu-IN' : 'en-GB', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                    {subjects.length > 1 && (
                      <span className="text-[11px] font-semibold text-slate-400 block truncate">
                        {rec.subject}
                      </span>
                    )}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                    rec.status === 'present'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-red-500/10 text-red-500'
                  }`}>
                    {rec.status === 'present' ? (isGj ? 'હાજર' : 'Present') : (isGj ? 'ગેરહાજર' : 'Absent')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MARKS & TEST GRADES */}
      {activeTab === 'marks' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {marks.length} {isGj ? 'ટેસ્ટ' : marks.length === 1 ? 'Test' : 'Tests'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#8B5CF6]/10 text-[#8B5CF6]">
              {isGj ? `સરેરાશ ${averageTestScore}%` : `Avg ${averageTestScore}%`}
            </span>
          </div>

          {loading ? (
            <SkeletonRows rows={4} />
          ) : marks.length === 0 ? (
            <div className="text-center py-12 text-xs font-semibold border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-2 p-6">
              <Award className="w-8 h-8 text-slate-300 dark:text-slate-700" />
              <span className="text-sm font-black text-slate-700 dark:text-slate-300">{isGj ? 'કોઈ ટેસ્ટ પરિણામ નથી' : 'No test results'}</span>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden shadow-sm">
              {marks.map((mark) => {
                const pct = Math.round((mark.marksObtained / mark.totalMarks) * 100);
                return (
                  <div key={mark._id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0 text-left">
                      <span className="text-sm font-black text-slate-900 dark:text-white block truncate">
                        {mark.testName}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 block truncate">
                        {mark.subject} • {new Date(mark.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                        {mark.marksObtained}/{mark.totalMarks}
                      </span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        pct >= 80
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : pct >= 50
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-red-500/10 text-red-500'
                      }`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FEES STATUS & ONLINE PAYMENT */}
      {activeTab === 'fees' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm text-left space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {isGj ? 'બાકી' : 'Pending'}
                </span>
                <span className={`text-3xl font-black block mt-0.5 ${totalPendingFees > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {totalPendingFees > 0 ? `₹${totalPendingFees.toLocaleString('en-IN')}` : (isGj ? 'બધું ચૂકવેલ ✓' : 'All paid ✓')}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                ₹{(MONTHLY_FEE_BY_STANDARD[user?.standard || ''] || 0).toLocaleString()}/{isGj ? 'મહિનો' : 'month'}
              </span>
            </div>

            {upiSettings?.upiId && totalPendingFees > 0 && (
              <button
                onClick={handleOpenPayModal}
                className="w-full inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
              >
                <IndianRupee className="w-4 h-4" />
                <span>{isGj ? 'ફી ઓનલાઇન ભરો' : 'Pay Fees Online'}</span>
              </button>
            )}

            {feesBreakdown.length === 0 ? (
              <div className="text-center py-10 text-xs font-semibold text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                {isGj ? 'હજી સુધી કોઈ ફી રેકોર્ડ નથી.' : 'No fee records configured yet.'}
              </div>
            ) : (
              <>
                {/* Mobile-only fee cards */}
                <div className="sm:hidden space-y-2.5 mt-4">
                  {feesBreakdown.map((item) => (
                    <div
                      key={item.monthYear}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {formatMonthLabel(item.monthYear)}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          ₹{item.amount.toLocaleString()}
                          {item.paid ? ` • ${item.mode || 'paid'}` : ''}
                          {item.paid && item.paidAt ? ` • ${new Date(item.paidAt).toLocaleDateString()}` : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.paid ? (
                          <>
                            <span className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              <Check className="w-3 h-3" />
                              <span>{language === 'GJ' ? 'ચૂકવેલ' : 'Paid'}</span>
                            </span>
                            {item.paymentId && (
                              <button
                                onClick={() => handleDownloadReceipt(item.paymentId, item.monthYear)}
                                disabled={downloadingReceiptId === item.paymentId}
                                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl text-[10px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6] hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/20 transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
                                title={language === 'EN' ? 'Download Fee Receipt PDF' : 'ફી રસીદ PDF ડાઉનલોડ કરો'}
                              >
                                {downloadingReceiptId === item.paymentId ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-[#8B5CF6]" />
                                ) : (
                                  <Download className="w-3 h-3 text-[#8B5CF6]" />
                                )}
                                <span>
                                  {downloadingReceiptId === item.paymentId
                                    ? (language === 'EN' ? 'Saving...' : 'સેવ...')
                                    : (language === 'EN' ? 'Receipt' : 'રસીદ')}
                                </span>
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                            <AlertCircle className="w-3 h-3" />
                            <span>{language === 'GJ' ? 'બાકી' : 'Pending'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop & tablet table */}
                <div className="hidden sm:block overflow-x-auto w-full mt-4 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                <table className="min-w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-black tracking-wider text-slate-400">
                      <th className="py-3 px-4">{language === 'GJ' ? 'મહિનો' : 'Month'}</th>
                      <th className="py-3 px-4">{language === 'GJ' ? 'માસિક ફી' : 'Rate / Amount'}</th>
                      <th className="py-3 px-4">{language === 'GJ' ? 'ચુકવણી પદ્ધતિ' : 'Payment Mode'}</th>
                      <th className="py-3 px-4">{language === 'GJ' ? 'ચુકવણી તારીખ' : 'Payment Date'}</th>
                      <th className="py-3 px-4 text-right">{language === 'GJ' ? 'સ્થિતિ' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {feesBreakdown.map((item) => {
                      return (
                        <tr key={item.monthYear} className="text-xs">
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-200">
                            {formatMonthLabel(item.monthYear)}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300">
                            ₹{item.amount.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400 capitalize">
                            {item.paid ? item.mode : '-'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-400">
                            {item.paid && item.paidAt ? new Date(item.paidAt).toLocaleDateString() : '-'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {item.paid ? (
                              <div className="flex items-center justify-end space-x-2">
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                  <Check className="w-3 h-3" />
                                  <span>{language === 'GJ' ? 'ચૂકવેલ' : 'Paid'}</span>
                                </span>
                                {item.paymentId && (
                                  <button
                                    onClick={() => handleDownloadReceipt(item.paymentId, item.monthYear)}
                                    disabled={downloadingReceiptId === item.paymentId}
                                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl text-[10px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6] hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/20 transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
                                    title={language === 'EN' ? 'Download Fee Receipt PDF' : 'ફી રસીદ PDF ડાઉનલોડ કરો'}
                                  >
                                    {downloadingReceiptId === item.paymentId ? (
                                      <Loader2 className="w-3 h-3 animate-spin text-[#8B5CF6]" />
                                    ) : (
                                      <Download className="w-3 h-3 text-[#8B5CF6]" />
                                    )}
                                    <span>
                                      {downloadingReceiptId === item.paymentId
                                        ? (language === 'EN' ? 'Saving...' : 'સેવ થઈ રહ્યું છે...')
                                        : (language === 'EN' ? 'Receipt' : 'રસીદ')}
                                    </span>
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                                <AlertCircle className="w-3 h-3" />
                                <span>{language === 'GJ' ? 'બાકી' : 'Pending'}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: STUDENT PROFILE */}
      {activeTab === 'profile' && (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-5 shadow-sm text-left divide-y divide-slate-100 dark:divide-slate-800/60">
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400">{isGj ? 'નામ' : 'Name'}</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name}</span>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400">{isGj ? 'ઈમેલ' : 'Email'}</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user?.email || <span className="text-slate-400">{isGj ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400">{isGj ? 'ફોન' : 'Phone'}</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{(user as any)?.phone || <span className="text-slate-400">{isGj ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400">{isGj ? 'ધોરણ' : 'Standard'}</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isGj ? 'ધોરણ' : 'Std.'} {user?.standard || '10'}</span>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400">{isGj ? 'શાખા' : 'Branch'}</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.branch || <span className="text-slate-400">{isGj ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
          </div>
          <div className="py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-400 shrink-0">{isGj ? 'વિષયો' : 'Subjects'}</span>
            <div className="flex flex-wrap justify-end gap-1">
              {subjects.map((s) => (
                <span key={s} className="px-2 py-0.5 text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6] rounded-md border border-[#8B5CF6]/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <PushNotificationRow isGj={isGj} />
        </div>
      )}

      {/* Pay Your Fees Modal */}
      <AnimatePresence>
        {showPayModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPayModal(false)}
              className="fixed inset-0 bg-slate-950/50"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-md glass rounded-3xl p-4 sm:p-5 shadow-2xl overflow-y-auto max-h-[85vh] text-left space-y-3 sm:space-y-3.5"
            >
              {/* Top Bar Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl shrink-0">
                    <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                      {language === 'EN' ? 'Pay Your Fees' : 'ફી ચૂકવો'}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] font-semibold text-slate-400">
                      {language === 'EN' ? 'Direct UPI Payment & Details' : 'સરળ UPI પેમેન્ટ વિગતો'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPayModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Amount Card */}
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-0.5">
                  {language === 'EN' ? 'Total Amount Due' : 'કુલ ભરવાપાત્ર રકમ'}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                  ₹{totalPendingFees.toLocaleString()}
                </span>
              </div>

              {/* UPI Info & Copy */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-400">{language === 'GJ' ? 'પ્રાપ્તકર્તા નામ:' : 'Payee Name:'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate ml-2">{cleanPayeeName}</span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-200/60 dark:border-slate-800">
                  <span className="font-semibold text-slate-400">{language === 'GJ' ? 'UPI આઈડી:' : 'UPI ID:'}</span>
                  <div className="flex items-center space-x-2 ml-2">
                    <span className="font-black text-[#8B5CF6] tracking-wide text-xs sm:text-sm truncate">{cleanUpiId}</span>
                    <button
                      onClick={handleCopyUpi}
                      className="p-1 sm:p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center space-x-1 shrink-0"
                      title={language === 'GJ' ? 'UPI ID કૉપી કરો' : 'Copy UPI ID'}
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-[9px] sm:text-[10px] font-bold text-emerald-500">{language === 'GJ' ? 'કૉપી થયું' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span className="text-[9px] sm:text-[10px] font-bold">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Simplified Helper Note */}
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[10px] sm:text-[11px] text-blue-600 dark:text-blue-400 font-medium leading-relaxed flex items-start space-x-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <p>
                  {language === 'EN'
                    ? 'Scan the QR code below with your UPI app (GPay/PhonePe/Paytm) to pay, or copy the UPI ID above to pay manually.'
                    : 'તમારી પેમેન્ટ એપ (GPay/PhonePe/Paytm) થી નીચેનો QR કોડ સ્કેન કરો અથવા ઉપર આપેલ UPI ID કૉપી કરીને મેન્યુઅલી ભરો.'}
                </p>
              </div>

              {/* QR Code Section & Download Button */}
              {qrDataUrl && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-center space-y-2">
                  <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-500 dark:text-slate-400 block">
                    {language === 'EN' ? 'Scan QR Code to Pay' : 'પેમેન્ટ કરવા માટે QR કોડ સ્કેન કરો'}
                  </span>
                  <div className="p-2.5 bg-white rounded-2xl border border-slate-200 dark:border-slate-800 inline-block shadow-sm">
                    <img src={qrDataUrl} alt="UPI Payment QR Code" className="w-36 h-36 sm:w-40 sm:h-40 mx-auto object-contain" />
                  </div>
                  <div>
                    <a
                      href={qrDataUrl}
                      download="Vinayak_Tuition_UPI_QR.png"
                      className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5 text-[#8B5CF6]" />
                      <span>{language === 'EN' ? 'Download QR Code' : 'QR કોડ ડાઉનલોડ કરો'}</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Fixed Bottom Navigation Bar for Student Dashboard */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass glass-liquid border-t border-white/40 dark:border-white/10 shadow-xl">
        <div className="max-w-md mx-auto flex items-center justify-around py-2 px-2">
          {[
            { id: 'home', labelEN: 'Home', labelGJ: 'હોમ', icon: Home },
            { id: 'attendance', labelEN: 'Attendance', labelGJ: 'હાજરી', icon: Calendar },
            { id: 'marks', labelEN: 'Marks', labelGJ: 'ગુણ', icon: Award },
            { id: 'fees', labelEN: 'Fees', labelGJ: 'ફી', icon: IndianRupee },
            { id: 'profile', labelEN: 'Profile', labelGJ: 'પ્રોફાઇલ', icon: User },
          ].map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id as any)}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-[#8B5CF6] font-extrabold'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-semibold'
                }`}
              >
                <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-[#8B5CF6]/15 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] scale-110' : ''}`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">
                  {language === 'GJ' ? item.labelGJ : item.labelEN}
                </span>
                {isActive && <span className="w-1 h-1 rounded-full bg-[#8B5CF6] mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <SkeletonCards count={4} />
      </div>
    }>
      <StudentDashboardContent />
    </Suspense>
  );
}
