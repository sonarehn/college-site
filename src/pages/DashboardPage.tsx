import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FilePlus2,
  GraduationCap,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { ADMISSION_PROGRAMS, CAMPUS_EVENTS, NOTICES } from '../data/collegeData';
import {
  createCampusEvent,
  createCollegeNotice,
  deleteApplication,
  deleteCampusEvent,
  deleteCollegeNotice,
  replyToInquiry,
  seedSampleCollegeRecords,
  subscribeApplications,
  subscribeInquiries,
  subscribeStudentRecords,
  submitStudentInquiry,
  updateApplicationStatus,
  upsertEventRsvp,
  upsertStudentRecord,
} from '../services/collegeFirestore';
import type {
  AdmissionApplication,
  ApplicationStatus,
  CampusEventItem,
  FeeStatus,
  InquiryDepartment,
  InquiryStatus,
  LibraryStatus,
  NoticeItem,
  StudentInquiry,
  StudentRecord,
} from '../types/college';

interface DashboardPageProps {
  liveNotices: NoticeItem[];
  liveEvents: CampusEventItem[];
  onOpenApply: (programTitle?: string) => void;
  onOpenNotice: (notice: NoticeItem) => void;
}

type AdminTab = 'overview' | 'admissions' | 'notices' | 'events' | 'inquiries' | 'students';
type StudentTab = 'overview' | 'applications' | 'inquiries' | 'profile';

const STATUS_BADGE_STYLES: Record<ApplicationStatus, string> = {
  Pending: 'bg-light-secondary-container/40 text-light-on-secondary-container border-light-secondary/30',
  Verified: 'bg-light-surface-container text-light-tertiary border-light-tertiary/30',
  Shortlisted: 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary/40',
  Admitted: 'bg-light-tertiary/15 text-light-tertiary border-light-tertiary/40',
  Rejected: 'bg-light-error-container text-light-on-error-container border-light-error/30',
};

const INQUIRY_STATUS_STYLES: Record<InquiryStatus, string> = {
  Open: 'bg-light-secondary-container/40 text-light-on-secondary-container border-light-secondary/30',
  'In Review': 'bg-light-surface-container text-light-primary border-light-primary/30',
  Resolved: 'bg-light-tertiary/15 text-light-tertiary border-light-tertiary/40',
};

