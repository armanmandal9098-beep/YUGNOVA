import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MarketplaceSection } from './components/MarketplaceSection';
import { Navbar } from './components/Navbar';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { PurchaseEnquiryModal } from './components/PurchaseEnquiryModal';
import { ServicesSection } from './components/ServicesSection';
import { ToastContainer } from './components/ToastContainer';
import { DEFAULT_SITE_SETTINGS, SAMPLE_PROJECTS } from './data/seedData';
import { auth, checkIsAdminUser, testConnection } from './lib/firebase';
import { subscribeProjects, subscribeSiteSettings } from './services/firestoreService';
import type { Project, SiteSettings, ToastItem } from './types';

function MainApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [isAdminView, setIsAdminView] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#admin' : false,
  );

  const [liveProjects, setLiveProjects] = useState<Project[] | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [detailProject, setDetailProject] = useState<Project | null>(null);
  const [purchaseProject, setPurchaseProject] = useState<Project | null>(null);
  const [prefilledProjectType, setPrefilledProjectType] = useState<string | undefined>(
    undefined,
  );
  const [prefilledNote, setPrefilledNote] = useState<string | undefined>(undefined);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (type: ToastItem['type'], title: string, description?: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Startup Firestore connection validation & Auth listener
  useEffect(() => {
    testConnection();
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setCheckingAdmin(true);
        const adminOk = await checkIsAdminUser(nextUser);
        setIsAdmin(adminOk);
        setCheckingAdmin(false);
      } else {
        setIsAdmin(false);
        setCheckingAdmin(false);
      }
    });
    return unsubAuth;
  }, []);

  // Real-time public Firestore sync for Projects & SiteSettings
  useEffect(() => {
    const unsubProj = subscribeProjects(
      (items) => {
        setLiveProjects(items);
        setLoadingProjects(false);
      },
      () => {
        setLiveProjects([]);
        setLoadingProjects(false);
      },
    );
    const unsubSettings = subscribeSiteSettings((data) => {
      if (data) setSiteSettings(data);
    });
    return () => {
      unsubProj();
      unsubSettings();
    };
  }, []);

  // Hash navigation sync (#admin)
  useEffect(() => {
    const onHashChange = () => {
      setIsAdminView(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (isAdminView) {
        setIsAdminView(false);
        window.history.replaceState(null, '', `#${sectionId}`);
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [isAdminView],
  );

  const openAdmin = useCallback(() => {
    setIsAdminView(true);
    window.location.hash = 'admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const exitAdmin = useCallback(() => {
    setIsAdminView(false);
    window.history.replaceState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectService = useCallback(
    (serviceTitle: string) => {
      setPrefilledProjectType(serviceTitle);
      setPrefilledNote(`Interested in ${serviceTitle}. Please share a timeline and proposal.`);
      navigateToSection('contact');
    },
    [navigateToSection],
  );

  const handleContactWithProject = useCallback(
    (project: Project) => {
      setPrefilledProjectType('Marketplace Product Customization');
      setPrefilledNote(
        `I would like to customize "${project.title}" (${project.category}) for our business.`,
      );
      navigateToSection('contact');
    },
    [navigateToSection],
  );

  const usingSamplePreview = !loadingProjects && (!liveProjects || liveProjects.length === 0);
  const displayedProjects: Project[] = usingSamplePreview
    ? SAMPLE_PROJECTS
    : liveProjects || [];

  return (
    <div className="min-h-screen bg-[#050508] text-zinc-100 flex flex-col">
      <Navbar
        onNavigateSection={navigateToSection}
        onOpenAdmin={openAdmin}
        isAdminView={isAdminView}
      />

      <AnimatePresence mode="wait">
        {isAdminView ? (
          <motion.div
            key="admin-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            <AdminDashboard
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              checkingAdmin={checkingAdmin}
              projects={displayedProjects}
              usingSamplePreview={usingSamplePreview}
              siteSettings={siteSettings}
              onExitAdmin={exitAdmin}
              onNotify={pushToast}
            />
          </motion.div>
        ) : (
          <motion.main
            key="public-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            <HeroSection
              locationLabel={siteSettings.locationLabel}
              onExploreProjects={() => navigateToSection('projects')}
              onStartProject={() => navigateToSection('contact')}
            />

            <MarketplaceSection
              projects={displayedProjects}
              loading={loadingProjects}
              usingSamplePreview={usingSamplePreview}
              onViewDetails={(proj) => setDetailProject(proj)}
              onBuyNow={(proj) => setPurchaseProject(proj)}
            />

            <ServicesSection onSelectService={handleSelectService} />

            <AboutSection settings={siteSettings} />

            <ContactSection
              settings={siteSettings}
              prefilledProjectType={prefilledProjectType}
              prefilledNote={prefilledNote}
              onNotify={pushToast}
            />

            <Footer
              settings={siteSettings}
              onNavigateSection={navigateToSection}
              onOpenAdmin={openAdmin}
            />
          </motion.main>
        )}
      </AnimatePresence>

      <ProjectDetailModal
        project={detailProject}
        onClose={() => setDetailProject(null)}
        onBuyNow={(proj) => setPurchaseProject(proj)}
        onContactWithProject={handleContactWithProject}
      />

      <PurchaseEnquiryModal
        project={purchaseProject}
        siteSettings={siteSettings}
        onClose={() => setPurchaseProject(null)}
        onNotify={pushToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
