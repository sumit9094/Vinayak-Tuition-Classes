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
  UserCheck, 
  Clock, 
  MapPin, 
  BookOpen, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  Search,
  PlusCircle,
  Briefcase,
  Layers,
  TrendingUp,
  FileText,
  DollarSign,
  AlertCircle,
  Check,
  Award,
  ClipboardList,
  Star,
  ArrowLeft,
  RotateCw,
  Menu,
  GraduationCap,
  ShieldCheck,
  X,
  Trash2,
  MessageSquare,
  Bell,
  Image as ImageIcon,
  Upload,
  ChevronRight,
  LogOut,
  Home,
  IndianRupee,
  MoreHorizontal,
  RefreshCw,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SUBJECTS_BY_STANDARD } from '@/lib/constants';
import Toast from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { SkeletonRows } from '@/components/ui/Skeleton';
import Segmented from '@/components/admin/Segmented';

interface Student {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  parentContact?: string;
  standard: string;
  branch?: string;
  subjects: string[];
  createdAt: string;
}

interface Teacher {
  _id: string;
  name: string;
  email: string;
  phone: string;
  branches: string[];
  standards?: string[];
  subject: string;
  createdAt: string;
}

interface AttendanceRecord {
  _id: string;
  studentId: {
    _id: string;
    name: string;
    standard: string;
  };
  subject: string;
  branch: string;
  date: string;
  status: 'present' | 'absent';
}

interface TestMarkRecord {
  _id: string;
  studentId: {
    _id: string;
    name: string;
    standard: string;
  };
  subject: string;
  branch: string;
  testName: string;
  marksObtained: number;
  totalMarks: number;
}

const EmptyState = ({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle?: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[120px] py-6 px-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center">
    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 mb-2">
      <Icon className="w-6 h-6 text-slate-400 dark:text-slate-600" />
    </div>
    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{title}</p>
    {subtitle && <p className="text-xs font-semibold text-slate-400 dark:text-slate-600 mt-0.5">{subtitle}</p>}
  </div>
);

function toTitleCase(str: string) {
  if (!str) return '';
  return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());
}

