import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import {
  ApplyModal,
  DepartmentModal,
  DocumentModal,
  PortalModal,
  PrincipalModal,
  QualityReportModal,
} from './components/InteractiveModals';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { CampusPage } from './pages/CampusPage';
import { HomePage } from './pages/HomePage';
import { NoticesPage } from './pages/NoticesPage';
import type { DepartmentItem, NoticeItem, PageRoute } from './types/college';

const VALID_PAGES: PageRoute[] = ['home', 'about', 'admissions', 'notices', 'campus'];

function getPageFromHash(): PageRoute {
  const hash = window.location.hash.replace('#', '').split('/')[0] as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => getPageFromHash());

  const [applyProgram, setApplyProgram] = useState<string | null | undefined>(undefined);
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);
  const [prospectusOpen, setProspectusOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<'student' | 'faculty' | null>(null);
  const [principalOpen, setPrincipalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentItem | null>(null);
  const [qualityReportId, setQualityReportId] = useState<'iqac' | 'audit' | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((page: PageRoute, sectionId?: string) => {
    setCurrentPage(page);
    window.history.replaceState(null, '', `#${page}`);

    requestAnimationFrame(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);

  const handleOpenApply = useCallback((programTitle?: string) => {
    setApplyProgram(programTitle ?? null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenApply={handleOpenApply}
        onOpenPortal={(tab) => setPortalTab(tab)}
      />

      <main id="top" className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenApply={handleOpenApply}
            onOpenProspectus={() => setProspectusOpen(true)}
            onOpenNotice={(notice) => setActiveNotice(notice)}
            onOpenPrincipal={() => setPrincipalOpen(true)}
            onOpenPortal={(tab) => setPortalTab(tab)}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onOpenProspectus={() => setProspectusOpen(true)}
            onOpenQualityReport={(id) => setQualityReportId(id)}
          />
        )}

        {currentPage === 'admissions' && (
          <AdmissionsPage
            onNavigate={handleNavigate}
            onOpenApply={handleOpenApply}
            onOpenProspectus={() => setProspectusOpen(true)}
            onOpenNotice={(notice) => setActiveNotice(notice)}
          />
        )}

        {currentPage === 'notices' && (
          <NoticesPage onOpenNotice={(notice) => setActiveNotice(notice)} />
        )}

        {currentPage === 'campus' && (
          <CampusPage onSelectDepartment={(dept) => setSelectedDepartment(dept)} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenPortal={(tab) => setPortalTab(tab)}
        onOpenQualityReport={(id) => setQualityReportId(id)}
      />

      {applyProgram !== undefined && (
        <ApplyModal
          initialProgram={applyProgram ?? undefined}
          onClose={() => setApplyProgram(undefined)}
        />
      )}

      {(activeNotice || prospectusOpen) && (
        <DocumentModal
          notice={activeNotice}
          isProspectus={prospectusOpen}
          onClose={() => {
            setActiveNotice(null);
            setProspectusOpen(false);
          }}
        />
      )}

      {portalTab && (
        <PortalModal
          initialTab={portalTab}
          onClose={() => setPortalTab(null)}
        />
      )}

      {principalOpen && (
        <PrincipalModal onClose={() => setPrincipalOpen(false)} />
      )}

      {selectedDepartment && (
        <DepartmentModal
          department={selectedDepartment}
          onApply={() => handleOpenApply()}
          onClose={() => setSelectedDepartment(null)}
        />
      )}

      {qualityReportId && (
        <QualityReportModal
          reportId={qualityReportId}
          onClose={() => setQualityReportId(null)}
        />
      )}
    </div>
  );
}
