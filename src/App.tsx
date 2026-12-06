import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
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
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { CAMPUS_EVENTS, NOTICES } from './data/collegeData';
import { AboutPage } from './pages/AboutPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { CampusPage } from './pages/CampusPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { NoticesPage } from './pages/NoticesPage';
import {
  fetchPublicEventsOnce,
  fetchPublicNoticesOnce,
  subscribePublicEvents,
  subscribePublicNotices,
} from './services/collegeFirestore';
import type {
  CampusEventItem,
  DepartmentItem,
  NoticeItem,
  PageRoute,
} from './types/college';

const VALID_PAGES: PageRoute[] = [
  'home',
  'about',
  'admissions',
  'notices',
  'campus',
  'dashboard',
];

function getPageFromHash(): PageRoute {
  const hash = window.location.hash.replace('#', '').split('/')[0] as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function AppContent() {
  const { authReady, user } = useFirebase();
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => getPageFromHash());

  const [liveNotices, setLiveNotices] = useState<NoticeItem[]>([]);
  const [liveEvents, setLiveEvents] = useState<CampusEventItem[]>([]);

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

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      const unsubNotices = subscribePublicNotices(setLiveNotices);
      const unsubEvents = subscribePublicEvents(setLiveEvents);
      return () => {
        unsubNotices();
        unsubEvents();
      };
    }

    let cancelled = false;
    void fetchPublicNoticesOnce()
      .then((items) => {
        if (!cancelled) setLiveNotices(items);
      })
      .catch(() => {
        // Keep institutional fallback notices gracefully
      });
    void fetchPublicEventsOnce()
      .then((items) => {
        if (!cancelled) setLiveEvents(items);
      })
      .catch(() => {
        // Keep institutional fallback events gracefully
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const mergedNotices = useMemo(() => {
    const liveRefs = new Set(liveNotices.map((n) => n.refCode));
    return [...liveNotices, ...NOTICES.filter((n) => !liveRefs.has(n.refCode))];
  }, [liveNotices]);

  const mergedEvents = useMemo(() => {
    return [...liveEvents, ...CAMPUS_EVENTS];
  }, [liveEvents]);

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
            notices={mergedNotices}
            events={mergedEvents}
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
            notices={mergedNotices}
            onNavigate={handleNavigate}
            onOpenApply={handleOpenApply}
            onOpenProspectus={() => setProspectusOpen(true)}
            onOpenNotice={(notice) => setActiveNotice(notice)}
          />
        )}

        {currentPage === 'notices' && (
          <NoticesPage
            notices={mergedNotices}
            events={mergedEvents}
            onOpenNotice={(notice) => setActiveNotice(notice)}
          />
        )}

        {currentPage === 'campus' && (
          <CampusPage onSelectDepartment={(dept) => setSelectedDepartment(dept)} />
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            liveNotices={liveNotices}
            liveEvents={liveEvents}
            onOpenApply={handleOpenApply}
            onOpenNotice={(notice) => setActiveNotice(notice)}
          />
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
          onOpenDashboard={() => handleNavigate('dashboard')}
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
          onOpenDashboard={() => handleNavigate('dashboard')}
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
          onAskQuestion={() => handleNavigate('dashboard')}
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

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