function AdminDashboardContent() {
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const validTabs = ['students', 'teachers', 'enquiries', 'reviews', 'attendance', 'marks', 'fees', 'claims', 'gallery'];

  const [activeTab, setActiveTab] = useState<string | null>(() => {
    const param = (searchParams.get('section') || searchParams.get('tab') || '').toLowerCase();
    if (param && validTabs.includes(param)) return param;
    if (typeof window !== 'undefined') {
      const saved = (sessionStorage.getItem('vtc_admin_section') || '').toLowerCase();
      if (saved && validTabs.includes(saved)) return saved;
    }
    return null;
  });

  useEffect(() => {
    if (activeTab && !searchParams.get('section')) {
      router.replace(`${pathname}?section=${encodeURIComponent(activeTab)}`, { scroll: false });
    }
  }, []);
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState<boolean>(false);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState<boolean>(false);
  const [showUploadGalleryModal, setShowUploadGalleryModal] = useState<boolean>(false);

  const NAV = [
    { id: 'home',    Icon: Home,           en: 'Home',    gj: 'હોમ',    sections: [] as string[] },
    { id: 'people',  Icon: Users,          en: 'People',  gj: 'લોકો',   sections: ['students', 'teachers'] },
    { id: 'fees',    Icon: IndianRupee,    en: 'Fees',    gj: 'ફી',     sections: ['fees', 'claims'] },
    { id: 'records', Icon: ClipboardList,  en: 'Records', gj: 'રેકોર્ડ', sections: ['attendance', 'marks'] },
    { id: 'more',    Icon: MoreHorizontal, en: 'More',    gj: 'વધુ',    sections: ['enquiries', 'reviews', 'gallery'] },
  ];

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      try {
        if (tab) sessionStorage.setItem('vtc_admin_section', tab);
        else sessionStorage.removeItem('vtc_admin_section');
      } catch {}
    }
    router.replace(tab ? `${pathname}?section=${encodeURIComponent(tab)}` : pathname, { scroll: false });
  };

  const SECTION_INFO: Record<string, { labelEN: string; labelGJ: string; icon: any; desc: string }> = {
    students: { labelEN: 'Students', labelGJ: 'વિદ્યાર્થીઓ', icon: Users, desc: '' },
    teachers: { labelEN: 'Teachers', labelGJ: 'શિક્ષકો', icon: Briefcase, desc: '' },
    enquiries: { labelEN: 'Enquiries', labelGJ: 'પૂછપરછ', icon: ClipboardList, desc: '' },
    reviews: { labelEN: 'Reviews', labelGJ: 'રિવ્યૂ', icon: Star, desc: '' },
    attendance: { labelEN: 'Attendance', labelGJ: 'હાજરી', icon: Calendar, desc: '' },
    marks: { labelEN: 'Marks', labelGJ: 'ગુણ', icon: Award, desc: '' },
    fees: { labelEN: 'Fees', labelGJ: 'ફી', icon: DollarSign, desc: '' },
    claims: { labelEN: 'Claims', labelGJ: 'દાવા', icon: FileText, desc: '' },
    gallery: { labelEN: 'Gallery', labelGJ: 'ગેલેરી', icon: ImageIcon, desc: '' },
  };

  const [confirmState, setConfirmState] = useState<null | { title: string; message: string; danger: boolean; onConfirm: () => void }>(null);
  const askConfirm = (title: string, message: string, onConfirm: () => void, danger = true) =>
    setConfirmState({ title, message, danger, onConfirm });
  const [deleteErrorToast, setDeleteErrorToast] = useState<string | null>(null);
  const deletingIdsRef = useRef<Set<string>>(new Set());
  const showDeleteError = () => {
    setDeleteErrorToast(language === 'GJ' ? 'ડિલીટ થઈ શક્યું નહીં. ફરી પ્રયાસ કરો.' : 'Could not delete. Please try again.');
    setTimeout(() => setDeleteErrorToast(null), 3000);
  };

  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [reviewsPending, setReviewsPending] = useState<any[]>([]);
  const [reviewsApproved, setReviewsApproved] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [paymentClaims, setPaymentClaims] = useState<any[]>([]);
  const [claimsLoading, setClaimsLoading] = useState<boolean>(false);
  const [selectedStudentForMarks, setSelectedStudentForMarks] = useState<any | null>(null);

  // Gallery Management states
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [galleryCategory, setGalleryCategory] = useState<'classroom' | 'events' | 'achievements' | 'facility'>('classroom');
  const [galleryCaption, setGalleryCaption] = useState<string>('');
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [uploadingGallery, setUploadingGallery] = useState<boolean>(false);
  const [galleryMsg, setGalleryMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [deletingGalleryId, setDeletingGalleryId] = useState<string | null>(null);

  const fetchGalleryImages = async () => {
    try {
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const data = await res.json();
        setGalleryImages(data.images || []);
      }
    } catch (e) {
      console.error('Fetch gallery error:', e);
    }
  };

  useEffect(() => {
    if (activeTab === 'gallery') {
      fetchGalleryImages();
    }
    if (activeTab === 'claims') {
      fetchPaymentClaims();
    }
  }, [activeTab]);

  const handleUploadGalleryImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFile) {
      setGalleryMsg({ type: 'error', text: 'Please select an image file to upload.' });
      return;
    }

    setUploadingGallery(true);
    setGalleryMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', galleryFile);
      formData.append('category', galleryCategory);
      formData.append('caption', galleryCaption);

      const res = await fetch('/api/gallery', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setGalleryMsg({ type: 'success', text: 'Photo uploaded to Gallery successfully!' });
        showSuccess('Photo uploaded to Gallery!');
        setGalleryFile(null);
        setGalleryCaption('');
        const fileInput = document.getElementById('admin-gallery-file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        fetchGalleryImages();
      } else {
        setGalleryMsg({ type: 'error', text: data.error || 'Failed to upload photo.' });
      }
    } catch (err) {
      console.error(err);
      setGalleryMsg({ type: 'error', text: 'Network error. Failed to upload photo.' });
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    if (deletingIdsRef.current.has(id)) return;
    deletingIdsRef.current.add(id);
    const prevImages = galleryImages;
    setGalleryImages((prev) => prev.filter((img) => img._id !== id));
    setDeletingGalleryId(id);
    try {
      const res = await fetch(`/api/gallery/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setGalleryImages(prevImages);
        showDeleteError();
      }
    } catch (err) {
      console.error(err);
      setGalleryImages(prevImages);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(id);
      setDeletingGalleryId(null);
    }
  };
  
  // Selected student details for fees modal
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentDetails, setStudentDetails] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);
  const [payingMonth, setPayingMonth] = useState<string | null>(null);
  
  // Fee payment form states
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMode, setPayMode] = useState<'cash' | 'upi'>('cash');
  const [payNote, setPayNote] = useState<string>('');

  // Fee filter states
  const [feeBranchFilter, setFeeBranchFilter] = useState<string>('');
  const [feeStandardFilter, setFeeStandardFilter] = useState<string>('');
  const [feeStatusFilter, setFeeStatusFilter] = useState<string>('');

  // UPI settings states (Email OTP 2-Step Verification)
  const [upiId, setUpiId] = useState<string>('');
  const [upiPayeeName, setUpiPayeeName] = useState<string>('');
  const [upiStep, setUpiStep] = useState<'form' | 'otp'>('form');
  const [otpCode, setOtpCode] = useState<string>('');
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [settingsMessage, setSettingsMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefreshRecords = async () => {
    setIsRefreshing(true);
    const currentTab = activeTab;
    try {
      await fetchData();
      await fetchOverviewLogs();
      handleTabChange(currentTab);
    } catch (e) {
      console.error('Refresh records error:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Listen for drawer toggle event fired from fixed header in AdminLayout
  useEffect(() => {
    const handleToggle = () => setIsNavDrawerOpen((prev) => !prev);
    window.addEventListener('toggle-admin-drawer', handleToggle);
    return () => window.removeEventListener('toggle-admin-drawer', handleToggle);
  }, []);

  // Handle mobile hardware back button for open drawer and modals
  useEffect(() => {
    const isAnyModalOpen = isNavDrawerOpen || Boolean(selectedStudentForMarks) || Boolean(selectedStudentId);
    if (isAnyModalOpen) {
      window.history.pushState({ modalOpen: true }, '');
      const handlePopState = () => {
        setIsNavDrawerOpen(false);
        setSelectedStudentForMarks(null);
        setSelectedStudentId(null);
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [isNavDrawerOpen, selectedStudentForMarks, selectedStudentId]);

  const handleRequestUpiOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage(null);
    const sanitizedUpiId = upiId.replace(/\s+/g, '').trim();
    const sanitizedPayeeName = upiPayeeName.trim();
    try {
      const res = await fetch('/api/settings/upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          upiId: sanitizedUpiId,
          upiPayeeName: sanitizedPayeeName,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUpiStep('otp');
        setSettingsMessage({ type: 'success', text: data.message || '6-digit verification code sent to your email.' });
      } else {
        setSettingsMessage({ type: 'error', text: data.error || 'Failed to request verification code' });
      }
    } catch (err) {
      console.error(err);
      setSettingsMessage({ type: 'error', text: 'Network error. Failed to send verification code.' });
    }
    setSavingSettings(false);
  };

  const handleVerifyUpiOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length !== 6) {
      setSettingsMessage({ type: 'error', text: 'Please enter a valid 6-digit code sent to your email.' });
      return;
    }
    setSavingSettings(true);
    setSettingsMessage(null);
    try {
      const res = await fetch('/api/settings/upi', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          otpCode: otpCode.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUpiStep('form');
        setOtpCode('');
        setUpiId(data.upiId);
        setUpiPayeeName(data.upiPayeeName);
        setSettingsMessage({ type: 'success', text: 'UPI settings verified & updated successfully!' });
        showSuccess('UPI settings updated!');
      } else {
        setSettingsMessage({ type: 'error', text: data.error || 'Invalid or expired verification code.' });
      }
    } catch (err) {
      console.error(err);
      setSettingsMessage({ type: 'error', text: 'Network error. Failed to verify code.' });
    }
    setSavingSettings(false);
  };

  const handleCancelUpiOtp = () => {
    setUpiStep('form');
    setOtpCode('');
    setSettingsMessage(null);
  };

  // Student & Teacher tab filter states
  const [studentBranchFilter, setStudentBranchFilter] = useState<string>('');
  const [studentStandardFilter, setStudentStandardFilter] = useState<string>('');
  const [teacherBranchFilter, setTeacherBranchFilter] = useState<string>('');
  const [teacherStandardFilter, setTeacherStandardFilter] = useState<string>('');

  const handleDeleteStudent = async (studentId: string, _studentName: string) => {
    if (deletingIdsRef.current.has(studentId)) return;
    deletingIdsRef.current.add(studentId);
    const prevStudents = students;
    setStudents((prev) => prev.filter((s) => s._id !== studentId));
    try {
      const res = await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
      if (!res.ok) {
        setStudents(prevStudents);
        showDeleteError();
      }
    } catch (e) {
      console.error(e);
      setStudents(prevStudents);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(studentId);
    }
  };

  const handleDeleteTeacher = async (teacherId: string, _teacherName: string) => {
    if (deletingIdsRef.current.has(teacherId)) return;
    deletingIdsRef.current.add(teacherId);
    const prevTeachers = teachers;
    setTeachers((prev) => prev.filter((t) => t._id !== teacherId));
    try {
      const res = await fetch(`/api/teachers/${teacherId}`, { method: 'DELETE' });
      if (!res.ok) {
        setTeachers(prevTeachers);
        showDeleteError();
      }
    } catch (e) {
      console.error(e);
      setTeachers(prevTeachers);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(teacherId);
    }
  };

  const handleToggleEnquiryReviewed = async (enqId: string, currentReviewed: boolean) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/admission-enquiry/${enqId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewed: !currentReviewed }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(
          !currentReviewed 
            ? 'Enquiry marked as reviewed.' 
            : 'Enquiry marked as unreviewed.'
        );
        if (!currentReviewed) showSuccess('Enquiry marked as reviewed!');
        fetchData();
      } else {
        setErrorMsg(data.error || 'Failed to update enquiry status.');
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Network error. Failed to update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (enqId: string, _visitorName: string) => {
    if (deletingIdsRef.current.has(enqId)) return;
    deletingIdsRef.current.add(enqId);
    const prevEnquiries = enquiries;
    setEnquiries((prev) => prev.filter((e) => e._id !== enqId));
    try {
      const res = await fetch(`/api/admission-enquiry/${enqId}`, { method: 'DELETE' });
      if (!res.ok) {
        setEnquiries(prevEnquiries);
        showDeleteError();
      }
    } catch (e) {
      console.error(e);
      setEnquiries(prevEnquiries);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(enqId);
    }
  };

  const formatMonthLabel = (monthYearStr: string) => {
    if (!monthYearStr) return '';
    const [year, month] = monthYearStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('default', { month: 'long', year: 'numeric' });
  };

  const handleViewDetails = async (studentId: string) => {
    setSelectedStudentId(studentId);
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/fees/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setStudentDetails(data);
      }
    } catch (e) {
      console.error('Error fetching details:', e);
    }
    setLoadingDetails(false);
  };

  const handleSavePayment = async (monthYear: string) => {
    if (payAmount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    try {
      const res = await fetch(`/api/fees/${selectedStudentId}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthYear,
          amount: payAmount,
          mode: payMode,
          note: payNote,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudentDetails({ ...studentDetails, breakdown: data.breakdown });
        setPayingMonth(null);
        // Refresh main list
        const feesRes = await fetch('/api/fees');
        if (feesRes.ok) {
          const feesData = await feesRes.json();
          setFees(feesData.fees || []);
        }
      } else {
        alert(data.error || 'Failed to record payment');
      }
    } catch (e) {
      console.error(e);
      alert('Network error. Failed to save payment.');
    }
  };

  const handleRemovePayment = async (monthYear: string) => {
    const key = `pay-${selectedStudentId}-${monthYear}`;
    if (deletingIdsRef.current.has(key)) return;
    deletingIdsRef.current.add(key);
    const prevDetails = studentDetails;
    if (studentDetails?.breakdown) {
      setStudentDetails({
        ...studentDetails,
        breakdown: studentDetails.breakdown.map((b: any) =>
          b.monthYear === monthYear ? { ...b, paid: false, mode: undefined, paidAt: undefined, paymentId: undefined } : b
        ),
      });
    }
    try {
      const res = await fetch(`/api/fees/${selectedStudentId}/payments`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthYear }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStudentDetails({ ...studentDetails, breakdown: data.breakdown });
        const feesRes = await fetch('/api/fees');
        if (feesRes.ok) {
          const feesData = await feesRes.json();
          setFees(feesData.fees || []);
        }
      } else {
        setStudentDetails(prevDetails);
        showDeleteError();
      }
    } catch (e) {
      console.error(e);
      setStudentDetails(prevDetails);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(key);
    }
  };

  const handleSendReminder = (student: any, breakdown: any[]) => {
    const pendingItems = breakdown.filter((b: any) => !b.paid);
    const pendingMonthsLabels = pendingItems.map((b: any) => formatMonthLabel(b.monthYear));
    const totalPendingAmount = pendingItems.reduce((sum: number, b: any) => sum + b.amount, 0);

    const messageText = `Namaste, ${student.name} ki fee pending hai:\n${pendingMonthsLabels.join(', ')} — total ₹${totalPendingAmount}.\nKripya jaldi bhugtan karein. — Vinayak Tuition Classes`;

    const parentPhone = student.parentContact || student.phone || '';
    const cleanPhone = parentPhone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const waLink = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`;
    window.open(waLink, '_blank');
  };

  const handleSendPushReminder = async (student: any, breakdown: any[]) => {
    if (isOfflineNow()) {
      setToastState({ message: offlineWriteMsg(language === 'GJ'), type: 'error' });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToastState(null), 3000);
      return;
    }
    try {
      const pendingItems = breakdown.filter((b: any) => !b.paid);
      const totalPending = pendingItems.reduce((sum: number, b: any) => sum + b.amount, 0);

      const targetStudentId = student.id || student._id;

      const res = await fetch('/api/fees/remind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: targetStudentId,
          totalPending
        })
      });

      if (res.ok) {
        showSuccess(language === 'GJ' ? 'રિમાઇન્ડર મોકલ્યું ✓' : 'Reminder sent ✓');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to send push reminder');
      }
    } catch (e) {
      console.error(e);
      alert('Network error. Failed to send push reminder.');
    }
  };

  const tabTranslations: Record<'EN' | 'GJ', Record<string, string>> = {
    EN: {
      students: "students",
      teachers: "teachers",
      enquiries: "admissions / enquiries",
      reviews: "reviews / testimonials",
      attendance: "attendance",
      marks: "marks",
      fees: "fees"
    },
    GJ: {
      students: "વિદ્યાર્થીઓ",
      teachers: "શિક્ષકો",
      enquiries: "પ્રવેશ પૂછપરછ",
      reviews: "પ્રતિસાદ / સમીક્ષાઓ",
      attendance: "હાજરી",
      marks: "પરીક્ષા ગુણ",
      fees: "ફી વિગતો"
    }
  };
  
  // Overview tables filter selections
  const [filterBranch, setFilterBranch] = useState<string>('VINAYAK 1 SHIVAM');
  const [filterStandard, setFilterStandard] = useState<string>('10');
  const [filterSubject, setFilterSubject] = useState<string>('Maths');
  const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Auto-update filterSubject when filterStandard changes if current subject is not valid for standard
  useEffect(() => {
    const validSubjects = SUBJECTS_BY_STANDARD[filterStandard] || [];
    if (validSubjects.length > 0 && !validSubjects.includes(filterSubject)) {
      setFilterSubject(validSubjects[0]);
    }
  }, [filterStandard]);
  
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [marksRecords, setMarksRecords] = useState<TestMarkRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [toastState, setToastState] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showSuccess = (message: string) => {
    setToastState({ message, type: 'success' });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastState(null), 1800);
  };

  // New Teacher Form States
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    branches: [] as string[],
    standards: [] as string[],
    subject: 'Maths',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch initial collections in parallel
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [
        studentsRes,
        teachersRes,
        enquiriesRes,
        pendingRes,
        approvedRes,
        feesRes,
        settingsRes,
      ] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/teachers'),
        fetch('/api/admission-enquiry'),
        fetch('/api/reviews/pending'),
        fetch('/api/reviews'),
        fetch('/api/fees'),
        fetch('/api/settings/upi'),
      ]);

      const [
        studentsData,
        teachersData,
        enquiriesData,
        pendingData,
        approvedData,
        feesData,
        settingsData,
      ] = await Promise.all([
        studentsRes.ok ? studentsRes.json() : null,
        teachersRes.ok ? teachersRes.json() : null,
        enquiriesRes.ok ? enquiriesRes.json() : null,
        pendingRes.ok ? pendingRes.json() : null,
        approvedRes.ok ? approvedRes.json() : null,
        feesRes.ok ? feesRes.json() : null,
        settingsRes.ok ? settingsRes.json() : null,
      ]);

      if (studentsData && teachersData) {
        setStudents(studentsData.students || []);
        setTeachers(teachersData.teachers || []);
      } else {
        setErrorMsg('Failed to load portal collections');
      }

      if (enquiriesData) setEnquiries(enquiriesData.enquiries || []);
      if (pendingData) setReviewsPending(pendingData.reviews || []);
      if (approvedData) setReviewsApproved(approvedData.reviews || []);
      if (feesData) setFees(feesData.fees || []);
      if (settingsData) {
        setUpiId(settingsData.upiId || '');
        setUpiPayeeName(settingsData.upiPayeeName || '');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Failed to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Payment Claims
  const fetchPaymentClaims = async () => {
    setClaimsLoading(true);
    try {
      const res = await fetch('/api/fees/claims');
      if (res.ok) {
        const data = await res.json();
        setPaymentClaims(data.claims || []);
      }
    } catch (e) {
      console.error('Fetch payment claims error:', e);
    } finally {
      setClaimsLoading(false);
    }
  };

  const handleClaimAction = async (claimId: string, action: 'confirm' | 'reject') => {
    try {
      const res = await fetch(`/api/fees/claims/${claimId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        showSuccess(data.message || `Claim ${action}ed successfully!`);
        fetchPaymentClaims();
        // Also refresh fees list
        const feesRes = await fetch('/api/fees');
        if (feesRes.ok) {
          const feesData = await feesRes.json();
          setFees(feesData.fees || []);
        }
      } else {
        setErrorMsg(data.error || `Failed to ${action} claim.`);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Network error. Failed to process claim.');
    }
  };

  // Deep-linking tab auto-selection from URL query parameter
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      let target = tabParam.toLowerCase();
      if (target === 'admissions') target = 'enquiries';
      const validTabs = ['students', 'teachers', 'enquiries', 'reviews', 'attendance', 'marks', 'fees', 'claims', 'gallery'];
      if (validTabs.includes(target)) {
        setActiveTab(target as any);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveReview = async (id: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/reviews/${id}/approve`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setSuccessMsg('Review approved successfully!');
        showSuccess('Review approved and published!');
        fetchData();
      } else {
        const data = await res.json();
        setErrorMsg(data.error || 'Failed to approve review');
      }
    } catch (e) {
      setErrorMsg('Failed to connect to the server');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (deletingIdsRef.current.has(id)) return;
    deletingIdsRef.current.add(id);
    const prevPending = reviewsPending;
    const prevApproved = reviewsApproved;
    setReviewsPending((prev) => prev.filter((r) => r._id !== id));
    setReviewsApproved((prev) => prev.filter((r) => r._id !== id));
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setReviewsPending(prevPending);
        setReviewsApproved(prevApproved);
        showDeleteError();
      }
    } catch (e) {
      setReviewsPending(prevPending);
      setReviewsApproved(prevApproved);
      showDeleteError();
    } finally {
      deletingIdsRef.current.delete(id);
    }
  };

  useEffect(() => {
    fetchOverviewLogs();
  }, [activeTab, filterBranch, filterSubject, filterStandard, filterDate]);

  const fetchOverviewLogs = async () => {
    if (activeTab !== 'attendance' && activeTab !== 'marks') return;
    setErrorMsg(null);
    setLogsLoading(true);
    try {
      const queryParams = new URLSearchParams({
        branch: filterBranch,
        subject: filterSubject,
        standard: filterStandard,
      });

      if (activeTab === 'attendance') {
        if (filterDate) queryParams.set('date', filterDate);
      }

      const endpoint = activeTab === 'attendance' ? '/api/attendance' : '/api/marks';
      const res = await fetch(`${endpoint}?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (activeTab === 'attendance') {
          setAttendanceRecords(data.records || []);
        } else {
          setMarksRecords(data.records || []);
        }
      } else {
        setErrorMsg('Failed to retrieve overview logs');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load filters data');
    } finally {
      setLogsLoading(false);
    }
  };

  // Handle branch checkboxes for teacher creation
  const handleBranchCheckbox = (branchName: string) => {
    setNewTeacher((prev) => {
      const exists = prev.branches.includes(branchName);
      const nextBranches = exists
        ? prev.branches.filter((b) => b !== branchName)
        : [...prev.branches, branchName];
      return { ...prev, branches: nextBranches };
    });
  };

  const handleStandardCheckbox = (std: string) => {
    setNewTeacher((prev) => {
      const exists = prev.standards.includes(std);
      const nextStandards = exists
        ? prev.standards.filter((s) => s !== std)
        : [...prev.standards, std];
      return { ...prev, standards: nextStandards };
    });
  };

  // Submit New Teacher handler
  const handleAddTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTeacher.branches.length === 0) {
      setErrorMsg('Please select at least one branch for the teacher');
      return;
    }
    if (newTeacher.standards.length === 0) {
      setErrorMsg('Please select at least one standard for the teacher');
      return;
    }

    setFormSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTeacher),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMsg(`Teacher ${newTeacher.name} registered successfully!`);
        setNewTeacher({
          name: '',
          email: '',
          phone: '',
          password: '',
          branches: [],
          standards: [],
          subject: 'Maths',
        });
        // Reload list
        fetchData();
      } else {
        setErrorMsg(data.error || 'Failed to add teacher');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please try again.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Search and dropdown filtering
  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBranch = studentBranchFilter ? s.branch === studentBranchFilter : true;
    const matchesStandard = studentStandardFilter ? s.standard === studentStandardFilter : true;
    return matchesSearch && matchesBranch && matchesStandard;
  });

  const filteredTeachers = teachers.filter((t) => {
    const matchesSearch = 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBranch = teacherBranchFilter ? (t.branches || []).includes(teacherBranchFilter) : true;
    const matchesStandard = teacherStandardFilter ? (t.standards || []).includes(teacherStandardFilter) : true;
    return matchesSearch && matchesBranch && matchesStandard;
  });

  const filteredFees = fees.filter((record) => {
    const matchesSearch = record.name ? record.name.toLowerCase().includes(searchQuery.toLowerCase()) : true;
    const matchesBranch = feeBranchFilter ? record.branch === feeBranchFilter : true;
    const matchesStandard = feeStandardFilter ? String(record.standard) === feeStandardFilter : true;
    const matchesStatus = feeStatusFilter === 'pending'
      ? record.status !== 'all_paid'
      : feeStatusFilter === 'paid'
      ? record.status === 'all_paid'
      : true;
    return matchesSearch && matchesBranch && matchesStandard && matchesStatus;
  });

  const branchOptions = ["VINAYAK 1 SHIVAM", "VINAYAK 2 RAILWAY EAST"];
  const allSubjects = ["English", "Maths", "Social Science", "Science", "Account", "Business Administration", "Economics", "Statistics"];
  const availableSubjects = SUBJECTS_BY_STANDARD[filterStandard] || allSubjects;

  const isGj = language === 'GJ';
  const firstName = (user?.name || (isGj ? 'એડમિન' : 'Admin')).split(' ')[0];
  const unreviewedEnquiriesCount = enquiries.filter((e: any) => !e.reviewed).length;
  const pendingReviewsCount = reviewsPending.length;
  const pendingClaimsCount = paymentClaims.filter((c: any) => c.status === 'pending').length;
  const totalPendingFees = fees.reduce((sum: number, r: any) => sum + (r.totalPending || 0), 0);
  const activeNavId = activeTab === null
    ? 'home'
    : activeTab === 'more'
    ? 'more'
    : (NAV.find(n => n.sections.includes(activeTab))?.id || 'home');

  return (
    <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8 max-w-6xl flex-grow flex flex-col justify-start">
      {/* Slim Top Row */}
      <div className="flex items-center justify-between gap-2 mb-4 text-left">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeTab === null ? (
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
              onClick={() => handleTabChange(null)}
              aria-label={isGj ? 'પાછળ' : 'Back'}
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#8B5CF6] shadow-sm shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white truncate">
            {activeTab === null
              ? (isGj ? `નમસ્તે, ${firstName}` : `Hello, ${firstName}`)
              : activeTab === 'more'
              ? (isGj ? 'વધુ' : 'More')
              : (isGj ? SECTION_INFO[activeTab]?.labelGJ : SECTION_INFO[activeTab]?.labelEN)}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(activeTab === 'students' || activeTab === 'teachers' || activeTab === 'fees') && (
            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              aria-label={isGj ? 'શોધો' : 'Search'}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                showSearch
                  ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleRefreshRecords}
            disabled={isRefreshing || loading}
            aria-label={isGj ? 'રિફ્રેશ' : 'Refresh'}
            className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#8B5CF6] shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#8B5CF6]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Segmented Switch for People, Fees, and Records */}
      {activeTab && ['students', 'teachers'].includes(activeTab) && (
        <div className="mb-3">
          <Segmented
            items={[
              { id: 'students', label: isGj ? 'વિદ્યાર્થીઓ' : 'Students' },
              { id: 'teachers', label: isGj ? 'શિક્ષકો' : 'Teachers' },
            ]}
            value={activeTab}
            onChange={(v) => handleTabChange(v)}
          />
        </div>
      )}
      {activeTab && ['fees', 'claims'].includes(activeTab) && (
        <div className="mb-3">
          <Segmented
            items={[
              { id: 'fees', label: isGj ? 'ફી' : 'Fees' },
              { id: 'claims', label: isGj ? 'દાવા' : 'Claims' },
            ]}
            value={activeTab}
            onChange={(v) => handleTabChange(v)}
          />
        </div>
      )}
      {activeTab && ['attendance', 'marks'].includes(activeTab) && (
        <div className="mb-3">
          <Segmented
            items={[
              { id: 'attendance', label: isGj ? 'હાજરી' : 'Attendance' },
              { id: 'marks', label: isGj ? 'ગુણ' : 'Marks' },
            ]}
            value={activeTab}
            onChange={(v) => handleTabChange(v)}
          />
        </div>
      )}

      {/* Global Alerts */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-4 mb-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-sm font-semibold text-left">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 p-4 mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-sm font-semibold text-left">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Home Overview (2x2 Grid + Needs Attention) */}
      {activeTab === null && (
        <div className="space-y-4 text-left">
          <PushEnableBanner isGj={isGj} />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleTabChange('students')}
              className="rounded-2xl glass p-4 shadow-sm text-left flex flex-col justify-between gap-2 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{loading ? '...' : students.length}</span>
                <span className="text-[11px] font-bold text-slate-400">{isGj ? 'વિદ્યાર્થીઓ' : 'Students'}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('teachers')}
              className="rounded-2xl glass p-4 shadow-sm text-left flex flex-col justify-between gap-2 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{loading ? '...' : teachers.length}</span>
                <span className="text-[11px] font-bold text-slate-400">{isGj ? 'શિક્ષકો' : 'Faculty'}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('fees')}
              className="rounded-2xl glass p-4 shadow-sm text-left flex flex-col justify-between gap-2 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center">
                <IndianRupee className="w-4 h-4" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white block truncate">
                  {loading ? '...' : `₹${totalPendingFees.toLocaleString('en-IN')}`}
                </span>
                <span className="text-[11px] font-bold text-slate-400">{isGj ? 'બાકી ફી' : 'Fees pending'}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('enquiries')}
              className={`relative rounded-2xl glass p-4 shadow-sm text-left flex flex-col justify-between gap-2 active:scale-[0.98] transition-transform cursor-pointer ${
                unreviewedEnquiriesCount > 0
                  ? 'border-amber-300 dark:border-amber-600/70'
                  : ''
              }`}
            >
              {unreviewedEnquiriesCount > 0 && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-amber-500" />
              )}
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white block">{loading ? '...' : unreviewedEnquiriesCount}</span>
                <span className="text-[11px] font-bold text-slate-400">{isGj ? 'પૂછપરછ' : 'Enquiries'}</span>
              </div>
            </button>
          </div>

          {(unreviewedEnquiriesCount > 0 || pendingClaimsCount > 0 || pendingReviewsCount > 0) && (
            <div className="space-y-2 pt-1">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400">
                {isGj ? 'ધ્યાન આપો' : 'Needs attention'}
              </h2>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
                {unreviewedEnquiriesCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleTabChange('enquiries')}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <ClipboardList className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isGj ? 'પૂછપરછ' : 'Enquiries'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-600">{unreviewedEnquiriesCount}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                )}
                {pendingClaimsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleTabChange('claims')}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-[#8B5CF6]" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isGj ? 'દાવા' : 'Claims'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6]">{pendingClaimsCount}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                )}
                {pendingReviewsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reviews')}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Star className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isGj ? 'રિવ્યૂ' : 'Reviews'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-600">{pendingReviewsCount}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile More Tab */}
      {activeTab === 'more' && (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden text-left">
          <button
            type="button"
            onClick={() => handleTabChange('enquiries')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ClipboardList className="w-4 h-4 text-[#8B5CF6]" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{isGj ? 'પૂછપરછ' : 'Enquiries'}</span>
            </div>
            <div className="flex items-center gap-2">
              {unreviewedEnquiriesCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center">{unreviewedEnquiriesCount}</span>
              )}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('reviews')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Star className="w-4 h-4 text-[#8B5CF6]" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{isGj ? 'રિવ્યૂ' : 'Reviews'}</span>
            </div>
            <div className="flex items-center gap-2">
              {pendingReviewsCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center">{pendingReviewsCount}</span>
              )}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('gallery')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ImageIcon className="w-4 h-4 text-[#8B5CF6]" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{isGj ? 'ગેલેરી' : 'Gallery'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <PushNotificationRow isGj={isGj} />

          <div className="h-2 bg-slate-50 dark:bg-slate-950/60" />

          <Link
            href="/teacher/dashboard"
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40"
          >
            <div className="flex items-center gap-3">
              <Briefcase className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{isGj ? 'શિક્ષક વર્કસ્પેસ' : 'Teacher Workspace'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <button
            type="button"
            onClick={() => askConfirm(
              isGj ? 'લૉગ આઉટ કરવું છે?' : 'Log out?',
              isGj ? 'તમે એડમિન પોર્ટલમાંથી બહાર નીકળશો.' : 'You will be signed out of the admin portal.',
              () => { logout(); }
            )}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-red-500/5 text-red-500 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-bold">{isGj ? 'લૉગ આઉટ' : 'Log out'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-red-400" />
          </button>
        </div>
      )}

      {/* Search & Filters (Students & Teachers) */}
      {(activeTab === 'students' || activeTab === 'teachers') && (
        <div className="flex flex-col gap-2 mb-3 text-left">
          {showSearch && (
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={activeTab === 'students' ? (isGj ? 'નામથી શોધો...' : 'Search by name...') : (isGj ? 'નામ/વિષયથી શોધો...' : 'Search by name/subject...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none transition-colors"
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={activeTab === 'students' ? studentBranchFilter : teacherBranchFilter}
              onChange={(e) => {
                if (activeTab === 'students') setStudentBranchFilter(e.target.value);
                else setTeacherBranchFilter(e.target.value);
              }}
              className="px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none w-full cursor-pointer"
            >
              <option value="">{isGj ? 'બધી શાખાઓ' : 'All Branches'}</option>
              {branchOptions.map((br, idx) => (
                <option key={idx} value={br}>{br}</option>
              ))}
            </select>

            <select
              value={activeTab === 'students' ? studentStandardFilter : teacherStandardFilter}
              onChange={(e) => {
                if (activeTab === 'students') setStudentStandardFilter(e.target.value);
                else setTeacherStandardFilter(e.target.value);
              }}
              className="px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none w-full cursor-pointer"
            >
              <option value="">{isGj ? 'બધા ધોરણો' : 'All Standards'}</option>
              {["9", "10", "11", "12"].map((std, idx) => (
                <option key={idx} value={std}>{isGj ? 'ધોરણ' : 'Std.'} {std}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Tab Panels */}
      <div className="flex-grow">
        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
            {loading ? (
              <SkeletonRows rows={4} />
            ) : filteredStudents.length === 0 ? (
              <EmptyState icon={Users} title="No student records found." subtitle="Students will appear here once they register." />
            ) : (
              <>
                {/* Mobile Expandable Card List */}
                <div className="md:hidden space-y-2.5">
                  {filteredStudents.map((st) => {
                    const isOpen = expandedCardId === `st-${st._id}`;
                    return (
                      <div key={st._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedCardId(isOpen ? null : `st-${st._id}`)}
                          className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{st.name}</p>
                            <p className="text-[11px] font-semibold text-slate-500 truncate">{st.branch || '-'} • Std. {st.standard}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {!st.email && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20 whitespace-nowrap">Guest</span>
                            )}
                            <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                          </div>
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">{language === 'GJ' ? 'ફોન' : 'Phone'}</span>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{st.phone || st.parentContact || <span className="text-slate-400">{language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added'}</span>}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">{language === 'GJ' ? 'શાખા' : 'Branch'}</span>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{st.branch || '-'}</span>
                            </div>
                            <div className="flex justify-end pt-1">
                              <button
                                onClick={() => askConfirm(
                                  language === 'GJ' ? 'આ વિદ્યાર્થી ડિલીટ કરવો છે?' : 'Delete this student?',
                                  language === 'GJ' ? `"${st.name}" ને કાયમી ડિલીટ કરવા માંગો છો? આ ક્રિયા પાછી ખેંચી શકાશે નહીં.` : `Permanently delete "${st.name}"? This cannot be undone.`,
                                  () => handleDeleteStudent(st._id, st.name)
                                )}
                                className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-950/40 bg-red-500/10 text-red-500 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{language === 'GJ' ? 'ડિલીટ' : 'Delete'}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                <table className="min-w-max w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'નામ' : 'Name'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'શાખા' : 'Branch Office'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ધોરણ' : 'Standard'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ફોન' : 'Phone'}</th>
                      <th className="py-2 px-2 sm:px-4 text-right">{language === 'GJ' ? 'ક્રિયા' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                    {filteredStudents.map((st) => (
                      <tr key={st._id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          <div className="space-y-0.5 text-left">
                            <span>{st.name}</span>
                            {!st.email && (
                              <span className="block text-[8px] uppercase tracking-wider text-amber-500 font-bold whitespace-nowrap">
                                Guest Admission Form
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {st.branch || <span className="text-slate-400">-</span>}
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          Std. {st.standard}
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-bold text-slate-500 dark:text-slate-500 whitespace-nowrap">
                          {st.phone || st.parentContact || <span className="text-slate-400">{language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added'}</span>}
                        </td>
                        <td className="py-2 px-2 sm:px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => askConfirm(
                              language === 'GJ' ? 'આ વિદ્યાર્થી ડિલીટ કરવો છે?' : 'Delete this student?',
                              language === 'GJ' ? `"${st.name}" ને કાયમી ડિલીટ કરવા માંગો છો? આ ક્રિયા પાછી ખેંચી શકાશે નહીં.` : `Permanently delete "${st.name}"? This cannot be undone.`,
                              () => handleDeleteStudent(st._id, st.name)
                            )}
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-950/40 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                            title={language === 'GJ' ? 'વિદ્યાર્થી ખાતું ડિલીટ કરો' : 'Delete Student Account'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        )}

        {/* Teachers Tab */}
        {activeTab === 'teachers' && (
          <div>
            <div className="w-full overflow-hidden glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
              {loading ? (
                <SkeletonRows rows={4} />
              ) : filteredTeachers.length === 0 ? (
                <EmptyState icon={Briefcase} title={isGj ? 'કોઈ શિક્ષકો નથી.' : 'No teachers registered.'} />
              ) : (
                <>
                  {/* Mobile Expandable Card List */}
                  <div className="md:hidden space-y-2.5">
                    {filteredTeachers.map((tch) => {
                      const isOpen = expandedCardId === `tch-${tch._id}`;
                      return (
                        <div key={tch._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedCardId(isOpen ? null : `tch-${tch._id}`)}
                            className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{tch.name}</p>
                              <p className="text-[11px] font-semibold text-slate-500 truncate">{tch.branches.map(b => b.split(' ')[1] || b).join(', ')} • Std. {(tch.standards || []).join(', ')}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6] whitespace-nowrap">{tch.subject}</span>
                              <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                            </div>
                          </button>
                          {isOpen && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
                              <div className="flex justify-between gap-2">
                                <span className="text-slate-400 font-semibold">Email</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200 truncate">{tch.email}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-slate-400 font-semibold">Phone</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200">{tch.phone}</span>
                              </div>
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => askConfirm(
                                    language === 'GJ' ? 'આ શિક્ષક ડિલીટ કરવા છે?' : 'Delete this teacher?',
                                    language === 'GJ' ? `"${tch.name}" ને કાયમી ડિલીટ કરવા માંગો છો? આ ક્રિયા પાછી ખેંચી શકાશે નહીં.` : `Permanently delete "${tch.name}"? This cannot be undone.`,
                                    () => handleDeleteTeacher(tch._id, tch.name)
                                  )}
                                  className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-950/40 bg-red-500/10 text-red-500 text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>{language === 'GJ' ? 'ડિલીટ' : 'Delete'}</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                  <table className="min-w-max w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'શિક્ષકનું નામ' : 'Teacher Name'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'વિષય' : 'Subject'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'શાખાઓ' : 'Branches'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ધોરણો' : 'Standards'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ફોન' : 'Phone'}</th>
                        <th className="py-2 px-2 sm:px-4 text-right">{language === 'GJ' ? 'ક્રિયા' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                      {filteredTeachers.map((tch) => (
                        <tr key={tch._id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 text-left whitespace-nowrap">
                            <div className="space-y-0.5">
                              <span className="block">{tch.name}</span>
                              <span className="block text-[10px] text-slate-400 font-semibold">{tch.email}</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 sm:px-4 font-black text-[#8B5CF6] whitespace-nowrap">
                            {tch.subject}
                          </td>
                          <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                            <div className="flex flex-wrap gap-1">
                              {tch.branches.map((br, idx) => (
                                <span key={idx} className="bg-blue-500/10 text-blue-500 border border-blue-500/20 px-2 py-0.5 rounded text-[9px] font-black uppercase whitespace-nowrap">
                                  {br.split(' ')[1] || br}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                            <div className="flex flex-wrap gap-1">
                              {(tch.standards || []).map((std, idx) => (
                                <span key={idx} className="bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/20 px-2 py-0.5 rounded text-[9px] font-black uppercase whitespace-nowrap">
                                  Std. {std}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-2 px-2 sm:px-4 font-bold text-slate-500 dark:text-slate-500 whitespace-nowrap">
                            {tch.phone}
                          </td>
                          <td className="py-2 px-2 sm:px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => askConfirm(
                                language === 'GJ' ? 'આ શિક્ષક ડિલીટ કરવા છે?' : 'Delete this teacher?',
                                language === 'GJ' ? `"${tch.name}" ને કાયમી ડિલીટ કરવા માંગો છો? આ ક્રિયા પાછી ખેંચી શકાશે નહીં.` : `Permanently delete "${tch.name}"? This cannot be undone.`,
                                () => handleDeleteTeacher(tch._id, tch.name)
                              )}
                              className="p-1.5 rounded-lg border border-red-200 dark:border-red-950/40 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                              title={language === 'GJ' ? 'શિક્ષક ખાતું ડિલીટ કરો' : 'Delete Teacher Account'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </>
              )}
            </div>

            {/* Floating + Button for Add Teacher */}
            <button
              type="button"
              onClick={() => setShowAddTeacherModal(true)}
              aria-label={isGj ? 'નવો શિક્ષક ઉમેરો' : 'Add New Faculty'}
              className="fixed bottom-20 right-4 lg:bottom-6 z-40 w-12 h-12 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white shadow-lg shadow-[#8B5CF6]/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-6 h-6" />
            </button>

            {/* Bottom-sheet / Modal: Add teacher form */}
            {showAddTeacherModal && (
              <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowAddTeacherModal(false)}>
                <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl glass p-5 shadow-2xl text-left">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center">
                      <PlusCircle className="w-4 h-4 text-[#8B5CF6] mr-2" />
                      {isGj ? 'નવો શિક્ષક ઉમેરો' : 'Add New Faculty'}
                    </h3>
                    <button type="button" onClick={() => setShowAddTeacherModal(false)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleAddTeacherSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Name</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.name}
                    onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newTeacher.email}
                    onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    placeholder="e.g. rahul@example.com"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Contact Number</label>
                  <input
                    type="tel"
                    required
                    value={newTeacher.phone}
                    onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    placeholder="10-digit phone"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Password</label>
                  <input
                    type="password"
                    required
                    value={newTeacher.password}
                    onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    placeholder="Password (min 8 chars)"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Subject Taught</label>
                  <select
                    value={newTeacher.subject}
                    onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                  >
                    {allSubjects.map((sub, idx) => (
                      <option key={idx} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Assigned Branches</label>
                  <div className="grid grid-cols-2 gap-2">
                    {branchOptions.map((br, idx) => (
                      <label key={idx} className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 dark:text-slate-350 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTeacher.branches.includes(br)}
                          onChange={() => handleBranchCheckbox(br)}
                          className="rounded border-slate-300 text-[#8B5CF6] focus:ring-[#8B5CF6] cursor-pointer shrink-0"
                        />
                        <span className="truncate">{br}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Assigned Standards</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["9", "10", "11", "12"].map((std, idx) => (
                      <label key={idx} className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 dark:text-slate-350 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTeacher.standards.includes(std)}
                          onChange={() => handleStandardCheckbox(std)}
                          className="rounded border-slate-300 text-[#8B5CF6] focus:ring-[#8B5CF6] cursor-pointer shrink-0"
                        />
                        <span>Standard {std}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full py-2.5 mt-4 text-xs font-black text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl transition-all shadow-md shadow-[#8B5CF6]/10 flex items-center justify-center space-x-2"
                >
                    {formSubmitting ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                    ) : (
                      <span>{isGj ? 'શિક્ષક ઉમેરો' : 'Register Teacher'}</span>
                    )}
                  </button>
                </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Enquiries Tab */}
        {activeTab === 'enquiries' && (
          <div className="glass-card rounded-2xl border border-slate-205 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div className="text-left flex items-center space-x-2">
                <ClipboardList className="w-5 h-5 text-[#8B5CF6]" />
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">Admission Enquiries Overview</h2>
                  <p className="text-[10px] font-semibold text-slate-400">Incoming inquiries from the homepage form.</p>
                </div>
              </div>
            </div>

            {loading ? (
              <SkeletonRows rows={4} />
            ) : enquiries.length === 0 ? (
              <EmptyState icon={ClipboardList} title="No enquiries submitted yet." subtitle="Visitor inquiries from the homepage form will appear here." />
            ) : (
              <>
                {/* Mobile Expandable Card List */}
                <div className="md:hidden space-y-2.5">
                  {enquiries.map((enq) => {
                    const isOpen = expandedCardId === `enq-${enq._id}`;
                    return (
                      <div key={enq._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedCardId(isOpen ? null : `enq-${enq._id}`)}
                          className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{enq.name}</p>
                            <p className="text-[11px] font-semibold text-slate-500 truncate">{enq.standard} • {enq.parentContact}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase whitespace-nowrap ${
                              enq.medium === 'English' ? 'bg-blue-500/10 text-blue-500' : 'bg-orange-500/10 text-orange-500'
                            }`}>{enq.medium}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase whitespace-nowrap ${
                              enq.reviewed ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                            }`}>{enq.reviewed ? 'Reviewed' : 'New'}</span>
                            <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                          </div>
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">Contact</span>
                              <a href={`tel:${enq.parentContact}`} className="font-bold text-[#8B5CF6]">{enq.parentContact}</a>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">Date</span>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{new Date(enq.createdAt).toLocaleDateString()}</span>
                            </div>
                            {enq.message && (
                              <div>
                                <span className="text-slate-400 font-semibold block">Message</span>
                                <span className="text-slate-700 dark:text-slate-200">{enq.message}</span>
                              </div>
                            )}
                            <div className="flex items-center justify-end gap-2 pt-1">
                              <button
                                onClick={() => handleToggleEnquiryReviewed(enq._id, enq.reviewed)}
                                className="px-3 py-1.5 rounded-lg bg-[#8B5CF6]/10 text-[#8B5CF6] text-xs font-bold"
                              >
                                {enq.reviewed ? 'Undo' : 'Mark Reviewed'}
                              </button>
                              <button
                                onClick={() => askConfirm(
                                  language === 'GJ' ? 'આ પૂછપરછ ડિલીટ કરવી છે?' : 'Delete this enquiry?',
                                  language === 'GJ' ? `"${enq.name}" ની પૂછપરછ ડિલીટ કરવા માંગો છો?` : `Permanently delete enquiry from "${enq.name}"?`,
                                  () => handleDeleteEnquiry(enq._id, enq.name)
                                )}
                                className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{language === 'GJ' ? 'ડિલીટ' : 'Delete'}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto w-full rounded-2xl border border-slate-200 dark:border-slate-850 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                <table className="min-w-max w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-850 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'મુલાકાતીનું નામ' : 'Visitor Name'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'સંપર્ક' : 'Contact'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ધોરણ' : 'Requested Standard'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'માધ્યમ' : 'Medium'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'સંદેશ' : 'Message'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'તારીખ' : 'Received At'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'સ્થિતિ' : 'Status'}</th>
                      <th className="py-2 px-2 sm:px-4 text-right">{language === 'GJ' ? 'ક્રિયા' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                    {enquiries.map((enq) => (
                      <tr key={enq._id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">{enq.name}</td>
                        <td className="py-2 px-2 sm:px-4 font-bold text-slate-650 dark:text-slate-400 whitespace-nowrap">
                          <a href={`tel:${enq.parentContact}`} className="hover:text-[#8B5CF6] transition-colors">{enq.parentContact}</a>
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-black text-[#8B5CF6] whitespace-nowrap">{enq.standard}</td>
                        <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase whitespace-nowrap ${
                            enq.medium === 'English' 
                              ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' 
                              : 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                          }`}>
                            {enq.medium}
                          </span>
                        </td>
                        <td className="py-2 px-2 sm:px-4 max-w-xs truncate text-slate-550 dark:text-slate-450" title={enq.message}>
                          {enq.message || '-'}
                        </td>
                        <td className="py-2 px-2 sm:px-4 text-slate-400 font-semibold whitespace-nowrap">
                          {new Date(enq.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border whitespace-nowrap ${
                            enq.reviewed 
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                              : 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse'
                          }`}>
                            {enq.reviewed ? 'Reviewed' : 'New'}
                          </span>
                        </td>
                        <td className="py-2 px-2 sm:px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleToggleEnquiryReviewed(enq._id, enq.reviewed)}
                              className={`px-2 py-1 rounded-lg border text-[10px] font-black transition-colors cursor-pointer whitespace-nowrap ${
                                enq.reviewed 
                                  ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-200/50' 
                                  : 'bg-[#8B5CF6]/10 border-[#8B5CF6]/20 text-[#8B5CF6] hover:bg-[#8B5CF6]/20'
                              }`}
                              title={enq.reviewed ? "Mark as New" : "Mark as Reviewed"}
                            >
                              {enq.reviewed ? 'Undo' : 'Reviewed'}
                            </button>
                            <button
                              onClick={() => askConfirm(
                                language === 'GJ' ? 'આ પૂછપરછ ડિલીટ કરવી છે?' : 'Delete this enquiry?',
                                language === 'GJ' ? `"${enq.name}" ની પૂછપરછ ડિલીટ કરવા માંગો છો?` : `Permanently delete enquiry from "${enq.name}"?`,
                                () => handleDeleteEnquiry(enq._id, enq.name)
                              )}
                              className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/40 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                              title={language === 'GJ' ? 'પૂછપરછ ડિલીટ કરો' : 'Delete Enquiry'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        )}

        {/* Reviews Moderation Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Pending Reviews Card */}
            <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="text-left flex items-center space-x-2">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white">Pending Moderation Queue</h2>
                    <p className="text-[10px] font-semibold text-slate-400">Reviews submitted by visitors that require approval.</p>
                  </div>
                </div>
                <span className="bg-amber-500/10 text-amber-600 border border-amber-500/20 px-2.5 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap">
                  {reviewsPending.length} Pending
                </span>
              </div>

              {loading ? (
                <SkeletonRows rows={4} />
              ) : reviewsPending.length === 0 ? (
                <EmptyState icon={Star} title="No pending reviews." subtitle="New visitor testimonials awaiting approval will appear here." />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {reviewsPending.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between text-left space-y-4 shadow-sm">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{rev.name}</span>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-slate-300 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{rev.message}"</p>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => askConfirm(
                            language === 'GJ' ? 'આ રિવ્યૂ રદ કરી ડિલીટ કરવો છે?' : 'Reject and delete review?',
                            language === 'GJ' ? 'આ રિવ્યૂ કાયમી ધોરણે ડિલીટ થઈ જશે.' : 'This review will be permanently deleted.',
                            () => handleDeleteReview(rev._id)
                          )}
                          className="px-3 py-1.5 text-[10px] font-black text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors cursor-pointer"
                        >
                          {language === 'GJ' ? 'રદ કરો અને ડિલીટ' : 'Reject & Delete'}
                        </button>
                        <button
                          onClick={() => askConfirm(
                            language === 'GJ' ? 'આ રિવ્યૂ મંજૂર કરવો છે?' : 'Approve this review?',
                            language === 'GJ' ? 'આ રિવ્યૂ વેબસાઇટ પર પ્રકાશિત થશે.' : 'This review will be published on the website.',
                            () => handleApproveReview(rev._id),
                            false
                          )}
                          className="px-3 py-1.5 text-[10px] font-black text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        >
                          {language === 'GJ' ? 'મંજૂર કરો' : 'Approve Live'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Approved Reviews Card */}
            <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="text-left flex items-center space-x-2">
                  <Check className="w-5 h-5 text-emerald-500" />
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white">Live Testimonials</h2>
                    <p className="text-[10px] font-semibold text-slate-400">Approved testimonials currently visible on the homepage.</p>
                  </div>
                </div>
                <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
                  {reviewsApproved.length} Live
                </span>
              </div>

              {reviewsApproved.length === 0 ? (
                <EmptyState icon={Check} title="No approved testimonials yet." subtitle="Approved reviews will be visible on the homepage." />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {reviewsApproved.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between text-left space-y-4 shadow-sm">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{rev.name}</span>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-slate-300 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{rev.message}"</p>
                      </div>
                      <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-850">
                        <button
                          onClick={() => askConfirm(
                            language === 'GJ' ? 'આ રિવ્યૂ ડિલીટ કરવો છે?' : 'Remove this review?',
                            language === 'GJ' ? 'આ રિવ્યૂ કાયમી ધોરણે હટાવી દેવામાં આવશે.' : 'This testimonial will be permanently removed.',
                            () => handleDeleteReview(rev._id)
                          )}
                          className="px-3 py-1.5 text-[10px] font-black text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors cursor-pointer"
                        >
                          {language === 'GJ' ? 'રિવ્યૂ હટાવો' : 'Remove Testimonial'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Fees Tab */}
        {activeTab === 'fees' && (
          <div className="space-y-6">


            {/* Fees Table Card */}
            <div className="glass-card rounded-2xl border border-slate-205 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 border-b border-slate-200 dark:border-slate-800 pb-4 text-left">
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white">Annual Tuition Fees Status</h2>
                    <p className="text-[10px] font-semibold text-slate-400">Overview of student fee liabilities, payments, and balances.</p>
                  </div>
                </div>

                {/* Fees Search & Multi-Filter Bar */}
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                  {/* Student Name Search Input */}
                  <div className="relative flex-1 sm:flex-none sm:w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder={language === 'GJ' ? 'નામ શોધો...' : 'Search student...'}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                    />
                  </div>

                  {/* Branch Filter */}
                  <select
                    value={feeBranchFilter}
                    onChange={(e) => setFeeBranchFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
                  >
                    <option value="">{language === 'GJ' ? 'બધી શાખાઓ' : 'All Branches'}</option>
                    {branchOptions.map((br, idx) => (
                      <option key={idx} value={br}>{br}</option>
                    ))}
                  </select>

                  {/* Standard Filter */}
                  <select
                    value={feeStandardFilter}
                    onChange={(e) => setFeeStandardFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
                  >
                    <option value="">{language === 'GJ' ? 'બધા ધોરણ' : 'All Standards'}</option>
                    {["9", "10", "11", "12"].map((std, idx) => (
                      <option key={idx} value={std}>Std. {std}</option>
                    ))}
                  </select>

                  {/* Payment Status Filter */}
                  <select
                    value={feeStatusFilter}
                    onChange={(e) => setFeeStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none cursor-pointer text-[#8B5CF6]"
                  >
                    <option value="">{language === 'GJ' ? 'બધી સ્થિતિ' : 'All Status'}</option>
                    <option value="pending">{language === 'GJ' ? 'માત્ર બાકી ફી (Pending)' : 'Unpaid Only'}</option>
                    <option value="paid">{language === 'GJ' ? 'બધી ભરાયેલી (Paid)' : 'Fully Paid Only'}</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <SkeletonRows rows={4} />
              ) : filteredFees.length === 0 ? (
                <EmptyState
                  icon={DollarSign}
                  title="No matching student fee records found."
                  subtitle={
                    searchQuery || feeBranchFilter || feeStandardFilter || feeStatusFilter
                      ? 'Try adjusting your student name search query or filter options.'
                      : 'Student fee details will appear here once configured.'
                  }
                />
              ) : (
                <>
                  {/* Mobile Expandable Card List (Fees) */}
                  <div className="md:hidden space-y-2.5">
                    {filteredFees.map((record) => {
                      const isOpen = expandedCardId === `fee-${record.studentId}`;
                      return (
                        <div key={record.studentId} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedCardId(isOpen ? null : `fee-${record.studentId}`)}
                            className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{record.name}</p>
                              <p className="text-[11px] font-semibold text-slate-500 truncate">{record.branch || '-'} • Std. {record.standard}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="text-right">
                                <span className="text-xs font-black text-slate-800 dark:text-slate-200 block">₹{record.monthlyFee.toLocaleString()}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase whitespace-nowrap ${
                                  record.status === 'all_paid' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                                }`}>
                                  {record.status === 'all_paid' ? 'PAID' : `₹${record.totalPending.toLocaleString()} DUE`}
                                </span>
                              </div>
                              <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                            </div>
                          </button>
                          {isOpen && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
                              <div className="flex justify-between gap-2">
                                <span className="text-slate-400 font-semibold">Pending Months</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200">{record.pendingMonths.length}</span>
                              </div>
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => handleViewDetails(record.studentId)}
                                  className="px-3.5 py-1.5 rounded-xl text-xs font-black text-[#8B5CF6] bg-[#8B5CF6]/10 border border-[#8B5CF6]/20"
                                >
                                  View Details
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                  <table className="min-w-max w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'વિદ્યાર્થીનું નામ' : 'Student Name'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'શાખા' : 'Branch'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ધોરણ' : 'Standard'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'માસિક ફી' : 'Monthly Fee'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'સ્થિતિ' : 'Status'}</th>
                        <th className="py-2 px-2 sm:px-4 text-right">{language === 'GJ' ? 'ક્રિયા' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                      {filteredFees.map((record) => (
                        <tr key={record.studentId} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 text-left whitespace-nowrap">
                            {record.name}
                          </td>
                          <td className="py-2 px-2 sm:px-4 font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {record.branch || <span className="text-slate-400">-</span>}
                          </td>
                          <td className="py-2 px-2 sm:px-4 font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            Std. {record.standard}
                          </td>
                          <td className="py-2 px-2 sm:px-4 font-black text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            ₹{record.monthlyFee.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                            {record.status === 'all_paid' ? (
                              <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-450 font-black whitespace-nowrap">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1"></span>
                                All Paid
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-red-500 dark:text-orange-400 font-black whitespace-nowrap">
                                {record.pendingMonths.length} months pending (₹{record.totalPending.toLocaleString()})
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2 sm:px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleViewDetails(record.studentId)}
                              className="px-3 py-1.5 rounded-xl text-xs font-black text-[#8B5CF6] bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 hover:bg-[#8B5CF6]/20 transition-all cursor-pointer shadow-sm whitespace-nowrap"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </>
              )}
            </div>

            {/* UPI Settings Card (Email OTP 2-Step Verification) */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm text-left max-w-xl">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center">
                  <ShieldAlert className="w-4 h-4 text-[#8B5CF6] mr-2" />
                  UPI Payment Settings
                </h3>
                <span className="text-[9px] font-black uppercase text-[#8B5CF6] bg-[#8B5CF6]/10 px-2 py-0.5 rounded-full border border-[#8B5CF6]/20">
                  Email OTP Secured
                </span>
              </div>
              <p className="text-[10px] font-semibold text-slate-400 mb-5 leading-relaxed">
                Configure the receiving UPI ID and Payee Name for student fee payments. Updating this sends a 6-digit verification code to your registered admin email.
              </p>

              {upiStep === 'form' ? (
                <form onSubmit={handleRequestUpiOtp} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        UPI ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                        placeholder="e.g. chiragvinayak92281@okicici"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Payee Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={upiPayeeName}
                        onChange={(e) => setUpiPayeeName(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                        placeholder="e.g. Vinayak Tuition Classes"
                      />
                    </div>
                  </div>

                  {settingsMessage && (
                    <div className={`p-3 rounded-xl text-xs font-bold flex items-center space-x-2 ${
                      settingsMessage.type === 'success'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {settingsMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                      )}
                      <span>{settingsMessage.text}</span>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingSettings || !upiId || !upiPayeeName}
                      className="px-5 py-2.5 rounded-xl text-xs font-black bg-[#8B5CF6] text-white hover:bg-[#8B5CF6]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md shadow-[#8B5CF6]/20 flex items-center space-x-2"
                    >
                      {savingSettings ? (
                        <>
                          <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                          <span>Requesting Code...</span>
                        </>
                      ) : (
                        <span>Save & Request Verification Code</span>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyUpiOtp} className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1 text-xs">
                    <span className="text-[10px] font-black uppercase text-[#8B5CF6] block">Pending Change</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">New UPI ID: <span className="font-mono text-[#8B5CF6]">{upiId}</span></p>
                    <p className="font-medium text-slate-500 dark:text-slate-400">Payee Name: {upiPayeeName}</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span>Enter Verification Code <span className="text-red-500">*</span></span>
                      <span className="text-[9px] text-[#8B5CF6] font-bold">Check your admin email</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-3 text-base font-black text-center tracking-[0.5em] bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-[#8B5CF6] focus:outline-none font-mono"
                      placeholder="123456"
                    />
                  </div>

                  {settingsMessage && (
                    <div className={`p-3 rounded-xl text-xs font-bold flex items-center space-x-2 ${
                      settingsMessage.type === 'success'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {settingsMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                      )}
                      <span>{settingsMessage.text}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleCancelUpiOtp}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      Cancel / Back
                    </button>

                    <button
                      type="submit"
                      disabled={savingSettings || otpCode.length !== 6}
                      className="px-5 py-2.5 rounded-xl text-xs font-black bg-[#8B5CF6] text-white hover:bg-[#8B5CF6]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md shadow-[#8B5CF6]/20 flex items-center space-x-2"
                    >
                      {savingSettings ? (
                        <>
                          <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                          <span>Verifying Code...</span>
                        </>
                      ) : (
                        <span>Confirm Change</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="glass-card rounded-2xl border border-slate-205 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
            {/* Filter controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 text-left border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-[#8B5CF6]" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Attendance Records Overview
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Standard</span>
                  <select
                    value={filterStandard}
                    onChange={(e) => setFilterStandard(e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                  >
                    <option value="9">Std. 9</option>
                    <option value="10">Std. 10</option>
                    <option value="11">Std. 11</option>
                    <option value="12">Std. 12</option>
                  </select>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Branch</span>
                  <select
                    value={filterBranch}
                    onChange={(e) => setFilterBranch(e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                  >
                    {branchOptions.map((br, idx) => (
                      <option key={idx} value={br}>{br}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Subject</span>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                  >
                    {availableSubjects.map((sub, idx) => (
                      <option key={idx} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Date</span>
                  <div className="flex items-center space-x-1">
                    <input
                      type="date"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                    />
                    <button
                      onClick={() => {
                        const d = new Date(filterDate || new Date());
                        d.setDate(d.getDate() - 1);
                        setFilterDate(d.toISOString().split('T')[0]);
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                      title="Previous Day"
                    >
                      ←
                    </button>
                    <button
                      onClick={() => {
                        const d = new Date(filterDate || new Date());
                        d.setDate(d.getDate() + 1);
                        setFilterDate(d.toISOString().split('T')[0]);
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                      title="Next Day"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Attendance logs table */}
            {attendanceRecords.length === 0 ? (
              <div className="text-center min-h-[120px] py-6 flex items-center justify-center text-slate-400 font-semibold text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4">
                No attendance recorded for {new Date(filterDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} (Std. {filterStandard}, {filterBranch}, {filterSubject}).
              </div>
            ) : (
              <div>
                {/* Mobile Expandable Card List (Attendance) */}
                <div className="md:hidden space-y-2.5">
                  {attendanceRecords.map((rec) => {
                    const isOpen = expandedCardId === `att-${rec._id}`;
                    return (
                      <div key={rec._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedCardId(isOpen ? null : `att-${rec._id}`)}
                          className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{rec.studentId?.name || 'Unknown Student'}</p>
                            <p className="text-[11px] font-semibold text-slate-500 truncate">{language === 'GJ' ? 'ધોરણ' : 'Std.'} {rec.studentId?.standard || (language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added')} • {new Date(rec.date).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase whitespace-nowrap ${
                              rec.status === 'present' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                            }`}>{rec.status}</span>
                            <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                          </div>
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-left">
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">Subject</span>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{rec.subject}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="text-slate-400 font-semibold">Branch</span>
                              <span className="font-bold text-slate-700 dark:text-slate-200">{rec.branch}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                <table className="min-w-max w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'વિદ્યાર્થીનું નામ' : 'Student Name'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'ધોરણ' : 'Standard'}</th>
                      <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'તારીખ' : 'Marked Date'}</th>
                      <th className="py-2 px-2 sm:px-4 text-center">{language === 'GJ' ? 'સ્થિતિ' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                    {attendanceRecords.map((rec) => (
                      <tr key={rec._id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 text-left whitespace-nowrap">
                          {rec.studentId?.name || 'Unknown Student'}
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-semibold text-slate-555 whitespace-nowrap">
                          {language === 'GJ' ? 'ધોરણ' : 'Std.'} {rec.studentId?.standard || (language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added')}
                        </td>
                        <td className="py-2 px-2 sm:px-4 font-semibold text-slate-500 whitespace-nowrap">
                          {new Date(rec.date).toLocaleDateString()}
                        </td>
                        <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                          <div className="flex justify-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider whitespace-nowrap ${
                              rec.status === 'present'
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : 'bg-red-500/10 text-red-500'
                            }`}>
                              {rec.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          </div>
        )}

        {/* Marks Tab */}
        {activeTab === 'marks' && (() => {
          // Group marksRecords by student for Overview View 1
          const marksStudentMap: Record<string, {
            studentId: string;
            studentName: string;
            standard: string;
            records: TestMarkRecord[];
          }> = {};

          marksRecords.forEach((rec) => {
            const sId = (rec.studentId as any)?._id || rec._id;
            if (!marksStudentMap[sId]) {
              marksStudentMap[sId] = {
                studentId: sId,
                studentName: (rec.studentId as any)?.name || 'Unknown Student',
                standard: (rec.studentId as any)?.standard || 'N/A',
                records: [],
              };
            }
            marksStudentMap[sId].records.push(rec);
          });

          const studentMarksOverview = Object.values(marksStudentMap).map((item) => {
            const sortedRecords = [...item.records].sort((a, b) => new Date((b as any).createdAt || 0).getTime() - new Date((a as any).createdAt || 0).getTime());
            const totalObtained = item.records.reduce((sum, r) => sum + (r.marksObtained || 0), 0);
            const totalMax = item.records.reduce((sum, r) => sum + (r.totalMarks || 1), 0);
            const avgPct = Math.round((totalObtained / totalMax) * 100);
            const latest = sortedRecords[0];

            return {
              ...item,
              testsTaken: item.records.length,
              avgPct,
              latestTest: latest ? `${latest.testName} — ${latest.marksObtained}/${latest.totalMarks}` : 'N/A',
              sortedRecords,
            };
          });

          return (
            <div className="glass-card rounded-2xl border border-slate-205 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
              {/* Filter controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 text-left border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5 text-blue-500" />
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      Test score reports overview
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400">
                      Click any student row to view full test history and percentage score trend chart.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Standard</span>
                    <select
                      value={filterStandard}
                      onChange={(e) => setFilterStandard(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                    >
                      <option value="9">Std. 9</option>
                      <option value="10">Std. 10</option>
                      <option value="11">Std. 11</option>
                      <option value="12">Std. 12</option>
                    </select>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Branch</span>
                    <select
                      value={filterBranch}
                      onChange={(e) => setFilterBranch(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                    >
                      {branchOptions.map((br, idx) => (
                        <option key={idx} value={br}>{br}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Subject</span>
                    <select
                      value={filterSubject}
                      onChange={(e) => setFilterSubject(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                    >
                      {availableSubjects.map((sub, idx) => (
                        <option key={idx} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* View 1: Overview Table */}
              {logsLoading ? (
                <SkeletonRows rows={4} />
              ) : studentMarksOverview.length === 0 ? (
                <div className="text-center min-h-[120px] py-6 flex items-center justify-center text-slate-400 font-semibold text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4">
                  No test scores recorded for Std. {filterStandard}, {filterBranch}, {filterSubject}.
                </div>
              ) : (
                <>
                  {/* Mobile Expandable Card List (Marks Overview) */}
                  <div className="md:hidden space-y-2.5">
                    {studentMarksOverview.map((item) => {
                      const isOpen = expandedCardId === `mrk-${item.studentId}`;
                      return (
                        <div key={item.studentId} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedCardId(isOpen ? null : `mrk-${item.studentId}`)}
                            className="w-full p-3.5 flex items-center justify-between gap-2 text-left"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.studentName}</p>
                              <p className="text-[11px] font-semibold text-slate-500 truncate">Std. {item.standard} • {item.testsTaken} {item.testsTaken === 1 ? 'test' : 'tests'}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap ${
                                item.avgPct >= 75
                                  ? 'bg-emerald-500/10 text-emerald-500'
                                  : item.avgPct >= 50
                                  ? 'bg-amber-500/10 text-amber-500'
                                  : 'bg-red-500/10 text-red-500'
                              }`}>{item.avgPct}%</span>
                              <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                            </div>
                          </button>
                          {isOpen && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
                              <div className="flex justify-between gap-2">
                                <span className="text-slate-400 font-semibold">Latest Test</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200">{item.latestTest}</span>
                              </div>
                              <div className="flex justify-end pt-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedStudentForMarks(item)}
                                  className="px-3 py-1.5 rounded-lg bg-[#8B5CF6]/10 text-[#8B5CF6] text-xs font-bold"
                                >
                                  View History
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                  <table className="min-w-max w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400">
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'વિદ્યાર્થીનું નામ' : 'Student Name'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'કુલ ટેસ્ટ' : 'Tests Taken'}</th>
                        <th className="py-2 px-2 sm:px-4">{language === 'GJ' ? 'સરેરાશ ગુણ' : 'Average Score'}</th>
                        <th className="py-2 px-2 sm:px-4 text-right">{language === 'GJ' ? 'છેલ્લો ટેસ્ટ' : 'Latest Test'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                      {studentMarksOverview.map((item) => (
                        <tr
                          key={item.studentId}
                          onClick={() => setSelectedStudentForMarks(item)}
                          className="text-xs hover:bg-slate-100/60 dark:hover:bg-slate-900/40 transition-colors cursor-pointer"
                        >
                          <td className="py-2 px-2 sm:px-4 font-bold text-slate-800 dark:text-slate-200 text-left whitespace-nowrap">
                            <div>
                              <span>{item.studentName}</span>
                              <span className="block text-[10px] font-semibold text-slate-400">Std. {item.standard}</span>
                            </div>
                          </td>
                          <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {item.testsTaken} {item.testsTaken === 1 ? 'test' : 'tests'}
                            </span>
                          </td>
                          <td className="py-2 px-2 sm:px-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap ${
                              item.avgPct >= 75
                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                : item.avgPct >= 50
                                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                : 'bg-red-500/10 text-red-500 border border-red-500/20'
                            }`}>
                              {item.avgPct}%
                            </span>
                          </td>
                          <td className="py-2 px-2 sm:px-4 text-right font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {item.latestTest}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </>
              )}

              {/* View 2: Student Detail Modal */}
              <AnimatePresence>
                {selectedStudentForMarks && (() => {
                  const studentRecords = selectedStudentForMarks.sortedRecords || [];
                  const allPcts = studentRecords.map((r: any) => Math.round((r.marksObtained / r.totalMarks) * 100));
                  const avgScorePct = allPcts.length ? Math.round(allPcts.reduce((a: number, b: number) => a + b, 0) / allPcts.length) : 0;
                  const highestScorePct = allPcts.length ? Math.max(...allPcts) : 0;
                  const lowestScorePct = allPcts.length ? Math.min(...allPcts) : 0;
                  const recentRecords = [...studentRecords].reverse().slice(-8);

                  return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl overflow-y-auto max-h-[92vh] flex flex-col text-left space-y-5"
                      >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-slate-800">
                          <div>
                            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                              {selectedStudentForMarks.studentName}
                            </h2>
                            <p className="text-xs font-semibold text-slate-400 mt-0.5">
                              Std. {selectedStudentForMarks.standard} • {filterBranch} • {filterSubject}
                            </p>
                          </div>
                          <button
                            onClick={() => setSelectedStudentForMarks(null)}
                            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Quick Summary Stats Row (New) */}
                        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                          {/* Average Score Card */}
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left">
                            <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Average Score</span>
                            <div className="flex items-baseline space-x-1 mt-1">
                              <span className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">{avgScorePct}%</span>
                            </div>
                          </div>

                          {/* Highest Score Card */}
                          <div className="p-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 text-left">
                            <span className="text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider block">Highest Score</span>
                            <div className="flex items-baseline space-x-1 mt-1">
                              <span className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">{highestScorePct}%</span>
                            </div>
                          </div>

                          {/* Lowest Score Card */}
                          <div className="p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-left">
                            <span className="text-[9px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider block">Lowest Score</span>
                            <div className="flex items-baseline space-x-1 mt-1">
                              <span className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400">{lowestScorePct}%</span>
                            </div>
                          </div>
                        </div>

                        {/* Score Percentage Trend Chart Section (Recent 6-8 Tests) */}
                        {recentRecords.length > 0 && (
                          <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                Score Trend (Last {recentRecords.length} Tests)
                              </span>
                              <span className="text-[9px] font-bold text-slate-400">
                                Total {studentRecords.length} tests recorded
                              </span>
                            </div>
                            <div className="w-full overflow-x-auto pb-1">
                              <div className="min-w-[400px] h-[165px] flex items-end justify-between gap-4 pt-3 px-2">
                                {recentRecords.map((tRec: any, idx: number) => {
                                  const pct = Math.round((tRec.marksObtained / tRec.totalMarks) * 100);
                                  return (
                                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group relative h-full justify-end min-w-[45px]">
                                      <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 shrink-0">{pct}%</span>
                                      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-t-lg overflow-hidden flex flex-col justify-end h-[90px] shrink-0">
                                        <div
                                          className={`w-full rounded-t-lg transition-all duration-500 ${
                                            pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                          }`}
                                          style={{ height: `${pct}%` }}
                                        />
                                      </div>
                                      <span
                                        className="text-[9px] font-bold text-slate-500 dark:text-slate-400 text-center leading-tight line-clamp-2 h-[24px] shrink-0"
                                        title={toTitleCase(tRec.testName)}
                                      >
                                        {toTitleCase(tRec.testName)}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Section Divider */}
                        <div className="border-b border-slate-200 dark:border-slate-800" />

                        {/* Complete Test History Table Section */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                            Complete Test History ({studentRecords.length})
                          </h4>
                          <div className="md:hidden space-y-2">
                            {studentRecords.map((rec: any) => {
                              const pct = Math.round((rec.marksObtained / rec.totalMarks) * 100);
                              return (
                                <div key={rec._id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-xs">
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-900 dark:text-white truncate">{toTitleCase(rec.testName)}</p>
                                    <p className="text-[11px] text-slate-400">{rec.createdAt ? new Date(rec.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : (language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added')}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="font-black text-blue-600 dark:text-blue-400 block font-mono">{rec.marksObtained}/{rec.totalMarks}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black inline-block ${
                                      pct >= 75 ? 'bg-emerald-500/10 text-emerald-600' : pct >= 50 ? 'bg-amber-500/10 text-amber-600' : 'bg-red-500/10 text-red-600'
                                    }`}>{pct}%</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="hidden md:block border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto w-full [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
                            <table className="min-w-max w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400 bg-slate-100/70 dark:bg-slate-900/60">
                                  <th className="py-2 px-2 sm:px-3.5">Test Title</th>
                                  <th className="py-2 px-2 sm:px-3.5 text-right">Score</th>
                                  <th className="py-2 px-2 sm:px-3.5 text-right">Percentage</th>
                                  <th className="py-2 px-2 sm:px-3.5 text-right whitespace-nowrap">Date</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
                                {studentRecords.map((rec: any, idx: number) => {
                                  const pct = Math.round((rec.marksObtained / rec.totalMarks) * 100);
                                  return (
                                    <tr
                                      key={rec._id}
                                      className={`text-xs transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/40 ${
                                        idx % 2 === 0 ? 'bg-transparent' : 'bg-slate-50/50 dark:bg-slate-900/30'
                                      }`}
                                    >
                                      {/* Test Title (Left-Aligned, Title Case) */}
                                      <td className="py-3 px-3.5 font-bold text-slate-800 dark:text-slate-200" title={rec.testName}>
                                        {toTitleCase(rec.testName)}
                                      </td>

                                      {/* Score (Right-Aligned) */}
                                      <td className="py-3 px-3.5 text-right font-black text-blue-600 dark:text-blue-400 whitespace-nowrap font-mono">
                                        {rec.marksObtained} / {rec.totalMarks}
                                      </td>

                                      {/* Percentage (Right-Aligned) */}
                                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black inline-block ${
                                          pct >= 75
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                            : pct >= 50
                                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                            : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                        }`}>
                                          {pct}%
                                        </span>
                                      </td>

                                      {/* Date (Right-Aligned) */}
                                      <td className="py-3 px-3.5 text-right font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                        {rec.createdAt ? new Date(rec.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : (language === 'GJ' ? 'ઉમેરેલ નથી' : 'Not added')}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })()}
              </AnimatePresence>
            </div>
          );
        })()}

        {/* Gallery Tab Panel */}
        {activeTab === 'gallery' && (
          <div className="space-y-4 text-left">
            {/* Floating + Button for Upload Photo */}
            <button
              type="button"
              onClick={() => setShowUploadGalleryModal(true)}
              aria-label={isGj ? 'ફોટો અપલોડ કરો' : 'Upload Photo'}
              className="fixed bottom-20 right-4 lg:bottom-6 z-40 w-12 h-12 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white shadow-lg shadow-[#8B5CF6]/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-6 h-6" />
            </button>

            {/* Bottom-sheet / Modal: Upload Form */}
            {showUploadGalleryModal && (
              <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowUploadGalleryModal(false)}>
                <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl glass p-5 shadow-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center">
                      <ImageIcon className="w-4 h-4 text-[#8B5CF6] mr-2" />
                      {isGj ? 'ફોટો અપલોડ કરો' : 'Upload Photo'}
                    </h3>
                    <button type="button" onClick={() => setShowUploadGalleryModal(false)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

              {galleryMsg && (
                <div className={`p-3 mb-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
                  galleryMsg.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{galleryMsg.text}</span>
                  </div>
                  <button onClick={() => setGalleryMsg(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form onSubmit={handleUploadGalleryImage} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                {/* File Picker */}
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Select Photo <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="admin-gallery-file-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGalleryFile(e.target.files?.[0] || null)}
                    required
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#8B5CF6]/10 file:text-[#8B5CF6] hover:file:bg-[#8B5CF6]/20 cursor-pointer"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={galleryCategory}
                    onChange={(e) => setGalleryCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
                  >
                    <option value="classroom">Classroom</option>
                    <option value="events">Events</option>
                    <option value="achievements">Achievements</option>
                    <option value="facility">Facility</option>
                  </select>
                </div>

                {/* Caption Text Input */}
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Caption (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Short description, event name, etc."
                    value={galleryCaption}
                    onChange={(e) => setGalleryCaption(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>

                {/* Submit Upload Button */}
                <div className="md:col-span-3 flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={uploadingGallery || !galleryFile}
                    className="px-6 py-2.5 rounded-xl text-xs font-black bg-[#8B5CF6] text-white hover:bg-[#8B5CF6]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-[#8B5CF6]/20 flex items-center space-x-2 cursor-pointer"
                  >
                    {uploadingGallery ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></div>
                        <span>{isGj ? 'અપલોડ થાય છે...' : 'Uploading...'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>{isGj ? 'ફોટો અપલોડ કરો' : 'Upload Photo'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
                </div>
              </div>
            )}

            {/* Management Grid Card */}
            <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
              <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4 flex items-center justify-between">
                <span>Uploaded Gallery Photos ({galleryImages.length})</span>
                <span className="text-[10px] font-semibold text-slate-400">Publicly visible on /gallery</span>
              </h4>

              {galleryImages.length === 0 ? (
                <EmptyState
                  icon={ImageIcon}
                  title="No photos uploaded yet."
                  subtitle="Use the upload form above to add photos to the gallery."
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {galleryImages.map((img) => (
                    <div
                      key={img._id}
                      className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      {/* Image Preview Container */}
                      <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                        <img
                          src={img.imageUrl}
                          alt={img.caption || img.category}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Category Badge */}
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-black/60 text-white backdrop-blur-md border border-white/20">
                          {img.category}
                        </span>
                      </div>

                      {/* Info & Action Controls */}
                      <div className="p-3.5 space-y-2 flex-grow flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-2">
                            {img.caption || <span className="italic text-slate-400 font-medium">No caption provided</span>}
                          </p>
                          <span className="text-[10px] font-semibold text-slate-400 block mt-1">
                            {img.createdAt ? new Date(img.createdAt).toLocaleDateString() : 'Just now'}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                          <button
                            onClick={() => askConfirm(
                              language === 'GJ' ? 'આ ફોટો ગેલેરીમાંથી ડિલીટ કરવો છે?' : 'Delete this photo?',
                              language === 'GJ' ? 'આ ફોટો કાયમી ધોરણે ડિલીટ થઈ જશે.' : 'This photo will be permanently deleted from the gallery.',
                              () => handleDeleteGalleryImage(img._id)
                            )}
                            disabled={deletingGalleryId === img._id}
                            className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-950/40 hover:bg-red-500/10 text-red-500 text-[11px] font-bold transition-colors flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                          >
                            {deletingGalleryId === img._id ? (
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-500"></div>
                            ) : (
                              <>
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{language === 'GJ' ? 'ડિલીટ' : 'Delete'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}


        {/* Payment Claims Tab */}
        {activeTab === 'claims' && (
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-left text-slate-900 dark:text-white flex items-center">
                <FileText className="w-5 h-5 text-[#8B5CF6] mr-2" />
                Student Payment Claims
              </h3>
              <button
                onClick={fetchPaymentClaims}
                disabled={claimsLoading}
                className="px-3 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${claimsLoading ? 'animate-spin text-[#8B5CF6]' : ''}`} />
                <span>{language === 'GJ' ? 'રિફ્રેશ' : 'Refresh'}</span>
              </button>
            </div>

            {claimsLoading ? (
              <SkeletonRows rows={4} />
            ) : paymentClaims.length === 0 ? (
              <EmptyState icon={FileText} title="No payment claims yet." subtitle="Student UPI payment claims will appear here for approval." />
            ) : (
              <div className="space-y-4">
                {/* Pending Claims */}
                {paymentClaims.filter((c: any) => c.status === 'pending').length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider mb-3 flex items-center">
                      <AlertCircle className="w-3.5 h-3.5 mr-1.5" />
                      Pending Approval ({paymentClaims.filter((c: any) => c.status === 'pending').length})
                    </h4>
                    <div className="space-y-3">
                      {paymentClaims.filter((c: any) => c.status === 'pending').map((claim: any) => (
                        <div key={claim._id} className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                            <div className="space-y-1 text-left flex-grow">
                              <p className="text-sm font-black text-slate-900 dark:text-white">
                                {claim.studentId?.name || 'Unknown Student'}
                              </p>
                              <p className="text-xs font-semibold text-slate-500">
                                Std. {claim.studentId?.standard} | {claim.studentId?.branch}
                              </p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400 mt-2">
                                <span>Month: <strong className="text-slate-800 dark:text-slate-200">{formatMonthLabel(claim.monthYear)}</strong></span>
                                <span>Amount: <strong className="text-emerald-600">₹{claim.amount?.toLocaleString()}</strong></span>
                                <span>UTR: <strong className="font-mono text-slate-700 dark:text-slate-300">{claim.transactionId}</strong></span>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1">
                                Submitted: {new Date(claim.claimedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                              </p>
                              {claim.screenshotUrl && (
                                <a
                                  href={claim.screenshotUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-[11px] font-bold text-[#8B5CF6] hover:underline mt-1"
                                >
                                  View Screenshot →
                                </a>
                              )}
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <button
                                onClick={() => askConfirm(
                                  language === 'GJ' ? 'ચુકવણી દાવો મંજૂર કરવો છે?' : 'Confirm this payment claim?',
                                  language === 'GJ' ? `${claim.studentName || 'વિદ્યાર્થી'} ની ચુકવણી મંજૂર કરી ફી ચૂકવેલ તરીકે નોંધવી છે?` : `Confirm payment for ${claim.studentName || 'student'} and mark fee as paid?`,
                                  () => handleClaimAction(claim._id, 'confirm'),
                                  false
                                )}
                                className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-500 text-white hover:bg-emerald-600 transition-all shadow-sm cursor-pointer flex items-center space-x-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{language === 'GJ' ? 'મંજૂર કરો' : 'Confirm'}</span>
                              </button>
                              <button
                                onClick={() => askConfirm(
                                  language === 'GJ' ? 'ચુકવણી દાવો નકારવો છે?' : 'Reject this payment claim?',
                                  language === 'GJ' ? 'આ ચુકવણી દાવો નકારવામાં આવશે.' : 'This payment claim will be rejected.',
                                  () => handleClaimAction(claim._id, 'reject'),
                                  true
                                )}
                                className="px-4 py-2 rounded-xl text-xs font-black bg-red-500 text-white hover:bg-red-600 transition-all shadow-sm cursor-pointer flex items-center space-x-1.5"
                              >
                                <X className="w-4 h-4" />
                                <span>{language === 'GJ' ? 'નકારો' : 'Reject'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resolved Claims */}
                {paymentClaims.filter((c: any) => c.status !== 'pending').length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
                      Recently Resolved ({paymentClaims.filter((c: any) => c.status !== 'pending').length})
                    </h4>
                    <div className="space-y-2">
                      {paymentClaims.filter((c: any) => c.status !== 'pending').slice(0, 10).map((claim: any) => (
                        <div key={claim._id} className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                          claim.status === 'confirmed'
                            ? 'border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-950/10 text-emerald-700 dark:text-emerald-400'
                            : 'border-red-200 dark:border-red-900/30 bg-red-50/30 dark:bg-red-950/10 text-red-600 dark:text-red-400'
                        }`}>
                          <span>
                            <strong>{claim.studentId?.name}</strong> — {formatMonthLabel(claim.monthYear)} — ₹{claim.amount?.toLocaleString()} — UTR: {claim.transactionId}
                          </span>
                          <span className={`ml-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            claim.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'
                          }`}>
                            {claim.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}


      {/* Student Fees Detail Modal */}
      <AnimatePresence>
        {selectedStudentId && studentDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden text-left"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/20">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {studentDetails.student.name} — Fee Details
                  </h3>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">
                    Std. {studentDetails.student.standard} | {studentDetails.student.branch}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedStudentId(null);
                    setStudentDetails(null);
                    setPayingMonth(null);
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-grow space-y-6">
                {/* Actions & Reminder bar */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-450">
                    Monthly Ledger
                  </span>
                  
                  {studentDetails.breakdown.some((b: any) => !b.paid) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSendReminder(studentDetails.student, studentDetails.breakdown)}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-500 text-white hover:bg-emerald-600 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Send WhatsApp</span>
                      </button>
                      <button
                        onClick={() => handleSendPushReminder(studentDetails.student, studentDetails.breakdown)}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-blue-500 text-white hover:bg-blue-600 transition-all cursor-pointer shadow-md shadow-blue-500/10"
                      >
                        <Bell className="w-4 h-4" />
                        <span>Send Push</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Monthly list */}
                <div className="space-y-4">
                  {studentDetails.breakdown.map((item: any) => (
                    <div 
                      key={item.monthYear} 
                      className="p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/40 bg-slate-50/40 dark:bg-slate-900/10 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200">
                            {formatMonthLabel(item.monthYear)}
                          </span>
                          <span className="block text-[10px] font-bold text-slate-405 mt-0.5">
                            Standard rate: ₹{item.amount.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            item.paid
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-red-500/10 text-red-500 border border-red-500/20'
                          }`}>
                            {item.paid ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Paid</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Pending</span>
                              </>
                            )}
                          </span>

                          {item.paid ? (
                            <button
                              onClick={() => askConfirm(
                                language === 'GJ' ? 'ફી ચુકવણી નોંધ ડિલીટ કરવી છે?' : 'Delete payment record?',
                                language === 'GJ' ? `${formatMonthLabel(item.monthYear)} ની ચુકવણી નોંધ ડિલીટ કરવી છે?` : `Delete payment record for ${formatMonthLabel(item.monthYear)}?`,
                                () => handleRemovePayment(item.monthYear)
                              )}
                              className="p-1 rounded-lg border border-red-200 dark:border-red-950/40 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                              title={language === 'GJ' ? 'ચુકવણી નોંધ ડિલીટ કરો' : 'Delete payment record'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            payingMonth !== item.monthYear && (
                              <button
                                onClick={() => {
                                  setPayingMonth(item.monthYear);
                                  setPayAmount(item.amount);
                                  setPayMode('cash');
                                  setPayNote('');
                                }}
                                className="px-3 py-1.5 rounded-xl text-[10px] font-black text-[#8B5CF6] bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 hover:bg-[#8B5CF6]/20 transition-all cursor-pointer"
                              >
                                Mark as Paid
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {/* Inline form for marking payment */}
                      {payingMonth === item.monthYear && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                        >
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400">Amount</label>
                            <input
                              type="number"
                              value={payAmount}
                              onChange={(e) => setPayAmount(Number(e.target.value))}
                              className="w-full px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400">Payment Mode</label>
                            <select
                              value={payMode}
                              onChange={(e) => setPayMode(e.target.value as 'cash' | 'upi')}
                              className="w-full px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                            >
                              <option value="cash">Cash</option>
                              <option value="upi">UPI / Online</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-slate-400">Note (Optional)</label>
                            <input
                              type="text"
                              value={payNote}
                              placeholder="Receipt ref, etc."
                              onChange={(e) => setPayNote(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-[#8B5CF6] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-3 flex justify-end space-x-2 mt-2">
                            <button
                              onClick={() => setPayingMonth(null)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-550"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSavePayment(item.monthYear)}
                              className="px-4 py-1.5 rounded-lg text-xs font-black bg-[#8B5CF6] text-white hover:bg-[#8B5CF6]/90 transition-all cursor-pointer"
                            >
                              Record Payment
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* Display payment details if paid */}
                      {item.paid && (
                        <div className="pt-2 border-t border-slate-200/40 dark:border-slate-800/40 text-[10px] font-semibold text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                          <span>Mode: <strong className="text-slate-700 dark:text-slate-300 uppercase">{item.mode}</strong></span>
                          <span>Date: <strong>{new Date(item.paidAt).toLocaleDateString()}</strong></span>
                          {item.note && <span className="truncate">Note: <strong>{item.note}</strong></span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Non-blocking Toast */}
      <Toast message={toastState?.message || null} type={toastState?.type} />

      {/* Navigation Sidebar Drawer */}
      <AnimatePresence>
        {isNavDrawerOpen && (
          <div className="fixed inset-0 z-[9999] flex justify-end">
            {/* Semi-transparent Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNavDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Drawer Container (Right-sided) */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="relative z-10 w-full max-w-xs sm:max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full shadow-2xl flex flex-col justify-between text-left overflow-hidden"
            >
              {/* Top Drawer Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-[#8B5CF6] text-white shadow-md shadow-[#8B5CF6]/20">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                      Vinayak Admin
                    </h3>
                    <p className="text-[10px] font-extrabold uppercase text-[#8B5CF6] tracking-wider mt-0.5">
                      Workspace Navigation
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsNavDrawerOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Links List */}
              <div className="p-4 space-y-2 flex-grow overflow-y-auto">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider px-3 block mb-2">
                  {language === 'GJ' ? 'વિભાગ પસંદ કરો' : 'Select Workspace Section'}
                </span>

                {(Object.keys(SECTION_INFO) as Array<keyof typeof SECTION_INFO>).map((key) => {
                  const info = SECTION_INFO[key];
                  const IconComponent = info.icon;
                  const isActive = activeTab === key;

                  const unreviewedEnquiriesCount = enquiries.filter((e: any) => !e.reviewed).length;
                  const pendingReviewsCount = reviewsPending.length;
                  const pendingClaimsCount = paymentClaims.filter((c: any) => c.status === 'pending').length;
                  const showEnquiriesBadge = key === 'enquiries' && unreviewedEnquiriesCount > 0;
                  const showReviewsBadge = key === 'reviews' && pendingReviewsCount > 0;
                  const showClaimsBadge = key === 'claims' && pendingClaimsCount > 0;

                  return (
                    <button
                      key={key}
                      onClick={() => {
                        handleTabChange(key);
                        setIsNavDrawerOpen(false);
                      }}
                      className={`w-full p-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer group border ${
                        isActive
                          ? 'bg-gradient-to-r from-[#8B5CF6] to-purple-600 text-white border-[#8B5CF6] shadow-lg shadow-[#8B5CF6]/20'
                          : 'bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-xl transition-colors ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-white dark:bg-slate-900 text-[#8B5CF6] border border-slate-200/60 dark:border-slate-800'
                        }`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="font-extrabold text-sm leading-tight">
                            {language === 'GJ' ? info.labelGJ : info.labelEN}
                          </span>
                          <span className={`text-[10px] font-medium line-clamp-1 ${isActive ? 'text-white/80' : 'text-slate-400'}`}>
                            {info.desc}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        {showEnquiriesBadge && (
                          <span className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-black leading-none shadow-sm">
                            {unreviewedEnquiriesCount}
                          </span>
                        )}
                        {showReviewsBadge && (
                          <span className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-black leading-none shadow-sm">
                            {pendingReviewsCount}
                          </span>
                        )}
                        {showClaimsBadge && (
                          <span className="w-5 h-5 bg-amber-500 text-white rounded-full flex items-center justify-center text-[10px] font-black leading-none shadow-sm">
                            {pendingClaimsCount}
                          </span>
                        )}
                        <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Drawer Footer Info & Logout Option */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-3">
                <PushNotificationRow isGj={language === 'GJ'} variant="drawer" />
                <button
                  onClick={() => {
                    setIsNavDrawerOpen(false);
                    logout();
                    window.location.href = '/login-select';
                  }}
                  className="w-full p-3 rounded-2xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 transition-all flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-xl bg-red-500 text-white shadow-sm">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="font-extrabold text-sm leading-tight text-red-600 dark:text-red-400">
                        {language === 'GJ' ? 'લૉગ આઉટ' : 'Log Out'}
                      </span>
                      <span className="text-[10px] font-medium text-red-500/80 dark:text-red-400/80">
                        {language === 'GJ' ? 'એડમિન પોર્ટલ માંથી બહાર નીકળો' : 'Exit Admin Session'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-red-400 transition-transform group-hover:translate-x-1" />
                </button>

                <p className="text-[10px] font-bold text-slate-400 text-center">
                  Logged in as <span className="text-[#8B5CF6] font-extrabold">{user?.name || 'Admin'}</span>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Fixed Mobile Bottom Navigation (5 Tabs) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 glass glass-liquid border-t border-white/40 dark:border-white/10">
        <div className="max-w-md mx-auto flex items-center justify-around py-1.5 px-1">
          {NAV.map((item) => {
            const IconComp = item.Icon;
            const isActive = activeNavId === item.id;
            const targetTab = item.id === 'home' ? null : item.id === 'more' ? 'more' : item.sections[0];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(targetTab)}
                className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
                  isActive ? 'text-[#8B5CF6] font-extrabold' : 'text-slate-400 dark:text-slate-500 font-semibold'
                }`}
              >
                <div className={`relative px-3 py-1 rounded-full transition-colors ${isActive ? 'bg-[#8B5CF6]/15 shadow-[inset_0_1px_0_rgba(255,255,255,.6)]' : ''}`}>
                  <IconComp className="w-4 h-4" />
                  {item.id === 'more' && unreviewedEnquiriesCount > 0 && (
                    <span className="absolute -top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 bg-red-500 text-white rounded-full text-[9px] font-black flex items-center justify-center leading-none">
                      {unreviewedEnquiriesCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5 leading-none">{isGj ? item.gj : item.en}</span>
                {isActive && <span className="w-1 h-1 rounded-full bg-[#8B5CF6] mt-0.5" />}
              </button>
            );
          })}
        </div>
      </nav>

      {deleteErrorToast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-2.5 rounded-xl bg-red-500 text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {deleteErrorToast}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        danger={confirmState?.danger ?? true}
        confirmText={language === 'GJ' ? 'હા, કરો' : 'Yes, confirm'}
        cancelText={language === 'GJ' ? 'રદ કરો' : 'Cancel'}
        onConfirm={() => { confirmState?.onConfirm(); setConfirmState(null); }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  </div>
);
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-3 sm:px-6 py-8 max-w-6xl">
        <SkeletonRows rows={4} />
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
