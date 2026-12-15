'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import PushNotificationRow from '@/components/push/PushNotificationRow';
import PushEnableBanner from '@/components/push/PushEnableBanner';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { isOfflineNow, offlineWriteMsg } from '@/lib/offlineWriteGuard';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Users, 
  BookOpen, 
  MapPin, 
  CalendarCheck, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle,
  Search,
  ClipboardList,
  Calendar,
  Save,
  Check,
  X,
  ArrowLeft,
  Globe,
  Home,
  User,
  Award,
  ChevronRight,
  Shield
} from 'lucide-react';
import { SkeletonRows } from '@/components/ui/Skeleton';

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  standard: string;
  branch: string;
  subjects: string[];
}

export default function TeacherDashboardPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 sm:px-6 py-8 max-w-5xl"><SkeletonRows rows={4} /></div>}>
      <TeacherDashboardContent />
    </Suspense>
  );
}

function TeacherDashboardContent() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isGj = language === 'GJ';

  const assignedBranches = user?.branches || [];
  const assignedStandards = user?.role === 'admin' 
    ? ["9", "10", "12"] 
    : (user?.standards || []);

  const getAvailableSubjects = (std: string): string[] => {
    if (user?.role === 'admin') {
      if (std === '9') return ['Maths'];
      if (std === '10') return ['Maths', 'English'];
      if (std === '12') return ['English'];
      return ['Maths', 'English'];
    }
    return [user?.subject].filter(Boolean) as string[];
  };

  const [activeBranch, setActiveBranch] = useState<string>('');
  const [activeStandard, setActiveStandard] = useState<string>('');
  const [activeSubject, setActiveSubject] = useState<string>('');

  const validTeacherTabs = ['home', 'attendance', 'marks', 'profile'];
  const [activeTab, setActiveTab] = useState<'home' | 'attendance' | 'marks' | 'profile'>(() => {
    const param = (searchParams.get('tab') || '').toLowerCase();
    if (validTeacherTabs.includes(param)) return param as any;
    if (typeof window !== 'undefined') {
      const saved = (sessionStorage.getItem('vtc_teacher_tab') || '').toLowerCase();
      if (validTeacherTabs.includes(saved)) return saved as any;
    }
    return 'home';
  });

  const syncTeacherParams = (nextTab: string, nextBranch: string, nextStd: string, nextSub: string) => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('vtc_teacher_tab', nextTab);
        if (nextBranch) sessionStorage.setItem('vtc_teacher_branch', nextBranch);
        if (nextStd) sessionStorage.setItem('vtc_teacher_standard', nextStd);
        if (nextSub) sessionStorage.setItem('vtc_teacher_subject', nextSub);
      } catch {}
    }
    const params = new URLSearchParams();
    if (nextTab) params.set('tab', nextTab);
    if (nextBranch) params.set('branch', nextBranch);
    if (nextStd) params.set('standard', nextStd);
    if (nextSub) params.set('subject', nextSub);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    syncTeacherParams(tab, activeBranch, activeStandard, activeSubject);
  };

  const handleBranchChange = (br: string) => {
    setActiveBranch(br);
    syncTeacherParams(activeTab, br, activeStandard, activeSubject);
  };

  const handleStandardChange = (std: string) => {
    setActiveStandard(std);
    const avail = getAvailableSubjects(std);
    const nextSub = avail.includes(activeSubject) ? activeSubject : (avail[0] || '');
    setActiveSubject(nextSub);
    syncTeacherParams(activeTab, activeBranch, std, nextSub);
  };

  const handleSubjectChange = (sub: string) => {
    setActiveSubject(sub);
    syncTeacherParams(activeTab, activeBranch, activeStandard, sub);
  };
  
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showSuccess = (_message: string) => {
    setSavedToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setSavedToast(false);
    }, 1800);
  };

  // Form states
  const [attendanceDate, setAttendanceDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [testName, setTestName] = useState<string>('');
  const [totalMarks, setTotalMarks] = useState<string>('50');

  // Grid states
  const [gridAttendance, setGridAttendance] = useState<Record<string, 'present' | 'absent'>>({});
  const [gridMarks, setGridMarks] = useState<Record<string, string>>({});

  // Set default values on load (restoring from URL or sessionStorage when valid)
  useEffect(() => {
    if (assignedBranches.length > 0 && !activeBranch) {
      const urlBranch = searchParams.get('branch') || '';
      const savedBranch = typeof window !== 'undefined' ? (sessionStorage.getItem('vtc_teacher_branch') || '') : '';
      const nextBranch = assignedBranches.includes(urlBranch)
        ? urlBranch
        : assignedBranches.includes(savedBranch)
          ? savedBranch
          : assignedBranches[0];
      setActiveBranch(nextBranch);
    }
    if (assignedStandards.length > 0 && !activeStandard) {
      const urlStd = searchParams.get('standard') || '';
      const savedStd = typeof window !== 'undefined' ? (sessionStorage.getItem('vtc_teacher_standard') || '') : '';
      const nextStd = assignedStandards.includes(urlStd)
        ? urlStd
        : assignedStandards.includes(savedStd)
          ? savedStd
          : assignedStandards[0];
      setActiveStandard(nextStd);
    }
  }, [assignedBranches, activeBranch, assignedStandards, activeStandard, searchParams]);

  // Update active subject when standard changes
  useEffect(() => {
    if (activeStandard) {
      const avail = getAvailableSubjects(activeStandard);
      if (avail.length > 0) {
        if (!avail.includes(activeSubject)) {
          const urlSub = searchParams.get('subject') || '';
          const savedSub = typeof window !== 'undefined' ? (sessionStorage.getItem('vtc_teacher_subject') || '') : '';
          const nextSub = avail.includes(urlSub)
            ? urlSub
            : avail.includes(savedSub)
              ? savedSub
              : avail[0];
          setActiveSubject(nextSub);
        }
      } else {
        setActiveSubject('');
      }
    } else {
      setActiveSubject('');
    }
  }, [activeStandard, activeSubject, searchParams]);

  // Fetch student list and existing records when branch, standard, tab, date, or sync action changes
  const fetchStudentsAndExistingLogs = async () => {
    const currentSubject = activeSubject || user?.subject;
    if (!activeBranch || !activeStandard || !currentSubject) return;
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // 1. Fetch Students matching branch, standard, and subject
      const studentRes = await fetch(
        `/api/students?branch=${encodeURIComponent(activeBranch)}&standard=${activeStandard}&subject=${encodeURIComponent(currentSubject)}`
      );
      if (!studentRes.ok) throw new Error('Failed to load student list');
      const studentData = await studentRes.json();
      const studentList: Student[] = studentData.students || [];
      setStudents(studentList);

      // 2. Initialize default grid state
      const initialAttendance: Record<string, 'present' | 'absent'> = {};
      const initialMarks: Record<string, string> = {};
      studentList.forEach(s => {
        initialAttendance[s._id] = 'present';
        initialMarks[s._id] = '';
      });

      // 3. Fetch existing logs to pre-fill
      if (activeTab === 'attendance') {
        const attRes = await fetch(
          `/api/attendance?branch=${encodeURIComponent(activeBranch)}&subject=${encodeURIComponent(currentSubject)}&date=${attendanceDate}`
        );
        if (attRes.ok) {
          const attData = await attRes.json();
          const records = attData.records || [];
          records.forEach((r: any) => {
            const sId = typeof r.studentId === 'object' ? r.studentId._id : r.studentId;
            initialAttendance[sId] = r.status;
          });
        }
      } else if (activeTab === 'marks' && testName.trim()) {
        const marksRes = await fetch(
          `/api/marks?branch=${encodeURIComponent(activeBranch)}&subject=${encodeURIComponent(currentSubject)}&testName=${encodeURIComponent(testName.trim())}`
        );
        if (marksRes.ok) {
          const marksData = await marksRes.json();
          const records = marksData.records || [];
          records.forEach((r: any) => {
            const sId = typeof r.studentId === 'object' ? r.studentId._id : r.studentId;
            initialMarks[sId] = r.marksObtained !== null && r.marksObtained !== undefined ? String(r.marksObtained) : '';
            if (r.totalMarks) {
              setTotalMarks(String(r.totalMarks));
            }
          });
        }
      }

      setGridAttendance(initialAttendance);
      setGridMarks(initialMarks);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(isGj ? 'ડેટા લોડ કરવામાં નિષ્ફળતા' : 'Failed to retrieve register records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentsAndExistingLogs();
  }, [activeBranch, activeStandard, activeSubject, activeTab, attendanceDate]);

  const handleAttendanceChange = (studentId: string, status: 'present' | 'absent') => {
    setGridAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: 'present' | 'absent') => {
    setGridAttendance(prev => {
      const next = { ...prev };
      filteredStudents.forEach(s => { next[s._id] = status; });
      return next;
    });
  };

  const handleMarkChange = (studentId: string, value: string) => {
    setGridMarks(prev => ({ ...prev, [studentId]: value }));
  };

  const handleBulkAttendanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (students.length === 0) return;
    if (isOfflineNow()) {
      setErrorMsg(offlineWriteMsg(isGj));
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const recordsArray = students.map(s => ({
      studentId: s._id,
      status: gridAttendance[s._id] || 'present',
    }));

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch: activeBranch,
          subject: activeSubject || user?.subject,
          date: attendanceDate,
          records: recordsArray,
        }),
      });

      if (response.ok) {
        const msg = isGj
          ? `${students.length} વિદ્યાર્થીઓની હાજરી સફળતાપૂર્વક સાચવવામાં આવી!`
          : `Attendance saved for ${students.length} students successfully!`;
        setSuccessMsg(msg);
        showSuccess(isGj ? 'હાજરી સાચવી!' : 'Attendance Saved!');
      } else {
        const data = await response.json();
        setErrorMsg(data.error || (isGj ? 'હાજરી સાચવવામાં નિષ્ફળ' : 'Failed to submit attendance logs'));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(isGj ? 'સર્વર સાથે જોડાણ નિષ્ફળ' : 'Failed to connect to the server');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkMarksSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (students.length === 0) return;
    if (isOfflineNow()) {
      setErrorMsg(offlineWriteMsg(isGj));
      return;
    }

    if (!testName.trim()) {
      setErrorMsg(isGj ? 'મહેરબાની કરીને ટેસ્ટ નામ દાખલ કરો' : 'Test Name is required');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const recordsArray = students.map(s => ({
      studentId: s._id,
      marksObtained: gridMarks[s._id] === '' ? null : Number(gridMarks[s._id]),
    }));

    // Validation
    for (const rec of recordsArray) {
      if (rec.marksObtained !== null && Number(rec.marksObtained) > Number(totalMarks)) {
        setErrorMsg(
          isGj
            ? `મેળવેલ ગુણ કુલ ગુણ (${totalMarks}) થી વધુ ન હોઈ શકે`
            : `Obtained marks cannot exceed total marks of ${totalMarks}`
        );
        setSaving(false);
        return;
      }
    }

    try {
      const response = await fetch('/api/marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch: activeBranch,
          subject: activeSubject || user?.subject,
          testName: testName.trim(),
          totalMarks: Number(totalMarks),
          records: recordsArray,
        }),
      });

      if (response.ok) {
        const msg = isGj
          ? `${students.length} વિદ્યાર્થીઓના ગુણ સફળતાપૂર્વક સાચવવામાં આવ્યા!`
          : `Test marks saved for ${students.length} students successfully!`;
        setSuccessMsg(msg);
        showSuccess(isGj ? 'ગુણ સાચવ્યા!' : 'Marks Saved!');
      } else {
        const data = await response.json();
        setErrorMsg(data.error || (isGj ? 'ગુણ સાચવવામાં નિષ્ફળ' : 'Failed to submit exam grades'));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(isGj ? 'સર્વર સાથે જોડાણ નિષ્ફળ' : 'Failed to connect to the server');
    } finally {
      setSaving(false);
    }
  };

  // Search filter
  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fmtLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const shiftDate = (days: number) => {
    const d = new Date(attendanceDate + 'T00:00:00');
    d.setDate(d.getDate() + days);
    setAttendanceDate(fmtLocal(d));
  };
  const avatarColors = ['bg-emerald-100 text-emerald-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-blue-100 text-blue-700', 'bg-pink-100 text-pink-700'];
  const initialsOf = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const presentCountT = filteredStudents.filter(s => (gridAttendance[s._id] || 'present') === 'present').length;

    return (
    <>
    <div className="container mx-auto px-4 sm:px-6 py-5 sm:py-8 max-w-5xl flex-grow flex flex-col justify-start pb-40 lg:pb-24">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4 gap-2 text-left">
        <div className="flex items-center gap-2.5 min-w-0">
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
          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white truncate">
            {isGj ? `નમસ્તે, ${user?.name}` : `Hello, ${user?.name}`}
            {(activeSubject || user?.subject) && (
              <span className="text-xs font-semibold text-slate-400 ml-2">
                • {activeSubject || user?.subject}
              </span>
            )}
          </h1>
        </div>

        {user?.role === 'admin' && (
          <Link
            href="/admin/dashboard"
            aria-label={isGj ? 'એડમિન પેનલ' : 'Admin Panel'}
            className="w-9 h-9 rounded-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 text-[#8B5CF6] hover:bg-[#8B5CF6] hover:text-white flex items-center justify-center shadow-sm transition-colors shrink-0"
          >
            <Shield className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Global Alerts */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-4 mb-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold text-left">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 p-4 mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-xs font-bold text-left">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: TEACHER HOME OVERVIEW SCREEN (3 slim tappable rows) */}
      {activeTab === 'home' && (
        <div className="space-y-2.5 text-left">
          <PushEnableBanner isGj={isGj} />
          <div
            onClick={() => handleTabChange('attendance')}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm hover:border-[#8B5CF6]/40 transition-all cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-purple-500/10 text-[#8B5CF6] rounded-xl shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 dark:text-white block">
                  {isGj ? 'વિદ્યાર્થીઓ' : 'Students'}
                </span>
                <span className="text-xs font-semibold text-slate-400 block truncate">
                  {students.length} • {isGj ? 'ધોરણ' : 'Std'} {activeStandard || (isGj ? 'બધા' : 'All')} • {activeBranch || (isGj ? 'બધી શાખાઓ' : 'All')}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div
            onClick={() => handleTabChange('attendance')}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm hover:border-[#8B5CF6]/40 transition-all cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl shrink-0">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 dark:text-white block">
                  {isGj ? 'હાજરી' : 'Attendance'}
                </span>
                <span className="text-xs font-semibold text-slate-400 block truncate">
                  {Object.keys(gridAttendance).length > 0
                    ? (isGj ? `નોંધાયેલ ${Object.keys(gridAttendance).length}` : `Marked ${Object.keys(gridAttendance).length}`)
                    : (isGj ? 'આજે નોંધાયું નથી' : 'Not marked today')}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div
            onClick={() => handleTabChange('marks')}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm hover:border-[#8B5CF6]/40 transition-all cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 dark:text-white block">
                  {isGj ? 'ગુણ' : 'Marks'}
                </span>
                <span className="text-xs font-semibold text-slate-400 block truncate">
                  {testName || (isGj ? 'યુનિટ ટેસ્ટ' : 'Unit Test')} • {totalMarks}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </div>
      )}

      {/* TAB 2 & 3: ATTENDANCE & MARKS SCREENS */}
      {(activeTab === 'attendance' || activeTab === 'marks') && (
        <div className="space-y-6 text-left">
          {/* Merged Compact Selectors Card (No Row Labels) */}
          <div className="rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            {assignedBranches.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {assignedBranches.map((br) => (
                  <button
                    key={br}
                    onClick={() => handleBranchChange(br)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all border shrink-0 cursor-pointer ${
                      activeBranch === br
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{br}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {assignedStandards.map((std, idx) => (
                <button
                  key={std}
                  onClick={() => handleStandardChange(std)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all border shrink-0 cursor-pointer ${
                    activeStandard === std
                      ? 'bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {idx === 0 ? `${isGj ? 'ધો. ' : 'Std '}${std}` : std}
                </button>
              ))}
            </div>

            {getAvailableSubjects(activeStandard).length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {getAvailableSubjects(activeStandard).map((sub) => (
                  <button
                    key={sub}
                    onClick={() => handleSubjectChange(sub)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all border shrink-0 cursor-pointer ${
                      activeSubject === sub
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sub-Header & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center">
              {activeTab === 'attendance' ? (
                <>
                  <CalendarCheck className="w-5 h-5 text-[#8B5CF6] mr-2" />
                  <span>{isGj ? 'હાજરી' : 'Attendance'}</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-5 h-5 text-[#8B5CF6] mr-2" />
                  <span>{isGj ? 'ગુણ' : 'Marks'}</span>
                </>
              )}
            </h2>

            {/* Local Student Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={isGj ? 'નામ દ્વારા શોધો...' : 'Search student...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Register Workspace Panel */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            {activeTab === 'attendance' ? (
              /* ATTENDANCE FORM */
              <form onSubmit={handleBulkAttendanceSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2">
                    <button type="button" onClick={() => shiftDate(-1)} className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center"><ChevronRight className="w-4 h-4 rotate-180" /></button>
                    <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} required
                      className="px-3 py-2 text-xs font-bold text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none" />
                    <button type="button" onClick={() => shiftDate(1)} className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      {Object.values(gridAttendance).filter(v => v === 'present').length} {isGj ? 'હાજર' : 'Present'} • {Object.values(gridAttendance).filter(v => v === 'absent').length} {isGj ? 'ગેરહાજર' : 'Absent'}
                    </span>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => markAll('present')} className="px-3 py-1.5 text-[11px] font-black rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">{isGj ? 'બધા હાજર' : 'All Present'}</button>
                      <button type="button" onClick={() => markAll('absent')} className="px-3 py-1.5 text-[11px] font-black rounded-lg bg-red-500/10 text-red-500 border border-red-500/30">{isGj ? 'બધા ગેરહાજર' : 'All Absent'}</button>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <SkeletonRows rows={5} />
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center min-h-[120px] py-6 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-1.5 p-4">
                    <ClipboardList className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{isGj ? 'કોઈ વિદ્યાર્થીઓ મળ્યા નથી.' : 'No students found'}</span>
                    <span className="text-xs">{isGj ? 'પસંદ કરેલ શાખા અને ધોરણમાં કોઈ ડેટા નથી' : 'No student records registered in this branch & standard.'}</span>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
                    {filteredStudents.map((student, i) => {
                      const status = gridAttendance[student._id] || 'present';
                      return (
                        <div key={student._id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[11px] font-black ${avatarColors[i % avatarColors.length]}`}>{initialsOf(student.name)}</span>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{student.name}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button type="button" onClick={() => handleAttendanceChange(student._id, 'present')}
                              className={`w-10 h-9 rounded-lg text-xs font-black border transition-all ${status === 'present' ? 'bg-emerald-500 text-white border-emerald-500' : 'border-emerald-500/40 text-emerald-600'}`}>P</button>
                            <button type="button" onClick={() => handleAttendanceChange(student._id, 'absent')}
                              className={`w-10 h-9 rounded-lg text-xs font-black border transition-all ${status === 'absent' ? 'bg-red-500 text-white border-red-500' : 'border-red-500/40 text-red-500'}`}>A</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {students.length > 0 && !loading && (
                  <div className="fixed bottom-[64px] lg:bottom-4 left-4 right-4 z-40 max-w-5xl mx-auto">
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full py-3 px-6 text-xs font-black text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl transition-all shadow-lg shadow-[#8B5CF6]/25 shadow-[inset_0_1px_0_rgba(255,255,255,.35)] flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      {saving ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>{isGj ? `સાચવો (${students.length})` : `Save (${students.length})`}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            ) : (
              /* MARKS FORM */
              <form onSubmit={handleBulkMarksSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {isGj ? 'ટેસ્ટનું નામ' : 'Test / Exam Title'}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder={isGj ? 'દા.ત. યુનિટ ટેસ્ટ 1' : 'e.g. Unit Test 1'}
                        value={testName}
                        onChange={(e) => setTestName(e.target.value)}
                        className="flex-1 min-w-0 px-3.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={fetchStudentsAndExistingLogs}
                        className="shrink-0 px-3 py-1.5 text-[10px] font-black bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border border-blue-500/20 rounded-xl transition-colors"
                      >
                        {isGj ? 'ડેટા લાવો' : 'Load Logs'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {isGj ? 'કુલ ગુણ' : 'Total Marks'}
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="50"
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(e.target.value)}
                      className="w-full px-3.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    />
                  </div>
                </div>

                {loading ? (
                  <SkeletonRows rows={5} />
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center min-h-[120px] py-6 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-1.5 p-4">
                    <ClipboardList className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{isGj ? 'કોઈ વિદ્યાર્થીઓ મળ્યા નથી.' : 'No students found'}</span>
                    <span className="text-xs">{isGj ? 'ટેસ્ટનું નામ ઉમેરો અને લિંક ડેટા પર ક્લિક કરો' : 'Enter test title and click "Load Logs"'}</span>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
                    {filteredStudents.map((student, i) => {
                      const val = gridMarks[student._id] || '';
                      return (
                        <div key={student._id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[11px] font-black ${avatarColors[i % avatarColors.length]}`}>{initialsOf(student.name)}</span>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{student.name}</span>
                          </div>
                          <input
                            type="number"
                            min="0"
                            max={totalMarks}
                            placeholder={isGj ? 'ગેર' : 'Ab'}
                            value={val}
                            onChange={(e) => handleMarkChange(student._id, e.target.value)}
                            className="w-20 px-2.5 py-1.5 text-center text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:border-[#8B5CF6] focus:outline-none shrink-0"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {students.length > 0 && !loading && (
                  <div className="fixed bottom-[64px] lg:bottom-4 left-4 right-4 z-40 max-w-5xl mx-auto">
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full py-3 px-6 text-xs font-black text-white bg-blue-500 hover:bg-blue-600 rounded-xl transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      {saving ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>{isGj ? 'સાચવો' : 'Save'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: TEACHER PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-4 text-left">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center space-x-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="p-2.5 bg-[#8B5CF6]/10 text-[#8B5CF6] rounded-xl border border-[#8B5CF6]/20">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {user?.name}
                </h2>
                <p className="text-xs font-semibold text-[#8B5CF6]">
                  {isGj ? 'શિક્ષક' : 'Teacher'} • {user?.subject || (isGj ? 'શિક્ષક સભ્ય' : 'Faculty Member')}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400">{isGj ? 'નોંધાયેલ ઈમેલ' : 'Registered Email'}</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user?.email || <span className="text-slate-400">{isGj ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400">{isGj ? 'ફોન નંબર' : 'Phone Contact'}</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{(user as any)?.phone || <span className="text-slate-400">{isGj ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400 shrink-0">{isGj ? 'સોંપેલ શાખાઓ' : 'Assigned Branches'}</span>
                <div className="flex flex-wrap justify-end gap-1">
                  {assignedBranches.map((b) => (
                    <span key={b} className="px-2 py-0.5 text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6] rounded-md border border-[#8B5CF6]/20">
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400 shrink-0">{isGj ? 'સોંપેલ ધોરણો' : 'Assigned Standards'}</span>
                <div className="flex flex-wrap justify-end gap-1">
                  {assignedStandards.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6] rounded-md border border-[#8B5CF6]/20">
                      {isGj ? 'ધોરણ' : 'Std.'} {s}
                    </span>
                  ))}
                </div>
              </div>
              <PushNotificationRow isGj={isGj} />
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Tiny non-blocking saved toast */}
    {savedToast && (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black shadow-lg"
      >
        {isGj ? 'સાચવ્યું ✓' : 'Saved ✓'}
      </div>
    )}

    {/* Fixed Bottom Navigation Bar for Teacher Workspace */}
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass glass-liquid border-t border-white/40 dark:border-white/10 shadow-xl">
      <div className="max-w-md mx-auto flex items-center justify-around py-2 px-2">
        {[
          { id: 'home', labelEN: 'Home', labelGJ: 'હોમ', icon: Home },
          { id: 'attendance', labelEN: 'Attendance', labelGJ: 'હાજરી', icon: CalendarCheck },
          { id: 'marks', labelEN: 'Marks', labelGJ: 'ગુણ', icon: FileSpreadsheet },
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
                {isGj ? item.labelGJ : item.labelEN}
              </span>
            </button>
          );
        })}
      </div>
    </div>
    </>
  );
}
