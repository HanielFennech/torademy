import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemes } from '../hooks/api';
import { motion } from 'framer-motion';
import { SparklesIcon, BookOpenIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

export function ThemeSelector() {
  const navigate = useNavigate();
  const { themes, isLoading } = useThemes();

  const sortedThemes = React.useMemo(() => {
    if (!themes) return [];
    return [...themes.filter(t => !t.is_hidden)].sort((a, b) => {
      if (a.order !== null && b.order !== null) return a.order - b.order;
      if (a.order !== null) return -1;
      if (b.order !== null) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [themes]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-36 sm:h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl animate-pulse relative overflow-hidden"
          >
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          </div>
        ))}
      </div>
    );
  }

  const getGradient = (index) => {
    const gradients = [
      'from-blue-500 via-blue-600 to-cyan-600',
      'from-emerald-500 via-teal-600 to-cyan-600',
      'from-amber-500 via-orange-600 to-red-600',
      'from-pink-500 via-rose-600 to-red-600',
      'from-cyan-500 via-sky-600 to-blue-600',
      'from-lime-500 via-green-600 to-emerald-600',
      'from-orange-500 via-amber-600 to-yellow-600',
      'from-teal-500 via-cyan-600 to-sky-600',
    ];
    return gradients[index % gradients.length];
  };

  const getIcon = (index) => {
    const icons = [SparklesIcon, BookOpenIcon, AcademicCapIcon];
    const Icon = icons[index % icons.length];
    return <Icon className="h-7 w-7" />;
  };

  const ThemeCard = ({ theme, index, className = '' }) => {
    if (!theme || !theme.id || !theme.name) return null;
    return (
      <motion.button
        onClick={() => navigate(`/booktheme/${theme.slug || theme.id}`)}
        className={`group relative rounded-2xl overflow-hidden focus:outline-none focus:ring-4 focus:ring-blue-400/50 ${className}`}
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        whileHover={{ scale: 1.02, y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
        whileTap={{ scale: 0.97 }}
        aria-label={`Accéder au thème ${theme.name}`}
      >
        {theme.image_url ? (
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${theme.image_url})` }}
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          </div>
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${getGradient(index)}`} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <motion.div
          className="absolute top-3 right-3 text-white/70 group-hover:text-white transition-colors"
          whileHover={{ rotate: 15, scale: 1.1 }}
          transition={{ duration: 0.25 }}
        >
          {getIcon(index)}
        </motion.div>

        <div className="relative h-full flex flex-col justify-end p-4 text-left">
          <motion.div initial={{ y: 0 }} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
            <h3 className="font-bold text-white drop-shadow-lg leading-snug">{theme.name}</h3>
            {theme.description && (
              <p className="text-xs text-white/80 mt-1 line-clamp-2 drop-shadow">{theme.description}</p>
            )}
          </motion.div>
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-white"
            initial={{ scaleX: 0 }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.3 }}
            style={{ originX: 0 }}
          />
        </div>

        <div className="absolute inset-0 rounded-2xl ring-2 ring-white/20 group-hover:ring-white/40 transition-all pointer-events-none" />
      </motion.button>
    );
  };

  return (
    <>
      {/* Mobile: horizontal snap carousel */}
      <div className="sm:hidden -mx-4 px-4">
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory no-scrollbar">
          {sortedThemes.map((theme, index) => {
            if (!theme || !theme.id || !theme.name) return null;
            return (
              <motion.button
                key={theme.id}
                onClick={() => navigate(`/booktheme/${theme.slug || theme.id}`)}
                className="group relative flex-shrink-0 w-40 h-28 rounded-2xl overflow-hidden focus:outline-none snap-start"
                whileTap={{ scale: 0.96 }}
                aria-label={`Accéder au thème ${theme.name}`}
              >
                {theme.image_url ? (
                  <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${theme.image_url})` }} />
                ) : (
                  <div className={`absolute inset-0 bg-gradient-to-br ${getGradient(index)}`} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                  <p className="font-bold text-sm text-white leading-tight line-clamp-2 drop-shadow">{theme.name}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Desktop: asymmetric Bento Grid */}
      <motion.div
        className="hidden sm:block"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
      >
        {sortedThemes.length > 0 && (
          <BentoGrid themes={sortedThemes} ThemeCard={ThemeCard} />
        )}
      </motion.div>
    </>
  );
}

function BentoGrid({ themes, ThemeCard }) {
  const first = themes[0];
  const second = themes[1];
  const third = themes[2];
  const rest = themes.slice(3);

  return (
    <div className="space-y-3">
      {/* Hero row: large feature card (2 cols) + 2 stacked cards (1 col) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <ThemeCard theme={first} index={0} className="w-full h-72" />
        </div>
        <div className="flex flex-col gap-3">
          <ThemeCard theme={second} index={1} className="flex-1 h-[calc(50%-6px)]" />
          <ThemeCard theme={third} index={2} className="flex-1 h-[calc(50%-6px)]" />
        </div>
      </div>

      {/* Remaining: rows of 4 equal cards */}
      {rest.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {rest.map((theme, i) => (
            <ThemeCard key={theme.id} theme={theme} index={i + 3} className="h-44" />
          ))}
        </div>
      )}
    </div>
  );
}
