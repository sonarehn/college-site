import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Download,
  UserCheck,
  UserCircle,
} from 'lucide-react';
import {
  CAMPUS_EVENTS,
  COLLEGE_IMAGES,
  HOME_PROGRAMS,
  NOTICES,
} from '../data/collegeData';
import type { CampusEventItem, NoticeItem, PageRoute, ProgramLevel } from '../types/college';

interface HomePageProps {
  notices?: NoticeItem[];
  events?: CampusEventItem[];
  onNavigate: (page: PageRoute, sectionId?: string) => void;
  onOpenApply: (programTitle?: string) => void;
  onOpenProspectus: () => void;
  onOpenNotice: (notice: NoticeItem) => void;
  onOpenPrincipal: () => void;
  onOpenPortal: (tab: 'student' | 'faculty') => void;
}

export function HomePage({
  notices = NOTICES,
  events = CAMPUS_EVENTS,
  onNavigate,
  onOpenApply,
  onOpenProspectus,
  onOpenNotice,
  onOpenPrincipal,
  onOpenPortal,
}: HomePageProps) {
  const [activeLevel, setActiveLevel] = useState<ProgramLevel>('ug');

  const visiblePrograms = HOME_PROGRAMS.filter((p) => p.level === activeLevel);

  return (
    <>
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-semibold uppercase tracking-wider">
                  Admissions Open 2026–27
                </span>
                <span className="font-label text-xs text-light-on-surface-variant tabular-nums tracking-wide">
                  UG &amp; PG MERIT ROUND I
                </span>
              </div>

              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Grounded scholarship for curious minds.
              </h1>

              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant max-w-prose text-pretty">
                K.Z.S. Science College combines decades of academic rigour with modern computing and science labs, active faculty mentorship, and transparent merit-based admissions.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenApply()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-sm font-semibold">Apply for Admissions</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low hover:border-light-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-label text-sm font-semibold">Explore Programs</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-6 border-t border-light-outline-variant">
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-2xl font-semibold text-light-primary tabular-nums">
                    34+
                  </span>
                  <span className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                    Years of Academic Legacy
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-2xl font-semibold text-light-primary tabular-nums">
                    24
                  </span>
                  <span className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                    UG, PG &amp; Diploma Streams
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-xl md:text-2xl font-semibold text-light-primary tabular-nums">
                    94%
                  </span>
                  <span className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                    Placement &amp; Higher Studies
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="h-56 sm:h-80 lg:h-full min-h-[224px] lg:min-h-[420px] rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                <img
                  src={COLLEGE_IMAGES.hero}
                  alt="Dr. Bhabha Vidnyan Lokshikshan Sanstha's K.Z.S. Science College main building"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          <div id="admissions-dock" className="mt-8 md:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex items-start justify-between gap-3 hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer"
            >
              <div className="flex flex-col gap-1">
                <UserCheck className="w-5 h-5 text-light-primary mb-1" aria-hidden="true" />
                <h2 className="font-headline text-sm sm:text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  Admissions 2026
                </h2>
                <p className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                  Merit schedules &amp; online form
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-light-primary shrink-0 hidden sm:block" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('admissions', 'course-directory')}
              className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex items-start justify-between gap-3 hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer"
            >
              <div className="flex flex-col gap-1">
                <BookOpen className="w-5 h-5 text-light-primary mb-1" aria-hidden="true" />
                <h2 className="font-headline text-sm sm:text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  Academic Programs
                </h2>
                <p className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                  Syllabus, intake &amp; eligibility
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-light-primary shrink-0 hidden sm:block" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex items-start justify-between gap-3 hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer"
            >
              <div className="flex flex-col gap-1">
                <Calendar className="w-5 h-5 text-light-primary mb-1" aria-hidden="true" />
                <h2 className="font-headline text-sm sm:text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  Exams &amp; Circulars
                </h2>
                <p className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                  Timetables, results &amp; forms
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-light-primary shrink-0 hidden sm:block" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenPortal('student')}
              className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex items-start justify-between gap-3 hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer"
            >
              <div className="flex flex-col gap-1">
                <UserCircle className="w-5 h-5 text-light-primary mb-1" aria-hidden="true" />
                <h2 className="font-headline text-sm sm:text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  Student Portal
                </h2>
                <p className="font-body text-xs sm:text-[13px] text-light-on-surface-variant">
                  Fee receipts &amp; attendance
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-light-primary shrink-0 hidden sm:block" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section id="programs" className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                Academic Faculties
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface text-balance">
                Programs built for depth and career readiness
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenProspectus}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded text-light-primary hover:bg-light-surface-variant/40 transition-colors duration-150 self-start md:self-auto shrink-0 cursor-pointer"
            >
              <span className="font-label text-sm font-semibold whitespace-nowrap">
                Download Prospectus 2026 →
              </span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Academic program levels"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant mb-6 md:mb-8"
          >
            {[
              { id: 'ug' as const, label: 'Undergraduate (UG)', shortLabel: 'UG' },
              { id: 'pg' as const, label: 'Postgraduate (PG)', shortLabel: 'PG' },
              { id: 'cert' as const, label: 'Skill Diplomas', shortLabel: 'Diplomas' },
            ].map((tab) => {
              const isSelected = activeLevel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveLevel(tab.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded text-sm font-label font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {visiblePrograms.map((program) => (
              <article
                key={program.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-medium text-light-tertiary uppercase tracking-wider">
                      {program.meta}
                    </span>
                    {program.seats && (
                      <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
                        {program.seats}
                      </span>
                    )}
                  </div>
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                    {program.title}
                  </h3>
                  <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                    {program.description}
                  </p>
                </div>
                <footer className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onOpenApply(program.targetProgramName)}
                    className="font-label text-sm font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    {program.ctaLabel}
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="notices" className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                    Official Circulars
                  </span>
                  <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface">
                    Noticeboard
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('notices')}
                  className="font-label text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View All Notices →
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {notices.slice(0, 4).map((notice) => (
                  <button
                    key={notice.id}
                    type="button"
                    onClick={() => onOpenNotice(notice)}
                    className="group w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-center justify-between gap-4 hover:border-light-primary transition-colors duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-center shrink-0">
                        <span className="block font-label text-xs font-semibold text-light-primary tabular-nums whitespace-nowrap">
                          {notice.dateBadge}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-label">
                          <span className="font-semibold uppercase text-light-primary">
                            {notice.category}
                          </span>
                          <span aria-hidden="true" className="text-light-outline">·</span>
                          <span className="text-light-on-surface-variant tabular-nums">
                            {notice.refCode}
                          </span>
                        </div>
                        <h3 className="font-headline text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                          {notice.title}
                        </h3>
                      </div>
                    </div>
                    <Download className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div id="about-preview" className="lg:col-span-5 flex flex-col gap-6">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
                <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                  From the Principal&#39;s Desk
                </span>
                <h3 className="font-headline text-2xl font-semibold leading-snug text-light-on-surface">
                  “Education here is measured by curiosity, character, and community.”
                </h3>
                <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                  Welcome to the 2026–27 academic session. With NEP 2020 multidisciplinary pathways and upgraded research laboratories, our faculty remains committed to mentoring every student from classroom to career.
                </p>
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <div>
                    <p className="font-headline text-base font-semibold text-light-on-surface">
                      Dr. Arvind Kulkarni
                    </p>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      Principal, K.Z.S. Science College
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPrincipal}
                    className="font-label text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read Message →
                  </button>
                </div>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
                <span className="font-label text-xs uppercase tracking-wider text-light-secondary">
                  Upcoming Campus Events
                </span>
                <ul className="flex flex-col gap-3">
                  {events.slice(0, 3).map((evt, idx) => (
                    <li
                      key={evt.id}
                      className={`flex items-center justify-between gap-4 ${
                        idx < Math.min(2, events.length - 1) ? 'pb-3 border-b border-light-outline-variant/60' : ''
                      }`}
                    >
                      <div>
                        <p className="font-headline text-base font-semibold text-light-on-surface">
                          {evt.title}
                        </p>
                        <p className="font-body text-[13px] text-light-on-surface-variant">
                          {evt.venue}
                        </p>
                      </div>
                      <span className="font-label text-xs font-semibold text-light-primary tabular-nums whitespace-nowrap shrink-0">
                        {evt.dateBadge}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="campus-preview" className="bg-light-surface-container-low">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                Campus &amp; Facilities
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface text-balance">
                Spaces designed for focused study and collaboration
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="font-label text-sm font-semibold text-light-primary hover:underline self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore All Departments →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article
              onClick={() => onNavigate('campus')}
              className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="h-56 sm:h-64 bg-light-surface-container overflow-hidden">
                <img
                  src={COLLEGE_IMAGES.hero}
                  alt="K.Z.S. Science College main academic building in Bramhani, Kalmeshwar"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <h3 className="font-headline text-xl font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  Academic Block &amp; Science Laboratories
                </h3>
                <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                  Dedicated Physics, Chemistry, Zoology, and Computer Science laboratories alongside the Central Library and NSS unit.
                </p>
              </div>
            </article>

            <article
              onClick={() => onNavigate('campus')}
              className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="h-56 sm:h-64 bg-light-surface-container overflow-hidden">
                <img
                  src={COLLEGE_IMAGES.stadium}
                  alt="K.Z.S. Science College Indoor Stadium in Bramhani, Kalmeshwar"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <h3 className="font-headline text-xl font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                  K.Z.S. Science College Indoor Stadium
                </h3>
                <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                  All-weather indoor sports complex hosting inter-collegiate tournaments, athletics, and annual student gatherings.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
