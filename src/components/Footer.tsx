import { COLLEGE_IMAGES, INSTITUTION_INFO } from '../data/collegeData';
import type { PageRoute } from '../types/college';

interface FooterProps {
  onNavigate: (page: PageRoute, sectionId?: string) => void;
  onOpenPortal: (tab: 'student' | 'faculty') => void;
  onOpenQualityReport: (id: 'iqac' | 'audit') => void;
}

export function Footer({
  onNavigate,
  onOpenPortal,
  onOpenQualityReport,
}: FooterProps) {
  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface border-t border-light-outline-variant/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-light-inverse-on-surface/15">
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-light-inverse-on-surface/20 shrink-0">
                <img
                  src={COLLEGE_IMAGES.crest}
                  alt="K.Z.S. Science College Crest"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="font-headline text-xl font-semibold text-light-inverse-on-surface">
                  {INSTITUTION_INFO.name}
                </p>
                <p className="font-body text-[13px] text-light-inverse-on-surface/75">
                  Affiliated to {INSTITUTION_INFO.affiliation} · Est. 1992
                </p>
              </div>
            </div>
            <p className="font-body text-[13px] text-light-inverse-on-surface/80 max-w-sm leading-relaxed">
              Bramhani – Kalmeshwar, Dist. Nagpur · {INSTITUTION_INFO.email} · {INSTITUTION_INFO.helpline}
            </p>
          </div>

          <div className="md:col-span-2 flex flex-col gap-2 items-start">
            <p className="font-label text-xs uppercase tracking-wider text-light-inverse-primary mb-1">
              Academics
            </p>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              UG &amp; PG Programs
            </button>
            <button
              type="button"
              onClick={() => onNavigate('campus')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Science Departments
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'programs')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              NEP 2020 &amp; Diplomas
            </button>
          </div>

          <div className="md:col-span-2 flex flex-col gap-2 items-start">
            <p className="font-label text-xs uppercase tracking-wider text-light-inverse-primary mb-1">
              Students
            </p>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Noticeboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Exam Timetables
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal('student')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Student Portal
            </button>
          </div>

          <div className="md:col-span-3 flex flex-col gap-2 items-start">
            <p className="font-label text-xs uppercase tracking-wider text-light-inverse-primary mb-1">
              Governance
            </p>
            <button
              type="button"
              onClick={() => onOpenQualityReport('iqac')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              IQAC &amp; Accreditation
            </button>
            <button
              type="button"
              onClick={() => onOpenQualityReport('audit')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Green &amp; Energy Audit
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="font-body text-[13px] text-light-inverse-on-surface/85 hover:text-light-inverse-primary transition-colors cursor-pointer"
            >
              Vision, Mission &amp; Disclosures
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span className="font-body text-[13px] text-light-inverse-on-surface/70">
            © 2026 {INSTITUTION_INFO.name}, Bramhani – Kalmeshwar. All rights reserved.
          </span>
          <span className="font-label text-xs text-light-inverse-on-surface/70">
            {INSTITUTION_INFO.domain}
          </span>
        </div>
      </div>
    </footer>
  );
}