export function DashboardPage({
  liveNotices,
  liveEvents,
  onOpenApply,
  onOpenNotice,
}: DashboardPageProps) {
  const { user, profile, isAdmin, authReady, authBusy, authError, signIn, signOut, updateOwnProfile } =
    useFirebase();

  const [viewMode, setViewMode] = useState<'admin' | 'student'>('student');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [studentTab, setStudentTab] = useState<StudentTab>('overview');

  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [inquiries, setInquiries] = useState<StudentInquiry[]>([]);
  const [studentRecords, setStudentRecords] = useState<StudentRecord[]>([]);

  const [appFilterStatus, setAppFilterStatus] = useState<'All' | ApplicationStatus>('All');
  const [appSearch, setAppSearch] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Admin application review drafts
  const [reviewRemarks, setReviewRemarks] = useState<Record<string, string>>({});
  const [reviewStatus, setReviewStatus] = useState<Record<string, ApplicationStatus>>({});

  // Admin publish notice form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeItem['category']>('Admissions');
  const [noticeRefCode, setNoticeRefCode] = useState('REF: ADM/2026/24');
  const [noticeDateBadge, setNoticeDateBadge] = useState('22 JUN');
  const [noticeFullDate, setNoticeFullDate] = useState('22 June 2026');
  const [noticeIssuedBy, setNoticeIssuedBy] = useState('Admissions Committee · Office of the Principal');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [noticeActionsText, setNoticeActionsText] = useState(
    'Carry original documents for Hall 104 verification.\nComplete portal fee confirmation before deadline.'
  );

  // Admin create event form
  const [eventTitle, setEventTitle] = useState('');
  const [eventDateBadge, setEventDateBadge] = useState('28 AUG');
  const [eventDateTime, setEventDateTime] = useState('28 AUG 2026 · 10:30 AM');
  const [eventVenue, setEventVenue] = useState('Main Auditorium · K.Z.S. Science College');
  const [eventDetails, setEventDetails] = useState('');
  const [eventCapacity, setEventCapacity] = useState('250');

  // Admin inquiry reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyStatuses, setReplyStatuses] = useState<Record<string, InquiryStatus>>({});

  // Admin student record upsert form
  const [recPrn, setRecPrn] = useState('RTMNU-2026-1042');
  const [recEmail, setRecEmail] = useState('');
  const [recName, setRecName] = useState('');
  const [recProgram, setRecProgram] = useState(ADMISSION_PROGRAMS[0].title);
  const [recSemester, setRecSemester] = useState('Semester III');
  const [recAttendance, setRecAttendance] = useState('88.5');
  const [recCreditsEarned, setRecCreditsEarned] = useState('44');
  const [recCreditsTotal, setRecCreditsTotal] = useState('44');
  const [recFeeStatus, setRecFeeStatus] = useState<FeeStatus>('Paid');
  const [recReceipt, setRecReceipt] = useState('KZSS-REC-2026-418');
  const [recLibrary, setRecLibrary] = useState<LibraryStatus>('Active');

  // Student inquiry form
  const [inqDept, setInqDept] = useState<InquiryDepartment>('Admissions');
  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');

  // Student profile form
  const [profName, setProfName] = useState('');
  const [profPrn, setProfPrn] = useState('');
  const [profProgram, setProfProgram] = useState(ADMISSION_PROGRAMS[0].title);

  // Event RSVP state for student view
  const [rsvpState, setRsvpState] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isAdmin) {
      setViewMode('admin');
    } else {
      setViewMode('student');
    }
  }, [isAdmin]);

  useEffect(() => {
    if (profile) {
      setProfName(profile.displayName);
      setProfPrn(profile.prn ?? '');
      setProfProgram(profile.program ?? ADMISSION_PROGRAMS[0].title);
    }
  }, [profile]);

  useEffect(() => {
    if (!authReady || !user) {
      setApplications([]);
      setInquiries([]);
      setStudentRecords([]);
      return;
    }

    const adminQuery = isAdmin && viewMode === 'admin';
    const unsubApps = subscribeApplications(user.uid, adminQuery, setApplications);
    const unsubInq = subscribeInquiries(user.uid, adminQuery, setInquiries);
    const unsubRecs = subscribeStudentRecords(
      user.uid,
      user.email ?? '',
      adminQuery,
      setStudentRecords
    );

    return () => {
      unsubApps();
      unsubInq();
      unsubRecs();
    };
  }, [authReady, user, isAdmin, viewMode]);

  const showSuccess = (msg: string) => {
    setErrorBanner(null);
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  const showError = (err: unknown) => {
    setFeedbackBanner(null);
    setErrorBanner(err instanceof Error ? err.message : 'Unable to complete action.');
  };

  const mergedNotices = useMemo(() => {
    const liveIds = new Set(liveNotices.map((n) => n.refCode));
    const staticFallback = NOTICES.filter((n) => !liveIds.has(n.refCode));
    return [...liveNotices, ...staticFallback];
  }, [liveNotices]);

  const mergedEvents = useMemo(() => {
    return [...liveEvents, ...CAMPUS_EVENTS];
  }, [liveEvents]);

  const filteredApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      const statusMatch = appFilterStatus === 'All' || a.status === appFilterStatus;
      const queryMatch =
        !q ||
        a.applicantName.toLowerCase().includes(q) ||
        a.refNumber.toLowerCase().includes(q) ||
        a.program.toLowerCase().includes(q);
      return statusMatch && queryMatch;
    });
  }, [applications, appFilterStatus, appSearch]);

  const programBreakdown = useMemo(() => {
    return ADMISSION_PROGRAMS.map((prog) => {
      const matching = applications.filter((a) => a.program === prog.title);
      const avgPct =
        matching.length > 0
          ? (matching.reduce((acc, cur) => acc + cur.hscPercentage, 0) / matching.length).toFixed(1)
          : '—';
      const admitted = matching.filter((a) => a.status === 'Admitted').length;
      return {
        ...prog,
        applicantsCount: matching.length,
        admittedCount: admitted,
        avgPct,
      };
    });
  }, [applications]);

  const handleSeedDemo = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      const count = await seedSampleCollegeRecords(
        user.uid,
        user.email ?? '',
        profile?.displayName ?? user.displayName ?? 'IQAC Admin'
      );
      if (count > 0) {
        showSuccess(`Seeded ${count} sample college records into Firestore.`);
      } else {
        showSuccess('Sample college records are already present in Firestore.');
      }
    } catch (err) {
      showError(err);
    } finally {
      setSeeding(false);
    }
  };

  const handleReviewSave = async (app: AdmissionApplication) => {
    const nextStatus = reviewStatus[app.id] ?? app.status;
    const nextRemarks = reviewRemarks[app.id] ?? app.remarks;
    try {
      await updateApplicationStatus(app.id, nextStatus, nextRemarks);
      showSuccess(`Updated ${app.refNumber} status to ${nextStatus}.`);
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteApp = async (app: AdmissionApplication) => {
    try {
      await deleteApplication(app.id);
      showSuccess(`Removed application ${app.refNumber}.`);
    } catch (err) {
      showError(err);
    }
  };

  const handlePublishNotice = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const actionItems = noticeActionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      await createCollegeNotice(user.uid, {
        dateBadge: noticeDateBadge,
        fullDate: noticeFullDate,
        category: noticeCategory,
        refCode: noticeRefCode,
        fileSize: '240 KB PDF',
        title: noticeTitle,
        issuedBy: noticeIssuedBy,
        summary: noticeSummary,
        actionItems,
      });
      setNoticeTitle('');
      setNoticeSummary('');
      showSuccess('Official circular published live to the Noticeboard.');
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createCampusEvent(user.uid, {
        dateBadge: eventDateBadge,
        dateTime: eventDateTime,
        title: eventTitle,
        venue: eventVenue,
        details: eventDetails,
        capacity: Number(eventCapacity) || 200,
      });
      setEventTitle('');
      setEventDetails('');
      showSuccess('Campus event added to the live institutional calendar.');
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveReply = async (inq: StudentInquiry) => {
    const nextStatus = replyStatuses[inq.id] ?? (inq.status === 'Open' ? 'Resolved' : inq.status);
    const nextReply = replyDrafts[inq.id] ?? inq.adminReply;
    try {
      await replyToInquiry(inq.id, nextStatus, nextReply);
      showSuccess(`Updated inquiry "${inq.subject}" (${nextStatus}).`);
    } catch (err) {
      showError(err);
    }
  };

  const handleUpsertStudentRecord = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await upsertStudentRecord(user.uid, {
        prn: recPrn,
        ownerUid: user.uid,
        ownerEmail: recEmail || user.email || 'student@kzsscollege.edu.in',
        studentName: recName || 'Enrolled Student',
        program: recProgram,
        semester: recSemester,
        attendancePercent: Number(recAttendance),
        nepCreditsEarned: Number(recCreditsEarned),
        nepCreditsTotal: Number(recCreditsTotal),
        feeStatus: recFeeStatus,
        receiptNumber: recReceipt,
        libraryStatus: recLibrary,
      });
      showSuccess(`Saved academic record for PRN ${recPrn.toUpperCase()}.`);
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateStudentInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await submitStudentInquiry(user.uid, {
        senderName: profile?.displayName ?? user.displayName ?? 'Student',
        senderEmail: user.email ?? '',
        department: inqDept,
        subject: inqSubject,
        message: inqMessage,
      });
      setInqSubject('');
      setInqMessage('');
      showSuccess('Your helpdesk ticket has been submitted to the college office.');
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await updateOwnProfile({
        displayName: profName,
        prn: profPrn,
        program: profProgram,
      });
      showSuccess('Profile preferences saved.');
    } catch (err) {
      showError(err);
    }
  };

  const handleToggleEventRsvp = async (evt: CampusEventItem) => {
    if (!user) return;
    const nextRegistered = !rsvpState[evt.id];
    setRsvpState((prev) => ({ ...prev, [evt.id]: nextRegistered }));
    if (evt.isLive) {
      try {
        await upsertEventRsvp(
          evt.id,
          user.uid,
          profile?.displayName ?? user.displayName ?? 'Student',
          user.email ?? '',
          nextRegistered ? 'Registered' : 'Cancelled'
        );
        showSuccess(
          nextRegistered
            ? `RSVP confirmed for "${evt.title}".`
            : `RSVP cancelled for "${evt.title}".`
        );
      } catch (err) {
        showError(err);
      }
    } else {
      showSuccess(
        nextRegistered
          ? `Reminder saved for "${evt.title}".`
          : `Removed reminder for "${evt.title}".`
      );
    }
  };

  if (!authReady) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="font-label text-sm text-light-on-surface-variant">
          Loading institutional portal session...
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold uppercase tracking-wider">
                Unified Campus Portal
              </span>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[44px] md:leading-[50px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Student Self-Service &amp; Administration Dashboard
              </h1>
              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant max-w-prose">
                Sign in with your verified Google account to track 2026–27 admission applications, raise helpdesk inquiries, RSVP for campus events, check attendance and NEP credits, or manage official college data.
              </p>

              {authError && (
                <div className="p-3.5 rounded border border-light-error bg-light-error-container text-light-on-error-container text-sm font-body">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signIn()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors text-sm font-label font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {authBusy ? 'Signing In...' : 'Sign In with Google'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenApply()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary transition-colors text-sm font-label font-semibold cursor-pointer"
                >
                  Open Admissions Form
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-light-primary">
                  <GraduationCap className="w-5 h-5" />
                  <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                    For Students &amp; Applicants
                  </h2>
                </div>
                <ul className="flex flex-col gap-1.5 text-sm font-body text-light-on-surface-variant">
                  <li>· Track Merit Round I application verification status live</li>
                  <li>· View attendance %, NEP credits, and tuition fee receipts</li>
                  <li>· Submit counseling or scholarship helpdesk tickets</li>
                  <li>· Register RSVPs for orientations, NSS camps &amp; symposiums</li>
                </ul>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-light-tertiary">
                  <ShieldCheck className="w-5 h-5" />
                  <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                    For IQAC Staff &amp; Administration
                  </h2>
                </div>
                <ul className="flex flex-col gap-1.5 text-sm font-body text-light-on-surface-variant">
                  <li>· Review, verify, shortlist, and admit 2026 applicants</li>
                  <li>· Publish &amp; manage live Noticeboard circulars and Events</li>
                  <li>· Respond to student inquiries &amp; update PRN academic records</li>
                </ul>
              </article>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-light-surface-container-low min-h-[75vh]">
      {/* Dashboard Top Header */}
      <div className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold uppercase tracking-wider">
                  {isAdmin && viewMode === 'admin' ? 'Admin & IQAC Console' : 'Student & Applicant Portal'}
                </span>
                <span className="font-label text-xs text-light-on-surface-variant">
                  {user.email}
                </span>
              </div>
              <h1 className="font-headline text-2xl md:text-3xl font-bold text-light-on-surface">
                Welcome, {profile?.displayName ?? user.displayName ?? 'Scholar'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isAdmin && (
                <>
                  <div
                    role="group"
                    aria-label="Dashboard perspective"
                    className="inline-flex items-center p-1 rounded-md bg-light-surface-container border border-light-outline-variant"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('admin')}
                      className={`px-3 py-1.5 rounded text-xs font-label font-semibold cursor-pointer ${
                        viewMode === 'admin'
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Admin Console
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('student')}
                      className={`px-3 py-1.5 rounded text-xs font-label font-semibold cursor-pointer ${
                        viewMode === 'student'
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Student View
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedDemo()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold text-light-on-surface hover:border-light-primary disabled:opacity-50 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-light-primary" />
                    {seeding ? 'Seeding...' : 'Load Sample Records'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => onOpenApply()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-xs font-label font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Apply 2026
              </button>

              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold text-light-on-surface-variant hover:text-light-error hover:border-light-error cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {feedbackBanner && (
            <div className="mt-4 p-3 rounded border border-light-tertiary/40 bg-light-tertiary/10 text-light-tertiary text-sm font-body flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedbackBanner}</span>
            </div>
          )}
          {errorBanner && (
            <div className="mt-4 p-3 rounded border border-light-error bg-light-error-container text-light-on-error-container text-sm font-body">
              {errorBanner}
            </div>
          )}
        </div>
      </div>

      {/* Main Dashboard Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {isAdmin && viewMode === 'admin' ? (
          <div className="flex flex-col gap-6">
            {/* Admin Tab Bar */}
            <div
              role="tablist"
              aria-label="Admin management sections"
              className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start"
            >
              {(
                [
                  { id: 'overview', label: 'Overview & Intake', icon: BookOpen },
                  { id: 'admissions', label: `Admissions (${applications.length})`, icon: ClipboardCheck },
                  { id: 'notices', label: `Notices (${mergedNotices.length})`, icon: Bell },
                  { id: 'events', label: `Events (${mergedEvents.length})`, icon: Calendar },
                  { id: 'inquiries', label: `Helpdesk (${inquiries.length})`, icon: MessageSquare },
                  { id: 'students', label: `Student Records (${studentRecords.length})`, icon: Users },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = adminTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAdminTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs sm:text-sm font-label font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {adminTab === 'overview' && (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
                    <p className="font-label text-xs uppercase text-light-on-surface-variant">
                      Total Applications
                    </p>
                    <p className="font-headline text-3xl font-bold text-light-primary mt-1">
                      {applications.length}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      {applications.filter((a) => a.status === 'Pending').length} awaiting verification
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
                    <p className="font-label text-xs uppercase text-light-on-surface-variant">
                      Shortlisted / Admitted
                    </p>
                    <p className="font-headline text-3xl font-bold text-light-tertiary mt-1">
                      {
                        applications.filter(
                          (a) => a.status === 'Shortlisted' || a.status === 'Admitted'
                        ).length
                      }
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      Merit Round I 2026–27
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
                    <p className="font-label text-xs uppercase text-light-on-surface-variant">
                      Open Helpdesk Tickets
                    </p>
                    <p className="font-headline text-3xl font-bold text-light-secondary mt-1">
                      {inquiries.filter((i) => i.status !== 'Resolved').length}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      {inquiries.length} total student queries
                    </p>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5">
                    <p className="font-label text-xs uppercase text-light-on-surface-variant">
                      Live Circulars &amp; Events
                    </p>
                    <p className="font-headline text-3xl font-bold text-light-on-surface mt-1">
                      {mergedNotices.length + mergedEvents.length}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      {liveNotices.length} custom published notices
                    </p>
                  </div>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                        2026–27 Program Intake &amp; Merit Summary
                      </h2>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        Live application volume and average qualifying percentage across NEP 2020 programs
                      </p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-xs uppercase text-light-on-surface-variant">
                          <th className="py-3 px-4">Program</th>
                          <th className="py-3 px-4">Sanctioned Seats</th>
                          <th className="py-3 px-4">2025 Cut-off</th>
                          <th className="py-3 px-4">Applications</th>
                          <th className="py-3 px-4">Admitted</th>
                          <th className="py-3 px-4">Avg HSC %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/60 tabular-nums">
                        {programBreakdown.map((row) => (
                          <tr key={row.id} className="hover:bg-light-surface-container-low/50">
                            <td className="py-3 px-4 font-headline font-semibold text-light-on-surface">
                              {row.title}
                            </td>
                            <td className="py-3 px-4 text-light-on-surface-variant">{row.seats}</td>
                            <td className="py-3 px-4 text-light-on-surface-variant">{row.cutoff2025}</td>
                            <td className="py-3 px-4 font-semibold text-light-primary">
                              {row.applicantsCount}
                            </td>
                            <td className="py-3 px-4 font-semibold text-light-tertiary">
                              {row.admittedCount}
                            </td>
                            <td className="py-3 px-4 text-light-on-surface">{row.avgPct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'admissions' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="Search applicant name, ref no, or program..."
                      className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm focus:outline-none focus:border-light-primary"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['All', 'Pending', 'Verified', 'Shortlisted', 'Admitted', 'Rejected'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setAppFilterStatus(st)}
                          className={`px-3 py-1.5 rounded text-xs font-label font-semibold cursor-pointer ${
                            appFilterStatus === st
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredApplications.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center">
                    <p className="font-headline text-base font-semibold text-light-on-surface">
                      No matching admission applications found
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant mt-1">
                      Submit a new application via Apply 2026 or click Load Sample Records above.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredApplications.map((app) => {
                      const draftStatus = reviewStatus[app.id] ?? app.status;
                      const draftRemark = reviewRemarks[app.id] ?? app.remarks;
                      return (
                        <article
                          key={app.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs font-label">
                                <span className="font-mono font-semibold text-light-primary">
                                  {app.refNumber}
                                </span>
                                <span className="text-light-outline">·</span>
                                <span className="tabular-nums font-semibold text-light-on-surface">
                                  {app.hscPercentage}% HSC ({app.category})
                                </span>
                              </div>
                              <h3 className="font-headline text-lg font-semibold text-light-on-surface mt-0.5">
                                {app.applicantName}
                              </h3>
                              <p className="font-body text-sm text-light-on-surface-variant">
                                {app.program} · {app.email} · {app.phone}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-sm border font-label text-xs font-semibold ${
                                STATUS_BADGE_STYLES[app.status]
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-light-outline-variant/60 items-center">
                            <select
                              aria-label={`Status for ${app.applicantName}`}
                              value={draftStatus}
                              onChange={(e) =>
                                setReviewStatus((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value as ApplicationStatus,
                                }))
                              }
                              className="md:col-span-3 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-label"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Verified">Verified</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Rejected">Rejected</option>
                            </select>

                            <input
                              type="text"
                              value={draftRemark}
                              onChange={(e) =>
                                setReviewRemarks((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value,
                                }))
                              }
                              placeholder="Counseling desk remarks (e.g., Report Hall 104 with TC)"
                              className="md:col-span-6 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                            />

                            <div className="md:col-span-3 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => void handleReviewSave(app)}
                                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-xs font-label font-semibold cursor-pointer"
                              >
                                Save Decision
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${app.refNumber}`}
                                onClick={() => void handleDeleteApp(app)}
                                className="p-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {adminTab === 'notices' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handlePublishNotice}
                  className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center gap-2">
                    <FilePlus2 className="w-5 h-5 text-light-primary" />
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Publish New Circular
                    </h2>
                  </div>

                  <input
                    type="text"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="Circular Title (e.g., Second Merit List Schedule)"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={noticeCategory}
                      onChange={(e) =>
                        setNoticeCategory(e.target.value as NoticeItem['category'])
                      }
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    >
                      <option value="Admissions">Admissions</option>
                      <option value="Examinations">Examinations</option>
                      <option value="Scholarships">Scholarships</option>
                      <option value="Placements">Placements</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={noticeRefCode}
                      onChange={(e) => setNoticeRefCode(e.target.value)}
                      placeholder="REF: ADM/2026/24"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={noticeDateBadge}
                      onChange={(e) => setNoticeDateBadge(e.target.value)}
                      placeholder="22 JUN"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={noticeFullDate}
                      onChange={(e) => setNoticeFullDate(e.target.value)}
                      placeholder="22 June 2026"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    value={noticeIssuedBy}
                    onChange={(e) => setNoticeIssuedBy(e.target.value)}
                    placeholder="Issued By"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />

                  <textarea
                    required
                    rows={3}
                    value={noticeSummary}
                    onChange={(e) => setNoticeSummary(e.target.value)}
                    placeholder="Detailed circular instructions for students..."
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />

                  <textarea
                    required
                    rows={3}
                    value={noticeActionsText}
                    onChange={(e) => setNoticeActionsText(e.target.value)}
                    placeholder="One action point per line..."
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
                  >
                    Publish Live Circular
                  </button>
                </form>

                <div className="lg:col-span-7 flex flex-col gap-3">
                  {mergedNotices.map((notice) => (
                    <div
                      key={notice.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-label">
                          <span className="font-semibold uppercase text-light-primary">
                            {notice.category}
                          </span>
                          <span className="text-light-on-surface-variant tabular-nums">
                            {notice.refCode} · {notice.dateBadge}
                          </span>
                          {notice.isLive && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary/15 text-light-tertiary font-semibold">
                              Live DB
                            </span>
                          )}
                        </div>
                        <h3 className="font-headline text-base font-semibold text-light-on-surface mt-0.5">
                          {notice.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenNotice(notice)}
                          className="px-3 py-1.5 rounded border border-light-outline-variant text-xs font-label font-semibold text-light-primary hover:border-light-primary cursor-pointer"
                        >
                          View
                        </button>
                        {notice.isLive && (
                          <button
                            type="button"
                            aria-label={`Delete ${notice.title}`}
                            onClick={() => void deleteCollegeNotice(notice.id)}
                            className="p-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'events' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleCreateEvent}
                  className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-light-primary" />
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Schedule Campus Event
                    </h2>
                  </div>
                  <input
                    type="text"
                    required
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Event Title (e.g., NEP Research Workshop)"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={eventDateBadge}
                      onChange={(e) => setEventDateBadge(e.target.value)}
                      placeholder="28 AUG"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    />
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={eventCapacity}
                      onChange={(e) => setEventCapacity(e.target.value)}
                      placeholder="Seat Capacity"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={eventDateTime}
                    onChange={(e) => setEventDateTime(e.target.value)}
                    placeholder="28 AUG 2026 · 10:30 AM"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                    placeholder="Venue"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={eventDetails}
                    onChange={(e) => setEventDetails(e.target.value)}
                    placeholder="Agenda & eligibility details..."
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
                  >
                    Add to Campus Calendar
                  </button>
                </form>

                <div className="lg:col-span-7 flex flex-col gap-3">
                  {mergedEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-start justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
                            {evt.dateTime}
                          </span>
                          {evt.isLive && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary/15 text-light-tertiary font-label text-xs font-semibold">
                              Live DB
                            </span>
                          )}
                        </div>
                        <h3 className="font-headline text-base font-semibold text-light-on-surface">
                          {evt.title}
                        </h3>
                        <p className="font-body text-sm text-light-on-surface-variant">{evt.venue}</p>
                        <p className="font-body text-xs text-light-on-surface-variant">{evt.details}</p>
                      </div>
                      {evt.isLive && (
                        <button
                          type="button"
                          aria-label={`Delete ${evt.title}`}
                          onClick={() => void deleteCampusEvent(evt.id)}
                          className="p-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'inquiries' && (
              <div className="flex flex-col gap-3">
                {inquiries.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center">
                    <p className="font-headline text-base font-semibold text-light-on-surface">
                      No student helpdesk tickets yet
                    </p>
                  </div>
                ) : (
                  inquiries.map((inq) => {
                    const draftStatus =
                      replyStatuses[inq.id] ?? (inq.status === 'Open' ? 'Resolved' : inq.status);
                    const draftReply = replyDrafts[inq.id] ?? inq.adminReply;
                    return (
                      <article
                        key={inq.id}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="font-label text-xs uppercase text-light-primary font-semibold">
                              {inq.department} Desk · {inq.senderName} ({inq.senderEmail})
                            </span>
                            <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                              {inq.subject}
                            </h3>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-sm border font-label text-xs font-semibold ${
                              INQUIRY_STATUS_STYLES[inq.status]
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="font-body text-sm text-light-on-surface-variant bg-light-surface-container-low p-3 rounded border border-light-outline-variant/60">
                          {inq.message}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                          <select
                            aria-label={`Ticket status for ${inq.subject}`}
                            value={draftStatus}
                            onChange={(e) =>
                              setReplyStatuses((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value as InquiryStatus,
                              }))
                            }
                            className="md:col-span-3 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-label"
                          >
                            <option value="Open">Open</option>
                            <option value="In Review">In Review</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <input
                            type="text"
                            value={draftReply}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                            }
                            placeholder="Write official desk response..."
                            className="md:col-span-7 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSaveReply(inq)}
                            className="md:col-span-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-xs font-label font-semibold cursor-pointer"
                          >
                            Send Reply
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {adminTab === 'students' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleUpsertStudentRecord}
                  className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3.5"
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-light-primary" />
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Upsert Student Academic Record
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={recPrn}
                      onChange={(e) => setRecPrn(e.target.value)}
                      placeholder="RTMNU-2026-1042"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-mono"
                    />
                    <input
                      type="text"
                      required
                      value={recSemester}
                      onChange={(e) => setRecSemester(e.target.value)}
                      placeholder="Semester III"
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={recName}
                    onChange={(e) => setRecName(e.target.value)}
                    placeholder="Student Full Name"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={recEmail}
                    onChange={(e) => setRecEmail(e.target.value)}
                    placeholder="Student Google Email (links portal automatically)"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <select
                    value={recProgram}
                    onChange={(e) => setRecProgram(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  >
                    {ADMISSION_PROGRAMS.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                      Attendance %
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={100}
                        value={recAttendance}
                        onChange={(e) => setRecAttendance(e.target.value)}
                        className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface text-sm tabular-nums text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                      Credits Done
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={recCreditsEarned}
                        onChange={(e) => setRecCreditsEarned(e.target.value)}
                        className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface text-sm tabular-nums text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                      Total Credits
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={recCreditsTotal}
                        onChange={(e) => setRecCreditsTotal(e.target.value)}
                        className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface text-sm tabular-nums text-light-on-surface"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={recFeeStatus}
                      onChange={(e) => setRecFeeStatus(e.target.value as FeeStatus)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    >
                      <option value="Paid">Fee Paid</option>
                      <option value="Pending">Fee Pending</option>
                      <option value="Scholarship Waiver">Scholarship Waiver</option>
                    </select>
                    <select
                      value={recLibrary}
                      onChange={(e) => setRecLibrary(e.target.value as LibraryStatus)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                    >
                      <option value="Active">Library Active</option>
                      <option value="Renewal Due">Renewal Due</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={recReceipt}
                    onChange={(e) => setRecReceipt(e.target.value)}
                    placeholder="Receipt Number (e.g., KZSS-REC-2026-418)"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
                  >
                    Save Academic Record
                  </button>
                </form>

                <div className="lg:col-span-7 flex flex-col gap-3">
                  {studentRecords.length === 0 ? (
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center">
                      <p className="font-headline text-base font-semibold text-light-on-surface">
                        No PRN academic records saved yet
                      </p>
                    </div>
                  ) : (
                    studentRecords.map((rec) => (
                      <div
                        key={rec.prn}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-semibold text-light-primary">
                              {rec.prn} · {rec.ownerEmail}
                            </span>
                            <h3 className="font-headline text-base font-semibold text-light-on-surface">
                              {rec.studentName} — {rec.program} ({rec.semester})
                            </h3>
                          </div>
                          <span className="font-label text-xs font-semibold text-light-tertiary">
                            Fee: {rec.feeStatus} ({rec.receiptNumber || '—'})
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                          <div className="p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <span className="text-light-on-surface-variant block">Attendance</span>
                            <strong className="text-sm text-light-primary">
                              {rec.attendancePercent}%
                            </strong>
                          </div>
                          <div className="p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <span className="text-light-on-surface-variant block">NEP Credits</span>
                            <strong className="text-sm text-light-on-surface">
                              {rec.nepCreditsEarned} / {rec.nepCreditsTotal}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <span className="text-light-on-surface-variant block">Library</span>
                            <strong className="text-sm text-light-tertiary">
                              {rec.libraryStatus}
                            </strong>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Student / Applicant Perspective */
          <div className="flex flex-col gap-6">
            <div
              role="tablist"
              aria-label="Student dashboard sections"
              className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start"
            >
              {(
                [
                  { id: 'overview', label: 'Academic Overview', icon: GraduationCap },
                  { id: 'applications', label: `My Applications (${applications.length})`, icon: ClipboardCheck },
                  { id: 'inquiries', label: `Helpdesk Tickets (${inquiries.length})`, icon: MessageSquare },
                  { id: 'profile', label: 'Profile & PRN', icon: UserCheck },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = studentTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStudentTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs sm:text-sm font-label font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {studentTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 flex flex-col gap-5">
                  {studentRecords.length > 0 ? (
                    studentRecords.map((rec) => (
                      <article
                        key={rec.prn}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                          <div>
                            <span className="font-mono text-xs font-semibold text-light-primary">
                              PRN: {rec.prn}
                            </span>
                            <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                              {rec.program} · {rec.semester}
                            </h2>
                          </div>
                          <span className="font-label text-xs font-semibold text-light-tertiary">
                            Tuition: {rec.feeStatus} ({rec.receiptNumber})
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <p className="font-label text-xs text-light-on-surface-variant">
                              Attendance Rate
                            </p>
                            <p className="font-headline text-2xl font-bold text-light-primary mt-1">
                              {rec.attendancePercent}%
                            </p>
                            <div className="w-full h-1.5 rounded-full bg-light-surface-container mt-2 overflow-hidden">
                              <div
                                className="h-full bg-light-primary"
                                style={{ width: `${Math.min(100, rec.attendancePercent)}%` }}
                              />
                            </div>
                          </div>
                          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <p className="font-label text-xs text-light-on-surface-variant">
                              NEP 2020 Credits
                            </p>
                            <p className="font-headline text-2xl font-bold text-light-on-surface mt-1">
                              {rec.nepCreditsEarned} / {rec.nepCreditsTotal}
                            </p>
                            <p className="font-body text-xs text-light-on-surface-variant mt-1">
                              University verified
                            </p>
                          </div>
                          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant">
                            <p className="font-label text-xs text-light-on-surface-variant">
                              Central Library
                            </p>
                            <p className="font-headline text-2xl font-bold text-light-tertiary mt-1">
                              {rec.libraryStatus}
                            </p>
                            <p className="font-body text-xs text-light-on-surface-variant mt-1">
                              INFLIBNET N-LIST Ready
                            </p>
                          </div>
                        </div>
                      </article>
                    ))
                  ) : (
                    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
                      <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                        Applicant &amp; Student Overview
                      </span>
                      <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                        Your 2026–27 Admissions &amp; Campus Workspace
                      </h2>
                      <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                        Once your PRN is linked by the college office, your live semester attendance, NEP credits, and tuition fee receipts will appear here. Meanwhile, you can submit your 2026 admission application, track merit verification, or message any department desk.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenApply()}
                          className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-label font-semibold cursor-pointer"
                        >
                          Submit 2026 Application
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentTab('inquiries')}
                          className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-semibold text-light-on-surface hover:border-light-primary cursor-pointer"
                        >
                          Ask Admissions Desk
                        </button>
                      </div>
                    </article>
                  )}

                  <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                        Latest Official Circulars
                      </h3>
                      <span className="font-label text-xs text-light-on-surface-variant">
                        {mergedNotices.length} active
                      </span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {mergedNotices.slice(0, 4).map((ntc) => (
                        <button
                          key={ntc.id}
                          type="button"
                          onClick={() => onOpenNotice(ntc)}
                          className="text-left p-3.5 rounded border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div>
                            <span className="font-label text-xs font-semibold text-light-primary uppercase">
                              {ntc.category} · {ntc.dateBadge}
                            </span>
                            <p className="font-headline text-sm font-semibold text-light-on-surface">
                              {ntc.title}
                            </p>
                          </div>
                          <span className="font-label text-xs text-light-primary shrink-0">
                            Read →
                          </span>
                        </button>
                      ))}
                    </div>
                  </article>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-5">
                  <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
                    <span className="font-label text-xs uppercase tracking-wider text-light-secondary">
                      Campus Event RSVPs
                    </span>
                    <ul className="flex flex-col gap-3">
                      {mergedEvents.slice(0, 5).map((evt) => {
                        const saved = Boolean(rsvpState[evt.id]);
                        return (
                          <li
                            key={evt.id}
                            className="pb-3 border-b border-light-outline-variant/60 last:border-b-0 last:pb-0 flex items-start justify-between gap-3"
                          >
                            <div>
                              <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
                                {evt.dateTime}
                              </span>
                              <p className="font-headline text-base font-semibold text-light-on-surface">
                                {evt.title}
                              </p>
                              <p className="font-body text-xs text-light-on-surface-variant">
                                {evt.venue}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleToggleEventRsvp(evt)}
                              className={`px-3 py-1.5 rounded text-xs font-label font-semibold shrink-0 cursor-pointer ${
                                saved
                                  ? 'bg-light-tertiary text-light-on-tertiary'
                                  : 'border border-light-outline-variant text-light-primary hover:border-light-primary'
                              }`}
                            >
                              {saved ? 'Registered ✓' : 'RSVP'}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                </div>
              </div>
            )}

            {studentTab === 'applications' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    My Admission Pre-Registrations
                  </h2>
                  <button
                    type="button"
                    onClick={() => onOpenApply()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-label font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New Application
                  </button>
                </div>

                {applications.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
                    <p className="font-headline text-base font-semibold text-light-on-surface">
                      You have not submitted an online application under this account yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenApply()}
                      className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-label font-semibold cursor-pointer"
                    >
                      Start 2026 Application
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {applications.map((app) => (
                      <article
                        key={app.id}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-semibold text-light-primary">
                              {app.refNumber}
                            </span>
                            <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                              {app.program}
                            </h3>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-sm border font-label text-xs font-semibold ${
                              STATUS_BADGE_STYLES[app.status]
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                          Applicant: {app.applicantName} · {app.hscPercentage}% ({app.category})
                        </p>
                        {app.remarks && (
                          <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-xs font-body text-light-on-surface">
                            <strong className="font-label uppercase text-light-primary block mb-0.5">
                              Admissions Committee Remark
                            </strong>
                            {app.remarks}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {studentTab === 'inquiries' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleCreateStudentInquiry}
                  className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                    Submit Helpdesk or Counseling Ticket
                  </h2>
                  <select
                    value={inqDept}
                    onChange={(e) => setInqDept(e.target.value as InquiryDepartment)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  >
                    <option value="Admissions">Admissions Desk</option>
                    <option value="Scholarships">Scholarships &amp; MahaDBT</option>
                    <option value="Examinations">Examination Cell</option>
                    <option value="Computer Science">Computer Science Dept</option>
                    <option value="General">General Administration</option>
                  </select>
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={140}
                    value={inqSubject}
                    onChange={(e) => setInqSubject(e.target.value)}
                    placeholder="Subject (e.g., EBC Fee Waiver Verification)"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <textarea
                    required
                    minLength={10}
                    maxLength={1000}
                    rows={4}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    placeholder="Describe your question for our faculty or administrative cell..."
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Submit Ticket
                  </button>
                </form>

                <div className="lg:col-span-7 flex flex-col gap-3">
                  {inquiries.length === 0 ? (
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center">
                      <p className="font-headline text-base font-semibold text-light-on-surface">
                        No inquiries submitted yet
                      </p>
                    </div>
                  ) : (
                    inquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-label text-xs uppercase font-semibold text-light-primary">
                              {inq.department} Desk
                            </span>
                            <h3 className="font-headline text-base font-semibold text-light-on-surface">
                              {inq.subject}
                            </h3>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-sm border font-label text-xs font-semibold ${
                              INQUIRY_STATUS_STYLES[inq.status]
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="font-body text-sm text-light-on-surface-variant">{inq.message}</p>
                        {inq.adminReply && (
                          <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-sm font-body text-light-on-surface">
                            <strong className="font-label text-xs uppercase text-light-tertiary block mb-0.5">
                              Official Reply
                            </strong>
                            {inq.adminReply}
                          </div>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}

            {studentTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                  Student &amp; Applicant Profile Settings
                </h2>
                <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                  Full Name
                  <input
                    type="text"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                  University PRN (if already enrolled)
                  <input
                    type="text"
                    value={profPrn}
                    onChange={(e) => setProfPrn(e.target.value)}
                    placeholder="e.g., RTMNU-2026-1042"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm font-mono text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-label text-light-on-surface-variant">
                  Preferred / Enrolled Program
                  <select
                    value={profProgram}
                    onChange={(e) => setProfProgram(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-sm text-light-on-surface"
                  >
                    {ADMISSION_PROGRAMS.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  className="self-start px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
                >
                  Update Profile
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
