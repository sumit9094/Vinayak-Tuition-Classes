'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  Users,
  CalendarCheck,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Search,
  Save,
  Check,
  X,
  Home,
  User,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import SuccessOverlay from '@/components/ui/SuccessOverlay';
import { ListSkeleton } from '@/components/ui/Skeleton';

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
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto p-4">
          <ListSkeleton count={4} />
        </div>
      }
    >
      <TeacherDashboardContent />
    </Suspense>
  );
}

function TeacherDashboardContent() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const searchParams = useSearchParams();
  const isGj = language === 'GJ';

  const assignedBranches = user?.branches || [];
  const assignedStandards = user?.role === 'admin' ? ['9', '10', '12'] : user?.standards || [];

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

  const initialTab = (searchParams.get('tab') as any) || 'home';
  const [activeTab, setActiveTab] = useState<'home' | 'attendance' | 'marks' | 'profile'>(
    ['home', 'attendance', 'marks', 'profile'].includes(initialTab) ? initialTab : 'home'
  );

  const handleTabChange = (tab: 'home' | 'attendance' | 'marks' | 'profile') => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  };

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [successOverlay, setSuccessOverlay] = useState<{ show: boolean; message: string }>({
    show: false,
    message: '',
  });

  const showSuccess = (message: string) => {
    setSuccessOverlay({ show: true, message });
  };

  const [attendanceDate, setAttendanceDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [testName, setTestName] = useState<string>('');
  const [totalMarks, setTotalMarks] = useState<string>('50');

  const [gridAttendance, setGridAttendance] = useState<Record<string, 'present' | 'absent'>>({});
  const [gridMarks, setGridMarks] = useState<Record<string, string>>({});

  useEffect(() => {
    if (assignedBranches.length > 0 && !activeBranch) {
      setActiveBranch(assignedBranches[0]);
    }
    if (assignedStandards.length > 0 && !activeStandard) {
      setActiveStandard(assignedStandards[0]);
    }
  }, [assignedBranches, activeBranch, assignedStandards, activeStandard]);

  useEffect(() => {
    if (activeStandard) {
      const avail = getAvailableSubjects(activeStandard);
      if (avail.length > 0) {
        if (!avail.includes(activeSubject)) {
          setActiveSubject(avail[0]);
        }
      } else {
        setActiveSubject('');
      }
    } else {
      setActiveSubject('');
    }
  }, [activeStandard, activeSubject]);

  const fetchStudentsAndExistingLogs = async () => {
    const currentSubject = activeSubject || user?.subject;
    if (!activeBranch || !activeStandard || !currentSubject) return;
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const studentRes = await fetch(
        `/api/students?branch=${encodeURIComponent(activeBranch)}&standard=${activeStandard}&subject=${encodeURIComponent(currentSubject)}`
      );
      if (!studentRes.ok) throw new Error('Failed to load student list');
      const studentData = await studentRes.json();
      const studentList: Student[] = studentData.students || [];
      setStudents(studentList);

      const initialAttendance: Record<string, 'present' | 'absent'> = {};
      const initialMarks: Record<string, string> = {};
      studentList.forEach((s) => {
        initialAttendance[s._id] = 'present';
        initialMarks[s._id] = '';
      });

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
            initialMarks[sId] =
              r.marksObtained !== null && r.marksObtained !== undefined ? String(r.marksObtained) : '';
            if (r.totalMarks) {
              setTotalMarks(String(r.totalMarks));
            }
          });
        }
      }

      setGridAttendance(initialAttendance);
      setGridMarks(initialMarks);
    } catch (err) {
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
    setGridAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkChange = (studentId: string, value: string) => {
    setGridMarks((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleBulkAttendanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (students.length === 0) return;

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const recordsArray = students.map((s) => ({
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
          ? `${students.length} વિદ્યાર્થીઓની હાજરી સાચવવામાં આવી!`
          : `Attendance saved for ${students.length} students!`;
        setSuccessMsg(msg);
        showSuccess(isGj ? 'હાજરી સાચવી!' : 'Attendance Saved!');
      } else {
        const data = await response.json();
        setErrorMsg(data.error || 'Failed to submit attendance logs');
      }
    } catch {
      setErrorMsg('Failed to connect to the server');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkMarksSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (students.length === 0) return;

    if (!testName.trim()) {
      setErrorMsg(isGj ? 'મહેરબાની કરીને ટેસ્ટ નામ દાખલ કરો' : 'Test Name is required');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const recordsArray = students.map((s) => ({
      studentId: s._id,
      marksObtained: gridMarks[s._id] === '' ? null : Number(gridMarks[s._id]),
    }));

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
          ? `${students.length} વિદ્યાર્થીઓના ગુણ સાચવવામાં આવ્યા!`
          : `Test marks saved for ${students.length} students!`;
        setSuccessMsg(msg);
        showSuccess(isGj ? 'ગુણ સાચવ્યા!' : 'Marks Saved!');
      } else {
        const data = await response.json();
        setErrorMsg(data.error || 'Failed to submit exam grades');
      }
    } catch {
      setErrorMsg('Failed to connect to the server');
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs = [
    { id: 'home', labelEN: 'Home', labelGJ: 'હોમ', icon: Home },
    { id: 'attendance', labelEN: 'Attendance', labelGJ: 'હાજરી', icon: CalendarCheck },
    { id: 'marks', labelEN: 'Marks', labelGJ: 'ગુણ', icon: FileSpreadsheet },
    { id: 'profile', labelEN: 'Profile', labelGJ: 'પ્રોફાઇલ', icon: User },
  ] as const;

  return (
    <>
      <div className="max-w-3xl w-full mx-auto px-4 py-6 pb-28 space-y-6 text-left">
        {/* Clean Greeting */}
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            {isGj ? `નમસ્તે, ${user?.name}` : `Hi, ${user?.name}`}
          </h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {activeSubject || user?.subject || 'Faculty'} • Std. {activeStandard || 'All'}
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
                {isGj ? tab.labelGJ : tab.labelEN}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-sm font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm font-semibold">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#8B5CF6] text-white p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-white/80">
                  {isGj ? 'નોંધાયેલ વિદ્યાર્થીઓ' : 'Students'}
                </p>
                <p className="text-3xl font-black mt-1">{students.length}</p>
                <p className="text-xs text-white/80 mt-1">{activeBranch || 'All Branches'}</p>
              </div>
              <button
                type="button"
                onClick={() => handleTabChange('attendance')}
                className="min-h-[48px] px-5 rounded-xl bg-white text-[#8B5CF6] font-bold text-sm shrink-0 hover:bg-slate-100 transition-colors"
              >
                {isGj ? 'હાજરી લો' : 'Mark Attendance'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleTabChange('attendance')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left flex items-center justify-between gap-4 hover:border-[#8B5CF6] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {isGj ? 'હાજરી પત્રક' : 'Attendance'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {Object.keys(gridAttendance).length > 0 ? 'Ready' : 'Pending'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('marks')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left flex items-center justify-between gap-4 hover:border-[#8B5CF6] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {isGj ? 'ટેસ્ટ ગુણ' : 'Test Marks'}
                    </p>
                    <p className="text-xs text-slate-500">{testName || 'Enter scores'}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2 & 3: ATTENDANCE & MARKS */}
        {(activeTab === 'attendance' || activeTab === 'marks') && (
          <div className="space-y-6">
            {/* Compact Filter Selects */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                value={activeBranch}
                onChange={(e) => setActiveBranch(e.target.value)}
                className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
              >
                {assignedBranches.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>

              <select
                value={activeStandard}
                onChange={(e) => setActiveStandard(e.target.value)}
                className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
              >
                {assignedStandards.map((std) => (
                  <option key={std} value={std}>
                    Std. {std}
                  </option>
                ))}
              </select>

              <select
                value={activeSubject}
                onChange={(e) => setActiveSubject(e.target.value)}
                className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
              >
                {getAvailableSubjects(activeStandard).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={isGj ? 'નામ દ્વારા શોધો...' : 'Search student...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[48px] pl-11 pr-4 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            {activeTab === 'attendance' ? (
              <form onSubmit={handleBulkAttendanceSubmit} className="space-y-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {isGj ? 'તારીખ' : 'Date'}
                  </span>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    required
                    className="min-h-[44px] px-4 text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>

                {loading ? (
                  <ListSkeleton count={4} />
                ) : filteredStudents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                    {isGj ? 'કોઈ વિદ્યાર્થીઓ મળ્યા નથી.' : 'No students found.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredStudents.map((student) => {
                      const currentStatus = gridAttendance[student._id] || 'present';
                      return (
                        <div
                          key={student._id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4"
                        >
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {student.name}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAttendanceChange(student._id, 'present')}
                              className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                currentStatus === 'present'
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                              <span>{isGj ? 'હાજર' : 'Present'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAttendanceChange(student._id, 'absent')}
                              className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                                currentStatus === 'absent'
                                  ? 'bg-red-500 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <X className="w-4 h-4" />
                              <span>{isGj ? 'ગેરહાજર' : 'Absent'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {students.length > 0 && !loading && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full min-h-[52px] text-sm font-bold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {saving
                        ? isGj
                          ? 'સાચવી રહ્યું છે...'
                          : 'Saving...'
                        : isGj
                        ? 'હાજરી સબમિટ કરો'
                        : 'Save Attendance'}
                    </span>
                  </button>
                )}
              </form>
            ) : (
              <form onSubmit={handleBulkMarksSubmit} className="space-y-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                        {isGj ? 'ટેસ્ટનું નામ' : 'Test Name'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="e.g. Unit Test 1"
                          value={testName}
                          onChange={(e) => setTestName(e.target.value)}
                          className="flex-1 min-w-0 min-h-[48px] px-4 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={fetchStudentsAndExistingLogs}
                          className="min-h-[48px] px-4 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
                        >
                          {isGj ? 'લોડ' : 'Load'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">
                        {isGj ? 'કુલ ગુણ' : 'Total Marks'}
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="50"
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                        className="w-full min-h-[48px] px-4 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {loading ? (
                  <ListSkeleton count={4} />
                ) : filteredStudents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                    {isGj ? 'કોઈ વિદ્યાર્થીઓ મળ્યા નથી.' : 'No students found.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredStudents.map((student) => {
                      const val = gridMarks[student._id] || '';
                      return (
                        <div
                          key={student._id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4"
                        >
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {student.name}
                          </span>
                          <input
                            type="number"
                            min="0"
                            max={totalMarks}
                            placeholder="Ab"
                            value={val}
                            onChange={(e) => handleMarkChange(student._id, e.target.value)}
                            className="w-24 min-h-[44px] px-3 text-center text-sm font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none shrink-0"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {students.length > 0 && !loading && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full min-h-[52px] text-sm font-bold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {saving
                        ? isGj
                          ? 'સાચવી રહ્યું છે...'
                          : 'Saving...'
                        : isGj
                        ? 'ગુણ સબમિટ કરો'
                        : 'Save Marks'}
                    </span>
                  </button>
                )}
              </form>
            )}
          </div>
        )}

        {/* TAB 4: PROFILE */}
        {activeTab === 'profile' && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name}</h2>
              <p className="text-xs text-slate-500">{user?.subject || 'Faculty'}</p>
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
                <span className="text-xs text-slate-500 block">Branches</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {assignedBranches.map((b) => (
                    <span
                      key={b}
                      className="px-3 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Standards</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {assignedStandards.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg"
                    >
                      Std. {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {successOverlay.show && (
          <SuccessOverlay
            message={successOverlay.message}
            onClose={() => setSuccessOverlay({ show: false, message: '' })}
          />
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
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
                <span className="text-[11px]">{isGj ? item.labelGJ : item.labelEN}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
