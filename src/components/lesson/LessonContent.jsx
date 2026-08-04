import React, { useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Headphones, BookOpen, AlignLeft, Info, Download, Check, Plus, Loader as Loader2, BookMarked, SkipForward } from 'lucide-react';
import { LessonMainContent } from './content/LessonMainContent';
import { LessonSidebar } from './content/LessonSidebar';
import { LessonSummary } from './LessonSummary';
import { LessonInfo } from './content/LessonInfo';
import { LessonComments } from './LessonComments';
import { DedicationBanner } from '../dedication/DedicationBanner';
import { ShareButton } from '../common/ShareButton';
import { supabase } from '../../lib/supabase/client';
import { useGlobalAudio } from './GlobalAudioPlayer';
import { useOfflineLesson } from '../../hooks/useOfflineLesson';
import { useSederYomi } from '../../hooks/useSederYomi';
import { useAuth } from '../../lib/auth/AuthContext';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'sources', label: 'Sources', icon: BookOpen },
  { id: 'description', label: 'Résumé', icon: AlignLeft },
  { id: 'infos', label: 'Infos', icon: Info },
];

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

const formatTime = (s) => {
  if (!s || isNaN(s) || s === Infinity) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

function AudioHero({ lesson, onAudioStart, heroRef }) {
  const { playLesson, togglePlay, isPlaying, currentLesson, currentTime, duration, handleSkip, playbackRate, handlePlaybackRateChange } = useGlobalAudio();
  const isThisLesson = currentLesson?.lessonId === lesson.id;
  const active = isThisLesson && isPlaying;

  const handleToggle = () => {
    if (isThisLesson) {
      togglePlay();
    } else {
      playLesson({
        title: lesson.name,
        url: lesson.audio_url,
        image: lesson.image_url,
        lessonId: lesson.id,
        shouldPlay: true,
      });
      onAudioStart?.();
    }
  };

  const progress = isThisLesson && duration ? (currentTime / duration) * 100 : 0;

  return (
    <div ref={heroRef} className="relative rounded-2xl overflow-hidden shadow-xl text-white mb-4" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #1d4ed8 100%)' }}>
      <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }} />

      <div className="relative p-5 flex items-center gap-4">
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/10 shadow-lg">
            {lesson.image_url ? (
              <img src={lesson.image_url} alt={lesson.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Headphones size={28} className="text-white/50" />
              </div>
            )}
          </div>
          {active && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-1.5 rounded-xl border-2 border-white/20 border-dashed"
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/50 mb-0.5">Cours audio</p>
          <h2 className="font-bold text-base leading-snug line-clamp-2">{lesson.name}</h2>
          {(lesson.author || lesson.author_name) && (
            <p className="text-sm text-white/60 mt-0.5 truncate">{lesson.author || lesson.author_name}</p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {isThisLesson && duration > 0 && (
        <div className="relative px-5 mb-3">
          <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-white/50 mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      )}

      {/* Controls row */}
      <div className="relative px-5 pb-5 flex items-center gap-2 flex-wrap">
        {isThisLesson && (
          <button
            onClick={() => handleSkip(-15)}
            className="text-xs text-white/70 bg-white/10 hover:bg-white/20 rounded-full px-2.5 py-1.5 transition-colors"
          >
            -15s
          </button>
        )}
        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={handleToggle}
          className="flex items-center gap-2.5 bg-white text-blue-900 font-semibold px-5 py-2.5 rounded-full shadow-md hover:shadow-lg hover:bg-blue-50 transition-all text-sm"
        >
          {active ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
          {active ? 'Pause' : 'Écouter'}
        </motion.button>
        {isThisLesson && (
          <button
            onClick={() => handleSkip(15)}
            className="text-xs text-white/70 bg-white/10 hover:bg-white/20 rounded-full px-2.5 py-1.5 transition-colors"
          >
            +15s
          </button>
        )}
        {isThisLesson && (
          <select
            value={playbackRate}
            onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
            className="text-xs bg-white/10 text-white border-0 rounded-full px-2.5 py-1.5 cursor-pointer hover:bg-white/20 transition-colors outline-none"
          >
            {SPEED_OPTIONS.map(r => (
              <option key={r} value={r} className="text-gray-900">{r}x</option>
            ))}
          </select>
        )}
        <div className="ml-auto">
          <ShareButton lesson={lesson} variant="pill" />
        </div>
      </div>
    </div>
  );
}

function ActionBar({ lesson }) {
  const { downloadLesson, deleteLesson } = useOfflineLesson();
  const { subscription, createSubscription } = useSederYomi();
  const { isAuthenticated } = useAuth();
  const [dlState, setDlState] = useState('idle'); // idle | loading | done
  const [isOffline, setIsOffline] = useState(false);
  const [sederState, setSederState] = useState('idle'); // idle | loading | done

  const isInSeder = useMemo(() => {
    if (!subscription || !lesson.book_id) return false;
    return subscription.book_ids?.includes(lesson.book_id);
  }, [subscription, lesson.book_id]);

  const handleDownload = async () => {
    if (dlState === 'loading') return;
    setDlState('loading');
    try {
      if (isOffline) {
        await deleteLesson(lesson.id, lesson.name);
        setIsOffline(false);
        setDlState('idle');
        toast.success('Supprimé des téléchargements');
      } else {
        await downloadLesson(lesson);
        setIsOffline(true);
        setDlState('done');
        toast.success('Disponible hors ligne !');
        setTimeout(() => setDlState('idle'), 2500);
      }
    } catch {
      setDlState('idle');
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleAddToSeder = async () => {
    if (!isAuthenticated) {
      toast('Connectez-vous pour ajouter à votre Seder', { icon: '🔒' });
      return;
    }
    if (!lesson.book_id) {
      toast.error('Ce cours n\'est pas associé à un livre');
      return;
    }
    if (isInSeder || sederState === 'loading') return;

    setSederState('loading');
    try {
      const currentBookIds = subscription?.book_ids || [];
      if (currentBookIds.includes(lesson.book_id)) {
        setSederState('done');
        return;
      }
      const newBookIds = [...currentBookIds, lesson.book_id];
      await createSubscription({
        type: subscription?.type || 'custom',
        book_ids: newBookIds,
        study_days: subscription?.study_days || [0, 1, 2, 3, 4, 5, 6],
        classic_books: subscription?.classic_books || null,
      });
      setSederState('done');
      toast.success('Livre ajouté à votre Seder !');
      setTimeout(() => setSederState('idle'), 3000);
    } catch {
      setSederState('idle');
      toast.error('Erreur lors de l\'ajout au Seder');
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Download */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleDownload}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
          isOffline
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
        }`}
      >
        <AnimatePresence mode="wait">
          {dlState === 'loading' && (
            <motion.span key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Loader2 size={13} className="animate-spin" />
            </motion.span>
          )}
          {dlState === 'done' && (
            <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}>
              <Check size={13} className="text-green-600" />
            </motion.span>
          )}
          {dlState === 'idle' && (
            <motion.span key="dl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {isOffline ? <Check size={13} /> : <Download size={13} />}
            </motion.span>
          )}
        </AnimatePresence>
        {isOffline ? 'Hors ligne' : 'Télécharger'}
      </motion.button>

      {/* Add to Seder */}
      {lesson.book_id && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleAddToSeder}
          disabled={isInSeder || sederState === 'loading'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            isInSeder || sederState === 'done'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 disabled:opacity-50'
          }`}
        >
          <AnimatePresence mode="wait">
            {sederState === 'loading' && (
              <motion.span key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Loader2 size={13} className="animate-spin" />
              </motion.span>
            )}
            {(isInSeder || sederState === 'done') && (
              <motion.span key="done" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}>
                <Check size={13} className="text-blue-600" />
              </motion.span>
            )}
            {!isInSeder && sederState === 'idle' && (
              <motion.span key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <BookMarked size={13} />
              </motion.span>
            )}
          </AnimatePresence>
          {isInSeder || sederState === 'done' ? 'Dans mon Seder' : 'Ajouter au Seder'}
        </motion.button>
      )}
    </div>
  );
}

/* Sticky mini-player that appears when AudioHero scrolls out of view */
function StickyMiniPlayer({ lesson, visible, onNext, hasNext }) {
  const { togglePlay, isPlaying, currentLesson, currentTime, duration, playLesson } = useGlobalAudio();
  const isThisLesson = currentLesson?.lessonId === lesson.id;
  if (!isThisLesson) return null;
  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          className="sticky top-0 z-30 mx-0 -mt-3 mb-3 rounded-b-2xl overflow-hidden shadow-lg"
          style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #1d4ed8 100%)' }}
        >
          <div className="flex items-center gap-3 px-4 py-2.5 text-white">
            {lesson.image_url && (
              <img src={lesson.image_url} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            )}
            <p className="flex-1 text-xs font-semibold line-clamp-1 min-w-0">{lesson.name}</p>
            <button
              onClick={togglePlay}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label={isPlaying ? 'Pause' : 'Lecture'}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
            </button>
            {hasNext && (
              <button
                onClick={onNext}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Cours suivant"
              >
                <SkipForward size={16} />
              </button>
            )}
          </div>
          {/* thin progress line */}
          <div className="h-0.5 bg-white/20">
            <div className="h-full bg-white/80 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileTabs({ lesson, hasMainContent, handlePdfOpen }) {
  const [activeTab, setActiveTab] = useState(hasMainContent ? 'sources' : 'description');

  const tabs = useMemo(() => TABS.filter(t => {
    if (t.id === 'sources') return hasMainContent;
    return true;
  }), [hasMainContent]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex border-b border-gray-100 relative">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors relative ${
                isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={13} />
              {label}
              {isActive && (
                <motion.span
                  layoutId="tabLine"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="p-4"
        >
          {activeTab === 'sources' && hasMainContent && (
            <LessonMainContent lesson={lesson} onPdfOpen={handlePdfOpen} />
          )}
          {activeTab === 'description' && (
            lesson.summary
              ? <div className="prose prose-sm max-w-none font-serif text-base leading-relaxed text-gray-700"><LessonSummary summary={lesson.summary} /></div>
              : <p className="text-gray-400 italic text-sm text-center py-8">Aucun résumé disponible pour ce cours.</p>
          )}
          {activeTab === 'infos' && (
            <LessonInfo lesson={lesson} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function LessonContent({ lesson, onAudioStart, dedication, onNext, hasNext }) {
  if (!lesson) return null;
  return <LessonContentInner lesson={lesson} onAudioStart={onAudioStart} dedication={dedication} onNext={onNext} hasNext={hasNext} />;
}

function LessonContentInner({ lesson, onAudioStart, dedication, onNext, hasNext }) {
  const pdfTrackedRef = useRef(false);
  const heroRef = useRef(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const { isPlaying, currentLesson } = useGlobalAudio();
  const isThisLesson = currentLesson?.lessonId === lesson.id;

  const handlePdfOpen = useCallback(() => {
    if (pdfTrackedRef.current) return;
    pdfTrackedRef.current = true;
    supabase.rpc('increment_lesson_stat', {
      lesson_uuid: lesson.id,
      stat_name: 'pdf_downloads',
    });
  }, [lesson.id]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isSefariaUrl = useMemo(() => {
    if (!lesson.pdf_urls?.length) return false;
    return lesson.pdf_urls[0]?.includes('sefaria.org');
  }, [lesson.pdf_urls]);

  const hasAudio = !!lesson.audio_url;
  const hasMainContent = !!lesson.text || (lesson.pdf_urls?.length > 0 && !isSefariaUrl) || isSefariaUrl;

  const layoutType = useMemo(() => {
    if (hasAudio && hasMainContent) return 'both';
    if (hasMainContent && !hasAudio) return 'text-only';
    if (hasAudio && !hasMainContent) return 'audio-only';
    return 'none';
  }, [hasAudio, hasMainContent]);

  const showStickyMini = isThisLesson && !heroVisible;

  return (
    <div className="flex-1 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 lg:px-6">
        {dedication && (
          <DedicationBanner dedication={dedication} lessonId={lesson.id} lessonName={lesson.name} />
        )}

        {/* ── MOBILE LAYOUT (Audio-First) ─────────────────────────── */}
        <div className="lg:hidden flex flex-col gap-3 pb-28">
          {lesson.image_url && !hasAudio && (
            <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <img src={lesson.image_url} alt={lesson.name} loading="lazy" className="w-full h-40 object-cover" />
            </div>
          )}

          {hasAudio && <AudioHero lesson={lesson} onAudioStart={onAudioStart} heroRef={heroRef} />}

          {/* Sticky mini-player when AudioHero is out of view */}
          {hasAudio && <StickyMiniPlayer lesson={lesson} visible={showStickyMini} onNext={onNext} hasNext={hasNext} />}

          {/* Action bar */}
          {hasAudio && (
            <div className="flex items-center gap-2 px-1">
              <ActionBar lesson={lesson} />
              <ShareButton lesson={lesson} />
            </div>
          )}

          <MobileTabs lesson={lesson} hasMainContent={hasMainContent} handlePdfOpen={handlePdfOpen} />

          {!hasAudio && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <LessonInfo lesson={lesson} />
            </div>
          )}
        </div>

        {/* ── DESKTOP LAYOUTS (unchanged) ─────────────────────────── */}
        {layoutType === 'both' && (
          <div className="hidden lg:grid lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_380px] gap-4 xl:gap-6">
            <div className="min-h-[calc(100vh-16rem)] max-h-[calc(100vh-16rem)]">
              <LessonMainContent lesson={lesson} onPdfOpen={handlePdfOpen} />
            </div>
            <div className="space-y-3">
              <LessonSidebar lesson={lesson} onAudioStart={onAudioStart} />
            </div>
          </div>
        )}
        {layoutType === 'text-only' && (
          <div className="hidden lg:block max-w-5xl mx-auto">
            <LessonMainContent lesson={lesson} onPdfOpen={handlePdfOpen} />
          </div>
        )}
        {layoutType === 'audio-only' && (
          <div className="hidden lg:block max-w-2xl mx-auto">
            <LessonSidebar lesson={lesson} onAudioStart={onAudioStart} />
          </div>
        )}
        {layoutType === 'none' && (
          <div className="hidden lg:flex items-center justify-center py-16">
            <p className="text-gray-400">Aucun contenu disponible pour ce cours.</p>
          </div>
        )}

        <div className="mt-6 sm:mt-8">
          <LessonComments lessonId={lesson.id} />
        </div>
      </div>
    </div>
  );
}
