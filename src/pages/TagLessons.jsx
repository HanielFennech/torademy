import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { LessonCard } from '../components/lesson/LessonCard';
import { useLessonTags } from '../hooks/api/useLessonTags';
import { motion, AnimatePresence } from 'framer-motion';
import { TagIcon, ArrowLeftIcon, ShareIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { sortLessons } from '../utils/lessonSortingUtils';

const unslugify = (slug) => slug.replace(/-/g, ' ');
const slugify = (str) => str.trim().toLowerCase().replace(/\s+/g, '-');
const MAX_THUMBNAILS = 4;

const groupLessonsByGrandparent = (lessons) => {
  const map = new Map();
  for (const lesson of lessons) {
    const grandId = lesson.grandparent_name || lesson.parent_name || lesson.book_name || 'Autres';
    if (!map.has(grandId)) {
      map.set(grandId, {
        id: grandId,
        grandparent_name: lesson.grandparent_name || lesson.parent_name || lesson.book_name,
        lessons: [],
      });
    }
    map.get(grandId).lessons.push(lesson);
  }

  return Array.from(map.values()).map((grand) => {
    const direct = [];
    const level2Map = new Map();
    grand.lessons.forEach((lesson) => {
      const isDirect =
        lesson.parent_name === grand.grandparent_name &&
        (!lesson.book_name || lesson.book_name === grand.grandparent_name);
      if (isDirect) direct.push(lesson);
      else {
        const level2Name = lesson.parent_name !== grand.grandparent_name ? lesson.parent_name : lesson.book_name;
        if (!level2Map.has(level2Name)) level2Map.set(level2Name, []);
        level2Map.get(level2Name).push(lesson);
      }
    });

    const sortedDirect = sortLessons(direct);
    const sortedLevel2Map = new Map();
    level2Map.forEach((lessons, key) => {
      sortedLevel2Map.set(key, sortLessons(lessons));
    });

    return { ...grand, direct: sortedDirect, level2Map: sortedLevel2Map };
  });
};

const CardThumbnails = React.memo(({ lessons }) => {
  const display = lessons.slice(0, MAX_THUMBNAILS);
  const extra = lessons.length - MAX_THUMBNAILS;

  return (
    <div className="grid grid-cols-2 gap-2 overflow-hidden">
      {display.map((l) => (
        <div key={l.id} className="relative rounded-lg overflow-hidden group/thumb">
          <div className="aspect-[4/3] overflow-hidden">
            <img
              src={l.image_url}
              alt={l.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-110"
              loading="lazy"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/thumb:opacity-100 transition-opacity" />
          <p className="absolute bottom-1 left-1 right-1 text-[10px] text-white font-medium truncate opacity-0 group-hover/thumb:opacity-100 transition-opacity">
            {l.name}
          </p>
        </div>
      ))}
      {extra > 0 && (
        <div className="aspect-[4/3] flex items-center justify-center bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-700 text-sm font-bold rounded-lg">
          +{extra}
        </div>
      )}
    </div>
  );
});

export function TagLessons() {
  const { tagName: rawSlug } = useParams();
  const decodedTagName = unslugify(rawSlug);
  const navigate = useNavigate();
  const { getLessonsByTag } = useLessonTags();

  const { data: lessons = [], isLoading, error } = useQuery({
    queryKey: ['lessonsByTag', decodedTagName],
    queryFn: () => getLessonsByTag(decodedTagName),
    enabled: !!decodedTagName,
  });

  const [openBooks, setOpenBooks] = React.useState([]);
  const [allOpen, setAllOpen] = React.useState(false);

  const lessonsByGrandparent = React.useMemo(
    () => groupLessonsByGrandparent(lessons),
    [lessons]
  );

  const handleLessonSelect = (lesson) => {
    navigate(`/lesson/${lesson.slug || lesson.id}`, { state: { lesson, viewMode: 'lesson' } });
  };

  const handleShare = async () => {
    const slug = slugify(decodedTagName);
    const shareUrl = `${window.location.origin}/tag/${slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Torademy - ${decodedTagName}`,
          text: 'Découvrez ces cours sur Torademy',
          url: shareUrl,
        });
        toast.success('Lien partagé !');
      } catch (err) {
        if (err.name !== 'AbortError') toast.error('Erreur lors du partage');
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Lien copié dans le presse-papier !');
      } catch {
        window.prompt('Copiez ce lien pour partager les cours :', shareUrl);
      }
    }
  };

  const toggleBook = (id) => {
    setOpenBooks((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const toggleAllBooks = () => {
    const allIds = lessonsByGrandparent.map((g) => g.id);
    setOpenBooks(allOpen ? [] : allIds);
    setAllOpen(!allOpen);
  };

  React.useEffect(() => {
    if (openBooks.length > 0) {
      const lastId = openBooks[openBooks.length - 1];
      const el = document.getElementById(`book-${lastId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [openBooks]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-grow max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Hero header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 mb-6 overflow-hidden rounded-b-2xl"
        >
          <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #ecfeff 100%)' }} />
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-300/20 rounded-full blur-3xl -z-10" />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-md">
                <TagIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                  {decodedTagName}
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {lessons.length > 0
                    ? `${lessons.length} cours disponible${lessons.length > 1 ? 's' : ''}`
                    : 'Aucun cours pour le moment'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 text-sm font-medium transition-colors"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
                Accueil
              </button>
              <button
                onClick={handleShare}
                className="inline-flex items-center px-3 py-1.5 text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
              >
                <ShareIcon className="h-4 w-4 mr-1.5" />
                Partager
              </button>
              {lessonsByGrandparent.length > 0 && (
                <button
                  onClick={toggleAllBooks}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg hover:shadow-md transition-all"
                >
                  {allOpen ? 'Tout fermer' : 'Tout ouvrir'}
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:columns-3 xl:columns-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-2xl shadow-sm p-6 mb-6 break-inside-avoid">
                <div className="h-6 bg-gray-200 rounded w-2/3 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-4" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-20 bg-gray-100 rounded-lg" />
                  <div className="h-20 bg-gray-100 rounded-lg" />
                  <div className="h-20 bg-gray-100 rounded-lg" />
                  <div className="h-20 bg-gray-100 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-4">
              <TagIcon className="h-8 w-8 text-red-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Erreur</h3>
            <p className="text-gray-600">{error.message}</p>
          </div>
        ) : lessons.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center py-16"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 mb-6">
              <TagIcon className="h-10 w-10 text-blue-300" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun cours trouvé</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Il n'y a pas encore de cours avec le tag « {decodedTagName} ».
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl hover:shadow-md transition-all"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
              Retour à l'accueil
            </button>
          </motion.div>
        ) : (
          <>
            {/* Stats bar */}
            <div className="flex items-center gap-4 mb-6 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                {lessonsByGrandparent.length} série{lessonsByGrandparent.length > 1 ? 's' : ''} de cours
              </span>
            </div>

            {/* Masonry layout */}
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-x-6 gap-y-6">
              {lessonsByGrandparent
                .slice()
                .sort((a, b) => b.lessons.length - a.lessons.length)
                .map((grand, index) => {
                  const isOpen = openBooks.includes(grand.id);
                  return (
                    <motion.div
                      key={grand.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
                      className="mb-6 break-inside-avoid bg-white rounded-2xl shadow-sm hover:shadow-lg border border-gray-100 p-5 cursor-pointer transition-all duration-300 relative group"
                      onClick={() => toggleBook(grand.id)}
                    >
                      {/* Gradient accent bar */}
                      <div className="absolute top-0 left-5 right-5 h-1 rounded-b-full bg-gradient-to-r from-blue-500 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h2 className="text-lg font-bold text-gray-900 truncate">{grand.grandparent_name}</h2>
                          <p className="text-xs text-gray-500 mt-0.5">{grand.lessons.length} cours</p>
                        </div>
                        <motion.div
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center"
                        >
                          <ChevronDownIcon className="h-4 w-4 text-gray-400" />
                        </motion.div>
                      </div>

                      {grand.direct.length > 0 && (
                        <div className="mb-3">
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Cours directs</h3>
                          <CardThumbnails lessons={grand.direct} />
                        </div>
                      )}

                      {Array.from(grand.level2Map.entries()).map(([level2Name, level2Lessons]) => (
                        <div key={level2Name} className="mb-3">
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{level2Name}</h3>
                          <CardThumbnails lessons={level2Lessons} />
                        </div>
                      ))}

                      <div className="mt-3 pt-3 border-t border-gray-100 text-center">
                        <p className="text-xs text-blue-600 font-medium flex items-center justify-center gap-1">
                          {isOpen ? 'Cliquez pour réduire' : 'Cliquez pour voir tout'}
                          <ChevronDownIcon className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
            </div>

            {/* Expanded sections */}
            <AnimatePresence>
              {openBooks.map((bookId) => {
                const grand = lessonsByGrandparent.find((g) => g.id === bookId);
                if (!grand) return null;
                return (
                  <motion.div
                    id={`book-${grand.id}`}
                    key={grand.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.3 }}
                    className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-md">
                          <TagIcon className="h-5 w-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">{grand.grandparent_name}</h3>
                      </div>
                      <button
                        onClick={() => toggleBook(grand.id)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Fermer"
                      >
                        <ChevronDownIcon className="h-5 w-5 text-gray-400 rotate-180" />
                      </button>
                    </div>

                    {grand.direct.length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">Cours directs</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                          {grand.direct.map((lesson, index) => (
                            <motion.div
                              key={lesson.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.05 }}
                            >
                              <LessonCard
                                lesson={lesson}
                                onClick={() => handleLessonSelect(lesson)}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.from(grand.level2Map.entries()).map(([level2Name, level2Lessons]) => (
                      <div key={level2Name} className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">{level2Name}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                          {level2Lessons.map((lesson, index) => (
                            <motion.div
                              key={lesson.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.05 }}
                            >
                              <LessonCard
                                lesson={lesson}
                                onClick={() => handleLessonSelect(lesson)}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
