import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth/AuthContext';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { config } from '../../config';
import { Bars3Icon, XMarkIcon, UserIcon, BellIcon } from '@heroicons/react/24/outline';
import { isNativeApp, getPlatform } from '../../capacitor';
import { ErrorReportButton } from '../ErrorReportButton';
import { LanguageSelector } from '../common/LanguageSelector';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';

export function Header({ selectedBook, onBookSelect }) {
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isNative = isNativeApp();
  const platform = getPlatform();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const { data: notificationCount = 0 } = useQuery({
    queryKey: ['notificationCount', user?.id],
    queryFn: async () => {
      if (!user) return 0;

      const { data: userGroups } = await supabase
        .from('study_groups')
        .select('id')
        .eq('owner_email', user.email);

      if (!userGroups || userGroups.length === 0) return 0;

      const groupIds = userGroups.map(g => g.id);

      const { data: newMembers } = await supabase
        .from('study_group_members')
        .select('id')
        .in('group_id', groupIds)
        .gte('joined_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      return newMembers?.length || 0;
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000
  });

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass scroll-shadow'
          : 'bg-white shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
          <div className="flex justify-between items-center">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-3 sm:gap-4 cursor-pointer group"
              onClick={() => navigate('/')}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`relative transition-all duration-300 ${
                  scrolled ? 'w-12 h-12' : 'w-14 h-14 sm:w-16 sm:h-16'
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl opacity-20 group-hover:opacity-30 transition-opacity blur-sm"></div>
                <motion.img
                  whileHover={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 0.5 }}
                  src="https://torademy.com/Torademy/Images/logo2.avif"
                  alt="Torademy"
                  className="relative w-full h-full object-contain drop-shadow-md"
                />
              </motion.div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800 group-hover:from-blue-700 group-hover:to-blue-900 transition-all">
                  Torademy {isNative && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full ml-2 font-normal">{platform}</span>}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium">L'académie Torah</p>
                {selectedBook && (
                  <div className="text-xs text-gray-400 mt-0.5">
                    {selectedBook.name}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Hamburger hidden on mobile — BottomNav handles mobile navigation */}
          </div>

          <div className="hidden sm:flex items-center space-x-4">
            <LanguageSelector />

            {isAuthenticated && (
              <>
                <ErrorReportButton className="mr-2" />

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="relative"
                >
                  <button className="p-2 text-gray-600 hover:text-gray-900 relative transition-colors touch-feedback">
                    <BellIcon className="h-6 w-6" />
                    <AnimatePresence>
                      {notificationCount > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-bounce-subtle"
                        >
                          {notificationCount > 9 ? '9+' : notificationCount}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>

                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-900 rounded-md transition-colors"
                  >
                    <UserIcon className="h-6 w-6" />
                    <span className="text-sm font-medium">{user?.name || user?.email}</span>
                  </motion.button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden"
                      >
                        <div className="py-1">
                          <div className="px-4 py-2 text-sm text-gray-500 border-b">
                            {user?.email}
                          </div>
                          <button
                            onClick={() => {
                              navigate('/profile');
                              setShowUserMenu(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                          >
                            {t('common.profile')}
                          </button>
                          <button
                            onClick={() => {
                              navigate('/offline');
                              setShowUserMenu(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                          >
                            Téléchargements
                          </button>
                          <button
                            onClick={() => {
                              logout();
                              navigate('/');
                              setShowUserMenu(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                          >
                            {t('common.logout')}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {!isAuthenticated && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/login"
                  className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors px-4 py-2 rounded-lg hover:bg-blue-50"
                >
                  {t('common.login')}
                </Link>
              </motion.div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="sm:hidden mt-4 pt-4 border-t border-gray-200"
            >
              <div className="flex flex-col space-y-3">
                {isAuthenticated && (
                  <>
                    <ErrorReportButton />
                    <span className="text-sm text-gray-600">
                      {user?.name || user?.email}
                    </span>
                    <button
                      onClick={() => {
                        navigate('/profile');
                        setMobileMenuOpen(false);
                      }}
                      className="text-sm text-gray-600 hover:text-gray-900 text-left"
                    >
                      {t('common.profile')}
                    </button>
                    <button
                      onClick={() => {
                        navigate('/offline');
                        setMobileMenuOpen(false);
                      }}
                      className="text-sm text-gray-600 hover:text-gray-900 text-left"
                    >
                      Téléchargements
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        navigate('/');
                        setMobileMenuOpen(false);
                      }}
                      className="text-sm text-gray-600 hover:text-gray-900 text-left"
                    >
                      Déconnexion
                    </button>
                  </>
                )}

                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Se connecter
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
