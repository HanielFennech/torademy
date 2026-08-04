// Portal.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';
import { useTranslation } from '../lib/i18n/LanguageContext';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ThemeSelector } from '../components/ThemeSelector';
import { Banner } from '../components/home/Banner';
import { AdvertBanner } from '../components/home/AdvertBanner';
import { CreateStudyGroupModal } from '../components/studyGroup/CreateStudyGroupModal';
import { LoginModal } from '../components/auth/LoginModal';
import { DualSearch } from '../components/home/DualSearch';
import { HebrewDateWidget } from '../components/home/HebrewDateWidget';
import { QuickAccessCards } from '../components/home/QuickAccessCards';
import { usePortalState } from './Portal/hooks/usePortalState';
import { LessonViewer } from '../components/lesson/LessonViewer';
import { LessonList } from '../components/LessonList';
import { motion } from 'framer-motion';
import { SederYomiSetup } from '../components/sederYomi/SederYomiSetup';
import { useSederYomi } from '../hooks/useSederYomi';
import { CompactTagSelector } from '../components/tags/CompactTagSelector';
import { UnifiedDashboard } from '../components/user/UnifiedDashboard';
import { SEOHead } from '../components/seo/SEOHead';
import AzkaraReminders from '../components/azkara/AzkaraReminders';
import { PlatformStats } from '../components/home/PlatformStats';
import { RecommendedLessons } from '../components/home/RecommendedLessons';

export default function Portal() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};
  const { selectedLesson, selectedBook, viewMode } = state;

  const { isAuthenticated, hasRole, user } = useAuth();
  const { t } = useTranslation();
  const { isStudyGroupModalOpen, setIsStudyGroupModalOpen } = usePortalState();
  const [showSederYomiSetup, setShowSederYomiSetup] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const { subscription } = useSederYomi();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const lessonId = params.get('lesson');

    if (lessonId) {
      setIsRedirecting(true);
      const cleanPath = location.pathname;
      navigate(`/lesson/${lessonId}`, { replace: true });
      window.history.replaceState({}, '', cleanPath);
    }
  }, [location.search, location.pathname, navigate]);

  const openStudyGroupModal = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      setIsStudyGroupModalOpen(true);
    }
  };

  const openSederYomiSetup = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      setShowSederYomiSetup(true);
    }
  };

  const onLoginSuccess = () => {
    setShowLoginModal(false);
    setIsStudyGroupModalOpen(true);
  };

  const handleBack = () => navigate(-1);
  const handleHome = () => navigate('/');

  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-600 animate-pulse">{t('common.loading')}</div>
      </div>
    );
  }

  if (viewMode === 'lesson' && selectedLesson) {
    return (
      <LessonViewer
        lesson={selectedLesson}
        onBack={handleBack}
        onHome={handleHome}
      />
    );
  }

  if (selectedBook) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header selectedBook={selectedBook} />
        <main className="flex-grow w-full max-w-screen-xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <button
            onClick={handleBack}
            className="text-blue-600 hover:text-blue-800 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-400 rounded"
            aria-label="Retour"
          >
            ← Retour
          </button>

          <div className="mb-6">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">{selectedBook.name}</h1>
            {selectedBook.description && (
              <p className="mt-2 text-gray-600">{selectedBook.description}</p>
            )}
          </div>

          <LessonList
            bookId={selectedBook.id}
            onSelectLesson={(selection) => {
              if (selection.type === 'lesson') {
                navigate('/', {
                  state: {
                    selectedLesson: selection.data,
                    viewMode: 'lesson'
                  }
                });
              } else if (selection.type === 'book') {
                navigate('/', {
                  state: {
                    selectedBook: selection.data
                  }
                });
              }
            }}
          />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SEOHead
        pageType="home"
        pageId="home"
        defaultTitle="Torademy - L'académie Torah"
        defaultDescription="Accédez à des milliers de cours de Torah en ligne. Étudiez à votre rythme avec des rabbins renommés."
        defaultKeywords={['torah', 'étude', 'juif', 'cours', 'rabbins', 'judaïsme', 'halakha']}
      />
      <Header />

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 py-4 sm:py-6 md:py-8 sm:px-6 lg:px-8">
        {isAuthenticated && hasRole('admin') && (
          <div className="flex justify-end mb-6">
            <button
              onClick={() => navigate('/admin')}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Accéder à l'administration"
            >
              Administration
            </button>
          </div>
        )}

        <CreateStudyGroupModal
          isOpen={isStudyGroupModalOpen}
          onClose={() => setIsStudyGroupModalOpen(false)}
        />

        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onSuccess={onLoginSuccess}
        />

        {showSederYomiSetup && (
          <div
            className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50 overflow-y-auto"
            aria-modal="true"
            role="dialog"
          >
            <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg p-6 max-h-[90vh] overflow-y-auto">
              <SederYomiSetup onClose={() => setShowSederYomiSetup(false)} />
            </div>
          </div>
        )}

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 mb-6 sm:mb-8"
        >
          {/* Background with animated orbs */}
          <div className="absolute inset-0 -z-10 overflow-hidden rounded-b-3xl">
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 40%, #ecfeff 100%)' }} />
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-300/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-cyan-300/15 rounded-full blur-3xl" />
          </div>

          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-blue-100/80 border border-blue-200"
            >
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-xs font-medium text-blue-700">Plateforme d'étude de la Torah</span>
            </motion.div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 leading-tight">
              {isAuthenticated
                ? t('home.welcomeUser').replace('{name}', user?.name || t('profile.welcome'))
                : t('home.welcomeTitle')}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mb-5 max-w-xl mx-auto">
              {t('home.searchPlaceholder')}
            </p>
            <DualSearch />
          </div>
        </motion.div>

        {/* Contenu spécifique aux utilisateurs connectés */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-6 sm:mb-8 md:mb-12"
          >
            <AzkaraReminders />
            <UnifiedDashboard
              onCreateStudyGroup={openStudyGroupModal}
              onOpenSederYomi={openSederYomiSetup}
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mt-6"
            >
              <RecommendedLessons />
            </motion.div>
          </motion.div>
        )}

        {/* Banner visible pour tous */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-6 sm:mb-8 md:mb-12"
        >
          <Banner />
        </motion.div>

        {/* Accès rapides KLCJ et Azkara */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          <QuickAccessCards />
        </motion.div>

        {/* Boutons d'action pour les utilisateurs non connectés */}
        {!isAuthenticated && (
          <div className="flex justify-center gap-2 my-4">
            <button
              onClick={openStudyGroupModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors"
            >
              {t('home.createStudyGroup')}
            </button>
            <button
              onClick={openSederYomiSetup}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl shadow-sm transition-colors"
            >
              {subscription ? t('home.sederYomi') : t('home.createMySederYomi')}
            </button>
          </div>
        )}

        {/* Sections principales */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8 md:mb-12"
          data-section="themes"
        >
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-1 h-7 rounded-full bg-gradient-to-b from-blue-500 to-cyan-400" />
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
              {t('home.exploreByTheme')}
            </h2>
          </div>
          <ThemeSelector />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8 md:mb-12"
        >
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-1 h-7 rounded-full bg-gradient-to-b from-cyan-500 to-blue-400" />
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
              {t('home.exploreByTopics')}
            </h2>
          </div>
          <CompactTagSelector />
        </motion.section>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8 md:mb-12"
        >
          <HebrewDateWidget />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8 md:mb-12"
        >
          <PlatformStats />
        </motion.div>
      </main>

      <AdvertBanner />
      <Footer />
    </div>
  );
}
