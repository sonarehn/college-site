import { useState } from 'react';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { COLLEGE_IMAGES, INSTITUTION_INFO } from '../data/collegeData';
import type { PageRoute } from '../types/college';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, sectionId?: string) => void;
  onOpenApply: (programTitle?: string) => void;
  onOpenPortal: (initialTab: 'student' | 'faculty') => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'notices', label: 'Notices & Events' },
  { id: 'campus', label: 'Campus Life' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function Navbar({
  currentPage,
  onNavigate,
  onOpenApply,
  onOpenPortal,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAdmin } = useFirebase();

  const handleNavClick = (page: PageRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <>
      <div className="bg-light-inverse-surface text-light-inverse-on-surface border-b border-light-outline-variant/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-label text-xs uppercase tracking-wider text-light-inverse-primary whitespace-nowrap shrink-0">
              {currentPage === 'about' || currentPage === 'campus'
                ? INSTITUTION_INFO.affiliation
                : INSTITUTION_INFO.accreditation}
            </span>
            <span className="hidden md:inline font-body text-[13px] text-light-inverse-on-surface/80 whitespace-nowrap truncate">
              Helpline: {INSTITUTION_INFO.helpline}
            </span>
          </div>

          <nav aria-label="Portal links" className="flex items-center gap-4 sm:gap-6 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('about', 'iqac')}
              className="hidden sm:inline font-body text-[13px] text-light-inverse-on-surface hover:text-light-inverse-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              IQAC &amp; NIRF
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal('faculty')}
              className="hidden sm:inline font-body text-[13px] text-light-inverse-on-surface hover:text-light-inverse-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAdmin ? 'IQAC Desk' : 'Faculty Login'}
            </button>
            <button
              type="button"
              onClick={() =>
                user ? handleNavClick('dashboard') : onOpenPortal('student')
              }
              className="font-label text-xs sm:text-sm font-semibold text-light-inverse-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user
                ? isAdmin
                  ? 'Admin Console →'
                  : 'My Dashboard →'
                : 'Student Portal →'}
            </button>
          </nav>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-xs border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4 lg:gap-8">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded cursor-pointer"
          >
            <div className="w-9 h-9 md:w-11 md:h-11 rounded-full overflow-hidden border border-light-outline-variant bg-white shrink-0">
              <img
                src={COLLEGE_IMAGES.crest}
                alt="K.Z.S. Science College Crest"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-base md:text-xl font-semibold text-light-on-surface leading-tight whitespace-nowrap">
                {INSTITUTION_INFO.name}
              </span>
              <span className="font-label text-[11px] md:text-xs text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                {INSTITUTION_INFO.subtitle}
              </span>
            </div>
          </button>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`font-label text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'home'
                  ? 'text-light-primary underline underline-offset-8'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`inline-flex items-center gap-1.5 font-label text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-light-primary underline underline-offset-8'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {item.id === 'dashboard' && <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenApply()}
              className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 sm:py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="font-label text-sm font-semibold">Apply 2026</span>
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-low px-4 py-4 flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'home' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              Home &amp; Academic Overview
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'about' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              About &amp; IQAC
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('admissions')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'admissions' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              Admissions &amp; Programs 2026
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('notices')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'notices' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              Notices &amp; Events
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('campus')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'campus' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              Departments &amp; Campus Life
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className={`py-2.5 px-2 text-left font-label text-sm font-semibold border-b border-light-outline-variant/50 cursor-pointer ${
                currentPage === 'dashboard' ? 'text-light-primary' : 'text-light-on-surface'
              }`}
            >
              Student &amp; Admin Dashboard
            </button>
            <div className="pt-2 flex items-center gap-4 px-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortal('student');
                }}
                className="font-label text-sm font-semibold text-light-primary hover:underline cursor-pointer"
              >
                Student Portal →
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortal('faculty');
                }}
                className="font-label text-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Faculty Login
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
