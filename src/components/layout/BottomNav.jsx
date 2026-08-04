import React, { useCallback } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { House, Compass, Search, Calendar, User } from 'lucide-react';
import { motion } from 'framer-motion';

const TABS = [
  { to: '/', icon: House, label: 'Accueil', exact: true },
  { to: '/weekly-lessons', icon: Compass, label: 'Explorer' },
  { to: '#search', icon: Search, label: 'Recherche' },
  { to: '/azkara', icon: Calendar, label: 'Azkara' },
  { to: '/profile', icon: User, label: 'Profil' },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchClick = useCallback((e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/?focus=search');
    } else {
      window.dispatchEvent(new CustomEvent('torademy:focus-search'));
    }
  }, [location.pathname, navigate]);

  if (location.pathname.startsWith('/admin')) return null;
  if (location.pathname.startsWith('/login')) return null;
  if (location.pathname.startsWith('/register')) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 sm:hidden" aria-label="Navigation principale">
      <div className="bg-white/95 backdrop-blur-xl border-t border-gray-200/70 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div
          className="flex justify-around items-stretch"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 4px)' }}
        >
          {TABS.map(({ to, icon: Icon, label, exact }) => {
            const isSearch = to === '#search';
            const isActive = exact
              ? location.pathname === to
              : !isSearch && location.pathname.startsWith(to) && location.pathname !== '/';

            if (isSearch) {
              return (
                <button
                  key={to}
                  onClick={handleSearchClick}
                  className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-0 flex-1 relative min-h-[44px]"
                  aria-label={label}
                >
                  <motion.div
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  >
                    <Icon size={21} strokeWidth={1.8} className="text-gray-400" />
                  </motion.div>
                  <span className="text-[10px] font-medium leading-none text-gray-400">
                    {label}
                  </span>
                </button>
              );
            }

            return (
              <NavLink
                key={to}
                to={to}
                className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-0 flex-1 relative min-h-[44px]"
                aria-label={label}
              >
                <motion.div
                  animate={{ scale: isActive ? 1.15 : 1, y: isActive ? -1 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                >
                  <Icon
                    size={21}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={isActive ? 'text-blue-600' : 'text-gray-400'}
                  />
                </motion.div>
                <span className={`text-[10px] font-medium leading-none ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
                  {label}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="bottomNavPip"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-blue-600 rounded-b-full"
                  />
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
