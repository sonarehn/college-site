import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import {
  ADMISSION_PROGRAMS,
  ADMISSION_TIMELINE,
  COUNSELING_DOCUMENTS,
  NOTICES,
} from '../data/collegeData';
import type { AdmissionStream, NoticeItem, PageRoute } from '../types/college';

interface AdmissionsPageProps {
  notices?: NoticeItem[];
  onNavigate: (page: PageRoute) => void;
  onOpenApply: (programTitle?: string) => void;
  onOpenProspectus: () => void;
  onOpenNotice: (notice: NoticeItem) => void;
}

export function AdmissionsPage({
  notices = NOTICES,
  onNavigate,
  onOpenApply,
  onOpenProspectus,
  onOpenNotice,
}: AdmissionsPageProps) {
  const [activeStream, setActiveStream] = useState<AdmissionStream>('science');
  const [hscInput, setHscInput] = useState('78');
  const [backgroundStream, setBackgroundStream] = useState<'science' | 'commerce' | 'arts'>('science');

  const filteredPrograms = ADMISSION_PROGRAMS.filter((p) => p.stream === activeStream);
  const scholarshipNotice = notices.find((n) => n.category === 'Scholarships');

  const eligibilityMatches = useMemo(() => {
    const score = Number(hscInput);
    if (Number.isNaN(score) || score < 35 || score > 100) return [];
    return ADMISSION_PROGRAMS.map((prog) => {
      const cutoffNum = Number.parseFloat(prog.cutoff2025);
      const streamEligible =
        prog.stream === 'arts' ||
        prog.id === 'adm-baf' ||
        prog.stream === backgroundStream;
      const meetsMin = score >= 45;
      const likelyRound1 = streamEligible && meetsMin && score >= cutoffNum;
      const eligibleWaitlist = streamEligible && meetsMin && score < cutoffNum;
      return {
        prog,
        streamEligible,
        likelyRound1,
        eligibleWaitlist,
      };
    }).filter((item) => item.streamEligible);
  }, [hscInput, backgroundStream]);

  return (
    <>
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold uppercase tracking-wider">
                  Merit Round I Open
                </span>
                <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
                  ACADEMIC YEAR 2026–27
                </span>
              </div>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Admissions &amp; Academic Programs
              </h1>
              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant text-pretty">
                Transparent university-affiliated admissions across 24 undergraduate, postgraduate, and skill diploma programs. Review eligibility, annual fee structures, and merit dates below.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenProspectus}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low hover:border-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-label text-sm font-semibold">Download Prospectus</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenApply()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-sm font-semibold">Start Online Application</span>
              </button>
            </div>
          </div>

          <div className="mt-8 md:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ADMISSION_TIMELINE.map((item) => (
              <article
                key={item.step}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-2"
              >
                <span className="font-label text-xs font-semibold text-light-primary uppercase tabular-nums">
                  {item.step}
                </span>
                <h2 className="font-headline text-base font-semibold text-light-on-surface">
                  {item.title}
                </h2>
                <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="course-directory" className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col gap-1 mb-6 md:mb-8">
            <span className="font-label text-xs uppercase tracking-wider text-light-primary">
              Course Directory
            </span>
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface">
              Eligibility, Intake &amp; Annual Fees
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter programs by faculty"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant mb-6 md:mb-8"
          >
            {[
              { id: 'science' as const, label: 'Science & Computing' },
              { id: 'commerce' as const, label: 'Commerce & Management' },
              { id: 'arts' as const, label: 'Arts & Humanities' },
            ].map((tab) => {
              const isSelected = activeStream === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStream(tab.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded text-sm font-label font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredPrograms.map((prog) => (
              <article
                key={prog.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-medium text-light-tertiary uppercase">
                      {prog.meta}
                    </span>
                    <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
                      {prog.seats}
                    </span>
                  </div>
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                    {prog.title}
                  </h3>
                  <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
                    Eligibility: {prog.eligibility}
                  </p>
                  <ul className="mt-1 flex flex-col gap-1.5 text-[13px] font-body text-light-on-surface-variant">
                    {prog.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-light-primary">·</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <footer className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between gap-4">
                  <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
                    2025 Cut-off: {prog.cutoff2025}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenApply(prog.title)}
                    className="font-label text-sm font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    Apply Now →
                  </button>
                </footer>
              </article>
            ))}
          </div>

          {/* Interactive Student Merit & Eligibility Estimator */}
          <div className="mt-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Calculator className="w-5 h-5 text-light-primary shrink-0 mt-1" />
                <div>
                  <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                    Interactive Applicant Tool
                  </span>
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                    2026 Merit &amp; Eligibility Checker
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-label text-light-on-surface-variant">
                  12th Stream:
                  <select
                    value={backgroundStream}
                    onChange={(e) =>
                      setBackgroundStream(e.target.value as 'science' | 'commerce' | 'arts')
                    }
                    className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-sm text-light-on-surface"
                  >
                    <option value="science">HSC Science</option>
                    <option value="commerce">HSC Commerce</option>
                    <option value="arts">HSC Arts</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs font-label text-light-on-surface-variant">
                  HSC %:
                  <input
                    type="number"
                    min={35}
                    max={100}
                    step="0.5"
                    value={hscInput}
                    onChange={(e) => setHscInput(e.target.value)}
                    className="w-24 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-sm tabular-nums text-light-on-surface"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {eligibilityMatches.map(({ prog, likelyRound1, eligibleWaitlist }) => (
                <div
                  key={prog.id}
                  className="p-4 rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-3"
                >
                  <div>
                    <span
                      className={`font-label text-xs font-semibold uppercase ${
                        likelyRound1
                          ? 'text-light-tertiary'
                          : eligibleWaitlist
                          ? 'text-light-secondary'
                          : 'text-light-error'
                      }`}
                    >
                      {likelyRound1
                        ? 'Likely Merit Round I'
                        : eligibleWaitlist
                        ? 'Round II / Counseling Eligible'
                        : 'Below 45% Eligibility'}
                    </span>
                    <h4 className="font-headline text-sm font-semibold text-light-on-surface mt-1">
                      {prog.title}
                    </h4>
                    <p className="font-body text-xs text-light-on-surface-variant tabular-nums mt-0.5">
                      2025 Cut-off: {prog.cutoff2025} · {prog.annualFee}/yr
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenApply(prog.title)}
                    className="self-start font-label text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    Apply for this program →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                Verification Checklist
              </span>
              <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
                Documents Required at Counseling
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-body text-[15px] text-light-on-surface-variant">
                {COUNSELING_DOCUMENTS.map((doc) => (
                  <li key={doc} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs uppercase tracking-wider text-light-secondary">
                  Financial Aid
                </span>
                <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
                  Scholarships &amp; Fee Concessions
                </h2>
                <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
                  Eligible students can apply for State Post-Matric Scholarships, EBC Concessions, and KZSS Merit Endowment Grants at the Student Aid Desk.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  scholarshipNotice ? onOpenNotice(scholarshipNotice) : onNavigate('notices')
                }
                className="font-label text-sm font-semibold text-light-primary hover:underline self-start cursor-pointer"
              >
                View Scholarship Circulars →
              </button>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
