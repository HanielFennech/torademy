import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { getMediaUrl } from '../../utils/mediaUtils';
import { useAudioStats } from '../../hooks/api';
import { useUserActivity } from '../../hooks/useUserActivity';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlayIcon,
  PauseIcon,
  BackwardIcon,
  ForwardIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline';

const EqualizerBar = ({ delay, isPlaying }) => (
  <motion.span
    className="w-1 rounded-full bg-gradient-to-t from-blue-400 to-cyan-300"
    animate={isPlaying ? { height: ['20%', '100%', '40%', '80%', '20%'] } : { height: '20%' }}
    transition={isPlaying ? { duration: 0.8, repeat: Infinity, delay, ease: 'easeInOut' } : { duration: 0.3 }}
  />
);

export function AudioPlayer({ url, lessonId, onAudioStart }) {
  const fullUrl = getMediaUrl(url, 'download');
  const { incrementCounter } = useAudioStats(lessonId);
  const { logLessonListen } = useUserActivity();
  const { isEnabled, startSession, stopSession } = useTimeTracker();
  const trackingSessionRef = useRef(null);
  const [isHoveringProgress, setIsHoveringProgress] = useState(false);

  const {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    error,
    isLoading,
    handlePlayPause: baseHandlePlayPause,
    handleSeek,
    handleVolumeChange,
    toggleMute,
    handleSkip,
    handlePlaybackRateChange,
    formatTime
  } = useAudioPlayer(fullUrl);

  useEffect(() => {
    if (audioRef.current && lessonId) {
      const savedPos = parseFloat(localStorage.getItem(`audio_pos_${lessonId}`));
      if (!isNaN(savedPos) && savedPos > 0 && savedPos < (audioRef.current.duration || Infinity)) {
        audioRef.current.currentTime = savedPos;
      }
    }
  }, [lessonId, audioRef]);

  useEffect(() => {
    if (lessonId && !isNaN(currentTime) && currentTime > 0) {
      localStorage.setItem(`audio_pos_${lessonId}`, currentTime.toString());
    }
  }, [lessonId, currentTime]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = fullUrl;
      audioRef.current.load();
    }
  }, [fullUrl, audioRef]);

  const handlePlayPause = async () => {
    const wasPlaying = isPlaying;
    try {
      await baseHandlePlayPause();
    } catch (err) {
      console.error('[AudioPlayer] Playback error:', err);
      return;
    }

    if (!wasPlaying && lessonId) {
      if (onAudioStart) onAudioStart();

      if (typeof window !== 'undefined') {
        try {
          const userId = JSON.parse(localStorage.getItem('supabase.auth.token') || '{}')?.user?.id;
          if (userId) {
            const historyKey = `listen_history_${userId}`;
            const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
            const existingIndex = history.findIndex(item => item.lessonId === lessonId);
            const newEntry = { lessonId, timestamp: new Date().toISOString() };
            if (existingIndex >= 0) history[existingIndex] = newEntry;
            else history.unshift(newEntry);
            localStorage.setItem(historyKey, JSON.stringify(history.slice(0, 20)));
          }
        } catch (e) { /* ignore parse errors */ }
      }

      try {
        await incrementCounter('listen');
        logLessonListen(lessonId);
      } catch (err) {
        console.warn("[AudioPlayer] Échec de l'incrémentation:", err);
      }

      if (isEnabled) {
        try {
          const session = await startSession('Torah', lessonId);
          trackingSessionRef.current = session;
        } catch (err) {
          console.warn('[AudioPlayer] Failed to start time tracking:', err);
        }
      }
    } else if (wasPlaying && trackingSessionRef.current) {
      try {
        await stopSession();
        trackingSessionRef.current = null;
      } catch (err) {
        console.warn('[AudioPlayer] Failed to stop time tracking:', err);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (trackingSessionRef.current) {
        stopSession().catch(err =>
          console.warn('[AudioPlayer] Failed to stop tracking on unmount:', err)
        );
      }
    };
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    handleSeek({ target: { value: percent * (duration || 0) } });
  }, [duration, handleSeek]);

  if (!url) {
    return (
      <div className="p-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100">
        <p className="text-gray-500 text-sm">Aucun fichier audio disponible</p>
      </div>
    );
  }

  return (
    <div className="relative p-4 sm:p-5 rounded-2xl w-full overflow-hidden border border-gray-100 shadow-md"
      style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0f7ff 60%, #e8f4fd 100%)' }}>
      {/* Equalizer decoration */}
      <div className="absolute top-0 right-0 h-full flex items-center gap-1 pr-3 opacity-20 pointer-events-none">
        {[0, 0.15, 0.3, 0.45, 0.6].map((d) => (
          <EqualizerBar key={d} delay={d} isPlaying={isPlaying} />
        ))}
      </div>

      <audio ref={audioRef} preload="metadata" />

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-3 text-sm border-l-4 rounded-lg bg-amber-50 border-amber-400 text-amber-800 overflow-hidden"
          >
            <div className="flex items-start">
              <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Progress Bar */}
      <div className="mb-4">
        <div
          className="relative w-full h-2.5 bg-gray-200/70 rounded-full cursor-pointer group"
          onClick={handleProgressClick}
          onMouseEnter={() => setIsHoveringProgress(true)}
          onMouseLeave={() => setIsHoveringProgress(false)}
        >
          <motion.div
            className="absolute top-0 left-0 h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #3b82f6, #06b6d4)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
          <motion.div
            className="absolute top-0 left-0 h-full rounded-full blur-sm opacity-60"
            style={{ background: 'linear-gradient(90deg, #3b82f6, #06b6d4)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
          <motion.div
            className="absolute top-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md border-2 border-blue-500 -translate-y-1/2"
            style={{ left: `calc(${progress}% - 7px)` }}
            animate={{ scale: isHoveringProgress ? 1.3 : 1 }}
            transition={{ duration: 0.15 }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2 font-mono">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Playback Rate */}
          <div className="relative">
            <select
              value={playbackRate}
              onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
              className="text-sm bg-gray-100/80 border border-gray-200 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-gray-200/80 transition-colors appearance-none font-medium text-gray-700"
              aria-label="Vitesse de lecture"
            >
              <option value="0.5">0.5x</option>
              <option value="1">1x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none">▾</span>
          </div>

          {/* Skip Backward */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSkip(-10)}
            className="p-2 hover:bg-blue-50 rounded-full transition-colors"
            title="Reculer de 10 secondes"
            aria-label="Reculer de 10 secondes"
          >
            <BackwardIcon className="h-5 w-5 text-gray-600" />
          </motion.button>

          {/* Play/Pause */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handlePlayPause}
            className="relative p-3.5 rounded-full shadow-lg overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
            aria-label={isPlaying ? 'Pause' : 'Lecture'}
          >
            {isPlaying && (
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
                animate={{ scale: [1, 1.4, 1.4], opacity: [0.4, 0, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
            {isPlaying ? (
              <PauseIcon className="h-6 w-6 text-white relative z-10" />
            ) : (
              <PlayIcon className="h-6 w-6 text-white relative z-10 ml-0.5" />
            )}
          </motion.button>

          {/* Skip Forward */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSkip(10)}
            className="p-2 hover:bg-blue-50 rounded-full transition-colors"
            title="Avancer de 10 secondes"
            aria-label="Avancer de 10 secondes"
          >
            <ForwardIcon className="h-5 w-5 text-gray-600" />
          </motion.button>
        </div>

        {/* Volume Controls */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleMute}
            className="p-2 hover:bg-blue-50 rounded-full transition-colors"
            aria-label={isMuted || volume === 0 ? 'Activer le son' : 'Désactiver le son'}
          >
            {isMuted || volume === 0 ? (
              <SpeakerXMarkIcon className="h-5 w-5 text-gray-600" />
            ) : (
              <SpeakerWaveIcon className="h-5 w-5 text-gray-600" />
            )}
          </motion.button>
          <div className="relative w-20 h-2 bg-gray-200/70 rounded-full">
            <div
              className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
              style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
            />
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Volume"
            />
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm rounded-2xl">
          <div className="flex gap-1">
            {[0, 0.2, 0.4].map((d) => (
              <motion.span
                key={d}
                className="w-2 h-2 rounded-full bg-blue-500"
                animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: d }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
