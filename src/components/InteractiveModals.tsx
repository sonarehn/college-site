import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  Printer,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import {
  ADMISSION_PROGRAMS,
  HOME_PROGRAMS,
  INSTITUTION_INFO,
  QUALITY_REPORTS,
} from '../data/collegeData';
import {
  lookupStudentRecordByPrn,
  submitAdmissionApplication,
} from '../services/collegeFirestore';
import type {
  AdmissionApplication,
  DepartmentItem,
  NoticeItem,
  StudentRecord,
} from '../types/college';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-light-outline-variant flex items-start justify-between gap-4 bg-light-surface-container-low sticky top-0 z-10">
          <div>
            {subtitle && (
              <p className="font-label text-xs uppercase tracking-wider text-light-primary">
                {subtitle}
              </p>
            )}
            <h2 className="font-headline text-xl font-semibold text-light-on-surface">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

interface ApplyModalProps {
  initialProgram?: string;
  onOpenDashboard: () => void;
  onClose: () => void;
}

export function ApplyModal({ initialProgram, onOpenDashboard, onClose }: ApplyModalProps) {
  const { user, profile, authBusy, signIn } = useFirebase();

  const programOptions = [
    ...ADMISSION_PROGRAMS.map((p) => p.title),
    ...HOME_PROGRAMS.filter((p) => p.level !== 'ug').map((p) => p.title),
  ];

  const [fullName, setFullName] = useState(profile?.displayName ?? user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [hscPercentage, setHscPercentage] = useState('');
  const [program, setProgram] = useState(
    initialProgram && programOptions.includes(initialProgram)
      ? initialProgram
      : programOptions[0]
  );
  const [category, setCategory] = useState<AdmissionApplication['category']>('Open / General');
  const [declared, setDeclared] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || profile?.displayName || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !hscPercentage.trim()) {
      setError('Please complete all required applicant fields.');
      return;
    }
    const pct = Number(hscPercentage);
    if (Number.isNaN(pct) || pct < 35 || pct > 100) {
      setError('Enter a valid Class XII / Qualifying aggregate between 35% and 100%.');
      return;
    }
    if (!/^\+?\d[\d\s-]{8,14}$/.test(phone.trim())) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!declared) {
      setError('Please confirm the student declaration before submitting.');
      return;
    }

    let activeUid = user?.uid;
    if (!activeUid) {
      const signedInUser = await signIn();
      if (!signedInUser) {
        setError('Google sign-in is required to securely save and track your application.');
        return;
      }
      activeUid = signedInUser.uid;
    }

    setError(null);
    setSubmitting(true);
    try {
      const saved = await submitAdmissionApplication(activeUid, {
        applicantName: fullName,
        email,
        phone,
        hscPercentage: pct,
        program,
        category,
      });
      setSubmittedApp(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Admissions 2026–27 · Online Application"
      subtitle="R.T.M. Nagpur University Merit Round I"
      onClose={onClose}
    >
      {submittedApp ? (
        <div className="flex flex-col gap-5">
          <div className="p-5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-light-primary shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <p className="font-label text-xs uppercase tracking-wider text-light-primary">
                Application Saved to Admissions Queue
              </p>
              <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                Reference No:{' '}
                <span className="font-mono tabular-nums">{submittedApp.refNumber}</span>
              </h3>
              <p className="font-body text-sm text-light-on-surface-variant">
                Thank you, {submittedApp.applicantName}. Your application for{' '}
                <strong>{submittedApp.program}</strong> is registered and can be tracked live in your Student Dashboard.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md border border-light-outline-variant text-sm">
            <div>
              <dt className="font-label text-xs uppercase text-light-on-surface-variant">
                Applicant Name
              </dt>
              <dd className="font-body font-medium text-light-on-surface">
                {submittedApp.applicantName}
              </dd>
            </div>
            <div>
              <dt className="font-label text-xs uppercase text-light-on-surface-variant">
                Qualifying Aggregate
              </dt>
              <dd className="font-body font-medium text-light-on-surface tabular-nums">
                {submittedApp.hscPercentage}% · {submittedApp.category}
              </dd>
            </div>
            <div>
              <dt className="font-label text-xs uppercase text-light-on-surface-variant">
                Verification Window
              </dt>
              <dd className="font-body font-medium text-light-on-surface">
                19–24 Jun 2026 · Hall 104
              </dd>
            </div>
            <div>
              <dt className="font-label text-xs uppercase text-light-on-surface-variant">
                Current Status
              </dt>
              <dd className="font-body font-medium text-light-primary">{submittedApp.status}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary text-sm font-label font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDashboard();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-primary text-light-primary hover:bg-light-surface-container-low text-sm font-label font-semibold cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              Track in Dashboard
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!user && (
            <div className="p-3.5 rounded border border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3">
              <p className="font-body text-xs text-light-on-surface-variant">
                Sign in with Google so your application is saved to your Dashboard for merit tracking.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signIn()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-xs font-label font-semibold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In with Google
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded border border-light-error bg-light-error-container text-light-on-error-container text-sm font-body">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Applicant Full Name *
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Aarav Pravin Deshpande"
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm focus:outline-none focus:border-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Mobile Number *
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98230 00000"
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm focus:outline-none focus:border-light-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Email Address *
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm focus:outline-none focus:border-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Class XII / Qualifying % *
              </span>
              <input
                type="number"
                step="0.1"
                min="35"
                max="100"
                value={hscPercentage}
                onChange={(e) => setHscPercentage(e.target.value)}
                placeholder="e.g., 82.4"
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm tabular-nums focus:outline-none focus:border-light-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Program Preference *
              </span>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm focus:outline-none focus:border-light-primary"
              >
                {programOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant">
                Admission Category
              </span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as AdmissionApplication['category'])
                }
                className="px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm focus:outline-none focus:border-light-primary"
              >
                <option value="Open / General">Open / General</option>
                <option value="OBC / SBC">OBC / SBC</option>
                <option value="SC / ST">SC / ST</option>
                <option value="EWS">EWS</option>
              </select>
            </label>
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={declared}
              onChange={(e) => setDeclared(e.target.checked)}
              className="mt-1 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-xs text-light-on-surface-variant leading-relaxed">
              I declare that the academic marks and details furnished above are accurate and subject to original document verification at K.Z.S. Science College counseling.
            </span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm font-label font-semibold hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || authBusy}
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Pre-Registration'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

interface DocumentModalProps {
  notice?: NoticeItem | null;
  isProspectus?: boolean;
  onClose: () => void;
}

export function DocumentModal({ notice, isProspectus, onClose }: DocumentModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    const content = isProspectus
      ? [
          `${INSTITUTION_INFO.society}`,
          `${INSTITUTION_INFO.name} (${INSTITUTION_INFO.subtitle})`,
          `Affiliated to ${INSTITUTION_INFO.affiliation} | ${INSTITUTION_INFO.accreditation}`,
          '',
          'NEP 2020 PROSPECTUS & ADMISSIONS GUIDE 2026-27',
          '==============================================',
          'Merit Schedule:',
          '- Step 1 (10-17 Jun 2026): Online Pre-Registration',
          '- Step 2 (18 Jun 2026): First Merit List Publication at 5:00 PM',
          '- Step 3 (19-24 Jun 2026): Document Verification at Hall 104',
          '- Step 4 (By 30 Jun 2026): Online Fee Payment & Seat Lock',
          '',
          'Programs & Annual Tuition:',
          ...ADMISSION_PROGRAMS.map(
            (p) => `- ${p.title} (${p.seats}) | Fee: ${p.annualFee} | 2025 Cut-off: ${p.cutoff2025}`
          ),
          '',
          `Helpline: ${INSTITUTION_INFO.helpline} | Email: ${INSTITUTION_INFO.email}`,
        ].join('\n')
      : [
          `${INSTITUTION_INFO.name} — OFFICIAL CIRCULAR`,
          `${notice?.refCode} | Date: ${notice?.fullDate} | Category: ${notice?.category}`,
          `Issued By: ${notice?.issuedBy}`,
          '',
          `${notice?.title}`,
          '',
          `${notice?.summary}`,
          '',
          'Instructions:',
          ...(notice?.actionItems.map((item, i) => `${i + 1}. ${item}`) ?? []),
        ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isProspectus
      ? 'KZSS_NEP_Prospectus_2026.txt'
      : `${(notice?.refCode ?? 'Notice').replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloaded(true);
  };

  return (
    <ModalShell
      title={isProspectus ? 'NEP 2020 Prospectus & Admissions Guide 2026' : notice?.title ?? 'Official Circular'}
      subtitle={
        isProspectus
          ? `${INSTITUTION_INFO.name} · ${INSTITUTION_INFO.affiliation}`
          : `${notice?.refCode} · ${notice?.fullDate}`
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {isProspectus ? (
          <>
            <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
              The 2026–27 Academic Prospectus covers NEP 2020 3-year/4-year Honours degree frameworks, annual fee structures, scholarship desks, and R.T.M. Nagpur University merit guidelines across Science, Commerce, and Arts faculties.
            </p>
            <div className="border border-light-outline-variant rounded-md divide-y divide-light-outline-variant/60">
              {ADMISSION_PROGRAMS.map((prog) => (
                <div key={prog.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-headline font-semibold text-light-on-surface">{prog.title}</p>
                    <p className="font-body text-xs text-light-on-surface-variant">{prog.meta}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-label text-xs font-semibold text-light-primary">{prog.annualFee} / yr</p>
                    <p className="font-body text-xs text-light-on-surface-variant">{prog.seats}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 text-xs font-label text-light-on-surface-variant">
              <span className="text-light-primary font-semibold uppercase">{notice?.category}</span>
              <span aria-hidden="true">·</span>
              <span>{notice?.issuedBy}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{notice?.fileSize}</span>
            </div>
            <p className="font-body text-[15px] text-light-on-surface leading-relaxed">
              {notice?.summary}
            </p>
            <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-label text-xs uppercase tracking-wider text-light-primary mb-2">
                Action Points for Students
              </p>
              <ul className="flex flex-col gap-2">
                {notice?.actionItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 font-body text-sm text-light-on-surface-variant">
                    <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
          {downloaded ? (
            <span className="font-label text-xs font-semibold text-light-tertiary flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Document saved to your device
            </span>
          ) : (
            <span className="font-body text-xs text-light-on-surface-variant">
              Verified institutional copy
            </span>
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary text-sm font-label font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Summary
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

interface PortalModalProps {
  initialTab: 'student' | 'faculty';
  onOpenDashboard: () => void;
  onClose: () => void;
}

export function PortalModal({ initialTab, onOpenDashboard, onClose }: PortalModalProps) {
  const { user, isAdmin, authBusy, signIn } = useFirebase();

  const [tab, setTab] = useState<'student' | 'faculty'>(initialTab);
  const [prn, setPrn] = useState('RTMNU-2026-1042');
  const [liveRecord, setLiveRecord] = useState<StudentRecord | null>(null);
  const [sampleLoaded, setSampleLoaded] = useState(false);
  const [lookupBusy, setLookupBusy] = useState(false);

  const handleStudentLookup = async (e: FormEvent) => {
    e.preventDefault();
    if (!prn.trim()) return;
    setLookupBusy(true);
    setLiveRecord(null);
    setSampleLoaded(false);
    try {
      if (user) {
        const found = await lookupStudentRecordByPrn(prn, user.uid);
        if (found) {
          setLiveRecord(found);
          return;
        }
      }
      setSampleLoaded(true);
    } finally {
      setLookupBusy(false);
    }
  };

  const handleSignInAndOpenDashboard = async () => {
    if (!user) {
      const res = await signIn();
      if (!res) return;
    }
    onClose();
    onOpenDashboard();
  };

  return (
    <ModalShell
      title="Institutional Portal"
      subtitle={`${INSTITUTION_INFO.name} · Academic Services`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <div
          role="tablist"
          className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'student'}
            onClick={() => setTab('student')}
            className={`px-4 py-2 rounded text-sm font-label font-semibold transition-colors cursor-pointer ${
              tab === 'student'
                ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Student Portal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'faculty'}
            onClick={() => setTab('faculty')}
            className={`px-4 py-2 rounded text-sm font-label font-semibold transition-colors cursor-pointer ${
              tab === 'faculty'
                ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Faculty &amp; Admin
          </button>
        </div>

        {tab === 'student' ? (
          <div className="flex flex-col gap-4">
            <form onSubmit={handleStudentLookup} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={prn}
                onChange={(e) => setPrn(e.target.value)}
                aria-label="University PRN or Roll Number"
                placeholder="Enter University PRN (e.g., RTMNU-2026-1042)"
                className="flex-1 px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-mono focus:outline-none focus:border-light-primary"
              />
              <button
                type="submit"
                disabled={lookupBusy}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold shrink-0 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                {lookupBusy ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {liveRecord ? (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                  <div>
                    <p className="font-label text-xs uppercase text-light-primary">
                      Verified Record · {liveRecord.prn}
                    </p>
                    <h3 className="font-headline text-base font-semibold text-light-on-surface">
                      {liveRecord.studentName} · {liveRecord.program} ({liveRecord.semester})
                    </h3>
                  </div>
                  <span className="font-label text-xs font-semibold text-light-tertiary">
                    Tuition Fee: {liveRecord.feeStatus} ({liveRecord.receiptNumber || '—'})
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm tabular-nums">
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">Attendance</p>
                    <p className="font-headline text-lg font-semibold text-light-primary">
                      {liveRecord.attendancePercent}%
                    </p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">NEP Credits</p>
                    <p className="font-headline text-lg font-semibold text-light-on-surface">
                      {liveRecord.nepCreditsEarned} / {liveRecord.nepCreditsTotal}
                    </p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">Library Card</p>
                    <p className="font-headline text-lg font-semibold text-light-tertiary">
                      {liveRecord.libraryStatus}
                    </p>
                  </div>
                </div>
              </div>
            ) : sampleLoaded ? (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
                  <div>
                    <p className="font-label text-xs uppercase text-light-primary">
                      Sample Preview · {prn.toUpperCase()}
                    </p>
                    <h3 className="font-headline text-base font-semibold text-light-on-surface">
                      B.Sc. Computer Science · Semester I
                    </h3>
                  </div>
                  <span className="font-label text-xs font-semibold text-light-tertiary">
                    Tuition Fee: Paid (Receipt #2026/418)
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm tabular-nums">
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">Attendance</p>
                    <p className="font-headline text-lg font-semibold text-light-primary">88.5%</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">NEP Credits</p>
                    <p className="font-headline text-lg font-semibold text-light-on-surface">22 / 22</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-xs text-light-on-surface-variant">Library Card</p>
                    <p className="font-headline text-lg font-semibold text-light-tertiary">Active</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-body text-sm text-light-on-surface-variant">
                Enter your R.T.M. Nagpur University PRN above or open your unified Student Dashboard to track applications, inquiries, and academic records.
              </p>
            )}

            <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <span className="font-body text-xs text-light-on-surface-variant">
                {user ? `Signed in as ${user.email}` : 'Sign in for personalized live records'}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignInAndOpenDashboard()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user ? 'Open Student Dashboard' : 'Sign In & Open Dashboard'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
              Authorized administrators and IQAC faculty can sign in with Google to manage 2026 admissions screening, publish live Noticeboard circulars, schedule events, and resolve student helpdesk inquiries.
            </p>
            <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-xs uppercase text-light-primary">
                  Institutional Authentication
                </p>
                <p className="font-headline text-base font-semibold text-light-on-surface">
                  {user
                    ? isAdmin
                      ? `Verified Admin (${user.email})`
                      : `Signed In (${user.email})`
                    : 'Google SSO Required'}
                </p>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignInAndOpenDashboard()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user ? 'Open Console' : 'Sign In with Google'}
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function PrincipalModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell
      title="Principal's Address · Session 2026–27"
      subtitle="From the Principal's Desk"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4 font-body text-[15px] text-light-on-surface-variant leading-relaxed">
        <blockquote className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant font-headline text-lg font-semibold text-light-on-surface">
          “Education here is measured by curiosity, character, and community.”
        </blockquote>
        <p>
          Welcome to the 2026–27 academic session at K.Z.S. Science College. Founded under the stewardship of Dr. Bhabha Vidnyan Lokshikshan Sanstha in 1992, our institution in Bramhani – Kalmeshwar continues to bring rigorous undergraduate and postgraduate science education to scholars across Nagpur district.
        </p>
        <p>
          With full adoption of the National Education Policy (NEP 2020) credit framework, upgraded laboratories in Physics, Chemistry, Zoology, and Computer Applications, and active National Service Scheme (NSS) outreach, every student receives structured mentorship from orientation through placement or postgraduate research.
        </p>
        <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
          <div>
            <p className="font-headline font-semibold text-light-on-surface">Dr. Arvind Kulkarni</p>
            <p className="font-body text-xs text-light-on-surface-variant">Principal, K.Z.S. Science College</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-label font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

interface DepartmentModalProps {
  department: DepartmentItem;
  onApply: () => void;
  onAskQuestion: () => void;
  onClose: () => void;
}

export function DepartmentModal({
  department,
  onApply,
  onAskQuestion,
  onClose,
}: DepartmentModalProps) {
  return (
    <ModalShell
      title={department.title}
      subtitle={`Established ${department.established} · ${department.programsSupported}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <p className="font-body text-[15px] text-light-on-surface-variant leading-relaxed">
          {department.shortDescription}
        </p>

        <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-light-primary shrink-0" />
            <div>
              <p className="font-label text-xs uppercase text-light-on-surface-variant">Department Lead</p>
              <p className="font-headline font-semibold text-light-on-surface">{department.hod}</p>
            </div>
          </div>
        </div>

        <div>
          <p className="font-label text-xs uppercase tracking-wider text-light-primary mb-2">
            Laboratories, Collections &amp; Facilities
          </p>
          <ul className="flex flex-col gap-2">
            {department.facilities.map((fac) => (
              <li key={fac} className="flex items-start gap-2 font-body text-sm text-light-on-surface">
                <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
                <span>{fac}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAskQuestion();
            }}
            className="px-4 py-2 rounded border border-light-outline-variant text-sm font-label font-semibold text-light-primary hover:border-light-primary cursor-pointer"
          >
            Ask Department Desk
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApply();
            }}
            className="px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-label font-semibold cursor-pointer"
          >
            Apply for 2026 Intake
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function QualityReportModal({
  reportId,
  onClose,
}: {
  reportId: 'iqac' | 'audit';
  onClose: () => void;
}) {
  const report = QUALITY_REPORTS[reportId];

  return (
    <ModalShell
      title={report.title}
      subtitle={`${report.kicker} · ${report.cycle}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <p className="font-body text-[15px] text-light-on-surface-variant leading-relaxed">
          {report.description}
        </p>

        <div className="grid grid-cols-2 gap-3">
          {report.metrics.map((metric) => (
            <div
              key={metric.label}
              className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant"
            >
              <p className="font-label text-xs text-light-on-surface-variant">{metric.label}</p>
              <p className="font-headline text-base font-semibold text-light-primary tabular-nums mt-0.5">
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div>
          <p className="font-label text-xs uppercase tracking-wider text-light-primary mb-2">
            Key Institutional Benchmarks
          </p>
          <ul className="flex flex-col gap-2">
            {report.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 font-body text-sm text-light-on-surface-variant">
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
          <span className="font-body text-xs text-light-on-surface-variant flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            {report.coordinator}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-label font-semibold cursor-pointer"
          >
            Close Report
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
