// GlobalAudioProvider.jsx
import React, { createContext, useContext, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, X, ArrowLeft, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAudioStats } from '../../hooks/api';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';

const GlobalAudioContext = createContext();
export const useGlobalAudio = () => useContext(GlobalAudioContext);

const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds === Infinity) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const EqualizerBar = ({ delay, isPlaying, height = 'h-8' }) => (
  <motion.span
    className={`w-1 ${height} rounded-full bg-gradient-to-t from-cyan-400 to-blue-300 origin-bottom`}
    animate={isPlaying ? { scaleY: [0.3, 1, 0.5, 0.8, 0.3] } : { scaleY: 0.2 }}
    transition={isPlaying ? { duration: 0.9, repeat: Infinity, delay, ease: 'easeInOut' } : { duration: 0.3 }}
  />
);

export function GlobalAudioPlayer({ children }) {
  const audio = useRef(new Audio());
  const navigate = useNavigate();

  const [currentLesson, setCurrentLesson] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const lessonStartedRef = useRef(new Set());

  const { incrementCounter } = useAudioStats(currentLesson?.lessonId);

  useEffect(() => {
    const onTime = () => {
      setCurrentTime(audio.current.currentTime);
      setDuration(audio.current.duration || 0);
      if (currentLesson?.lessonId) {
        localStorage.setItem(`audio_pos_${currentLesson.lessonId}`, audio.current.currentTime);
      }
    };
    audio.current.addEventListener("timeupdate", onTime);
    return () => audio.current.removeEventListener("timeupdate", onTime);
  }, [currentLesson]);

  const playLesson = ({ title, url, image, lessonId, shouldPlay = true }) => {
    if (!url) return;

    setCurrentLesson({ title, url, image, lessonId });
    setIsFullscreen(true);

    audio.current.src = url;
    audio.current.volume = volume;
    audio.current.playbackRate = playbackRate;

    const onLoaded = async () => {
      audio.current.removeEventListener('loadedmetadata', onLoaded);

      const savedPos = parseFloat(localStorage.getItem(`audio_pos_${lessonId}`));
      if (!isNaN(savedPos) && savedPos > 0) {
        audio.current.currentTime = savedPos;
      }

      if (shouldPlay) {
        await handlePlayWithId(lessonId);
      }
    };

    audio.current.addEventListener('loadedmetadata', onLoaded);
    audio.current.load();
  };

  // lessonId is passed explicitly to avoid stale closure on currentLesson
  const handlePlayWithId = async (lessonId) => {
    if (!lessonId) return;

    if (!lessonStartedRef.current.has(lessonId)) {
      lessonStartedRef.current.add(lessonId);
      try {
        await supabase.rpc('increment_lesson_stat', {
          lesson_uuid: lessonId,
          stat_name: 'listens',
        });
      } catch (err) {
        lessonStartedRef.current.delete(lessonId);
        console.warn('Erreur incrément stats listen', err);
      }
    }

    try {
      await audio.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.warn('Lecture impossible (interaction utilisateur requise):', err);
      setIsPlaying(false);
    }
  };

  const handlePlay = async () => {
    const lessonId = currentLesson?.lessonId;
    if (!lessonId) return;
    await handlePlayWithId(lessonId);
  };

  const togglePlay = () => {
    if (!currentLesson) return;
    if (isPlaying) {
      audio.current.pause();
      setIsPlaying(false);
    } else {
      handlePlay();
    }
  };

  const handleSkip = (seconds) => {
    if (audio.current) audio.current.currentTime += seconds;
  };

  const handleVolumeChange = (v) => {
    setVolume(v);
    audio.current.volume = v;
    if (v > 0) setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    audio.current.muted = !isMuted;
  };

  const handlePlaybackRateChange = (rate) => {
    setPlaybackRate(rate);
    audio.current.playbackRate = rate;
  };

  const close = () => {
    audio.current.pause();
    setIsPlaying(false);
    setCurrentLesson(null);
    setIsFullscreen(false);
  };

  const goToLesson = () => {
    if (currentLesson?.lessonId) {
      navigate(`/lesson/${currentLesson.lessonId}`);
      setIsFullscreen(false);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.current.currentTime = percent * (duration || 0);
  };

  return (
    <GlobalAudioContext.Provider
      value={{
        playLesson,
        handlePlay,
        togglePlay,
        isPlaying,
        currentLesson,
        setIsFullscreen,
        currentTime,
        duration,
        volume,
        isMuted,
        toggleMute,
        handleVolumeChange,
        playbackRate,
        handlePlaybackRateChange,
        handleSkip
      }}
    >
      {children}

      <AnimatePresence>
        {currentLesson && !isFullscreen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="fixed bottom-[60px] sm:bottom-4 left-2 right-2 sm:left-auto sm:right-4 sm:w-80 z-50"
          >
            <div
              className="rounded-2xl overflow-hidden shadow-2xl cursor-pointer relative"
              style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #1d4ed8 100%)' }}
              onClick={() => setIsFullscreen(true)}
            >
              {/* Animated progress bar */}
              <div className="h-1 bg-white/10">
                <motion.div
                  className="h-full rounded-r-full"
                  style={{ background: 'linear-gradient(90deg, #06b6d4, #3b82f6)' }}
                  animate={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              <div className="flex items-center gap-3 px-3 py-2.5">
                <div className="relative flex-shrink-0">
                  {currentLesson.image ? (
                    <img src={currentLesson.image} alt="" className="w-10 h-10 rounded-lg object-cover shadow-md" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white/30">♪</div>
                  )}
                  {isPlaying && (
                    <motion.div
                      className="absolute inset-0 rounded-lg ring-2 ring-cyan-400/60"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white line-clamp-1">{currentLesson.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex items-end gap-0.5 h-2">
                      {[0, 0.2, 0.4].map(d => (
                        <EqualizerBar key={d} delay={d} isPlaying={isPlaying} height="h-2" />
                      ))}
                    </div>
                    <p className="text-[10px] text-white/50">{formatTime(currentTime)} / {formatTime(duration)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                    className="w-9 h-9 bg-white text-blue-900 rounded-full flex items-center justify-center shadow-md hover:bg-blue-50 transition-colors"
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => { e.stopPropagation(); close(); }}
                    className="w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors"
                  >
                    <X size={13} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
      {isFullscreen && currentLesson && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 35 }}
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden"
          style={{ background: 'linear-gradient(160deg, #0f172a 0%, #1e3a5f 45%, #1d4ed8 100%)' }}
        >
          {/* Ambient glow orbs */}
          <div className="absolute top-10 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-20 right-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top bar */}
          <div
            className="flex items-center justify-between px-5 pb-3 flex-shrink-0 relative z-10"
            style={{ paddingTop: 'max(env(safe-area-inset-top, 0px) + 12px, 16px)' }}
          >
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setIsFullscreen(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
              <ArrowLeft size={20} />
            </motion.button>
            <div className="flex flex-col items-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">En cours de lecture</p>
              <div className="flex items-end gap-1 h-3 mt-1">
                {[0, 0.15, 0.3, 0.45, 0.6, 0.75].map(d => (
                  <EqualizerBar key={d} delay={d} isPlaying={isPlaying} height="h-3" />
                ))}
              </div>
            </div>
            <motion.button whileTap={{ scale: 0.9 }} onClick={goToLesson}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors">
              Voir le cours
            </motion.button>
          </div>

          {/* Album art */}
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 py-2 relative z-10">
            <div className="relative">
              {/* Rotating ring */}
              {isPlaying && (
                <motion.div
                  className="absolute -inset-4 rounded-full border border-cyan-400/20"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                />
              )}
              <motion.div
                animate={isPlaying ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-40 h-40 sm:w-56 sm:h-56 rounded-3xl overflow-hidden shadow-2xl mb-4 sm:mb-6 flex-shrink-0"
              >
                {currentLesson.image ? (
                  <img src={currentLesson.image} alt={currentLesson.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-white/10 flex items-center justify-center">
                    <span className="text-6xl text-white/20">♪</span>
                  </div>
                )}
              </motion.div>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white text-center leading-snug max-w-xs line-clamp-2">{currentLesson.title}</h2>
            <p className="text-sm text-white/40 mt-1">Torademy</p>
          </div>

          {/* Seekbar */}
          <div className="px-6 pb-1 flex-shrink-0 relative z-10">
            <div
              className="relative w-full h-1.5 bg-white/20 rounded-full cursor-pointer group"
              onClick={handleSeek}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #06b6d4, #3b82f6)' }}
                animate={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                transition={{ duration: 0.1 }}
              />
              <motion.div
                className="absolute top-1/2 w-3 h-3 bg-white rounded-full shadow-md -translate-y-1/2"
                style={{ left: `calc(${duration > 0 ? (currentTime / duration) * 100 : 0}% - 6px)` }}
                animate={{ scale: 1.3 }}
                transition={{ duration: 0.15 }}
              />
            </div>
            <div className="flex justify-between text-xs text-white/40 mt-1.5 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="px-5 pb-4 flex-shrink-0 relative z-10">
            {/* Speed + volume */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-1 overflow-x-auto scrollbar-none flex-nowrap">
                {[0.75, 1, 1.25, 1.5, 2].map(r => (
                  <button key={r} onClick={() => handlePlaybackRateChange(r)}
                    className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                      playbackRate === r ? 'bg-white text-blue-900' : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}>
                    {r}x
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 ml-2">
                <button onClick={toggleMute} className="text-white/60 hover:text-white transition-colors">
                  {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <div className="relative w-16 sm:w-20 h-1.5 bg-white/20 rounded-full">
                  <div
                    className="absolute top-0 left-0 h-full rounded-full bg-white/80"
                    style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                  />
                  <input type="range" min={0} max={1} step={0.1} value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>
            </div>

            {/* Play controls */}
            <div className="flex items-center justify-center gap-8">
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleSkip(-15)}
                className="flex flex-col items-center gap-1 text-white/70 hover:text-white transition-colors">
                <div className="relative">
                  <SkipBack size={28} />
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold mt-0.5">15</span>
                </div>
              </motion.button>
              <motion.button whileTap={{ scale: 0.93 }} onClick={togglePlay}
                className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] bg-white text-blue-900 rounded-full flex items-center justify-center shadow-2xl hover:bg-blue-50 transition-colors">
                {isPlaying && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-white"
                    animate={{ scale: [1, 1.5, 1.5], opacity: [0.4, 0, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                {isPlaying ? <Pause size={28} /> : <Play size={28} />}
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleSkip(15)}
                className="flex flex-col items-center gap-1 text-white/70 hover:text-white transition-colors">
                <div className="relative">
                  <SkipForward size={28} />
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold mt-0.5">15</span>
                </div>
              </motion.button>
            </div>

            <div className="flex justify-center mt-4"
              style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px) + 8px, 16px)' }}>
              <button onClick={close}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white/70 text-xs font-medium transition-colors">
                <X size={14} /> Fermer le lecteur
              </button>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </GlobalAudioContext.Provider>
  );
}
