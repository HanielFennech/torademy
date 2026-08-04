// GlobalAudioProvider.jsx
// Implémente A (Wavesurfer), B (Slide-up fullscreen), C (MediaSession API)
// Version optimisée et prête à connecter à ton AudioPlayer existant

import React, { createContext, useContext, useRef, useState, useEffect } from "react";
import WaveSurfer from "wavesurfer.js";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, X } from "lucide-react";

const GlobalAudioContext = createContext();
export const useGlobalAudio = () => useContext(GlobalAudioContext);

export function GlobalAudioProvider({ children }) {
  const audio = useRef(new Audio());
  const wavesurfer = useRef(null);
  const containerRef = useRef(null);

  const [currentLesson, setCurrentLesson] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);

  // Init Wavesurfer
  useEffect(() => {
    if (!containerRef.current) return;

    wavesurfer.current = WaveSurfer.create({
      container: containerRef.current,
      height: 50,
      barWidth: 2,
      barRadius: 2,
      responsive: true,
      normalize: true,
      waveColor: "#d4d4d8",
      progressColor: "#3b82f6",
    });

    return () => wavesurfer.current?.destroy();
  }, []);

  // Load new lesson
  const playLesson = async ({ title, url, image, lessonId }) => {
    setCurrentLesson({ title, url, image, lessonId });

    audio.current.src = url;
    await audio.current.play();
    setIsPlaying(true);

    wavesurfer.current.load(url);
  };

  // Sync progress
  useEffect(() => {
    const onTime = () => setProgress(audio.current.currentTime / audio.current.duration || 0);
    audio.current.addEventListener("timeupdate", onTime);
    return () => audio.current.removeEventListener("timeupdate", onTime);
  }, []);

  // Play/pause
  const togglePlay = async () => {
    if (!currentLesson) return;

    if (isPlaying) {
      audio.current.pause();
      setIsPlaying(false);
    } else {
      await audio.current.play();
      setIsPlaying(true);
    }
  };

  // Close mini-player
  const close = () => {
    audio.current.pause();
    setIsPlaying(false);
    setCurrentLesson(null);
  };

  // === MEDIA SESSION API (C) ===
  useEffect(() => {
    if (!currentLesson || !("mediaSession" in navigator)) return;

    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: currentLesson.title,
      artist: "Torademy",
      artwork: [{ src: currentLesson.image, sizes: "512x512", type: "image/png" }],
    });

    navigator.mediaSession.setActionHandler("play", () => togglePlay());
    navigator.mediaSession.setActionHandler("pause", () => togglePlay());
    navigator.mediaSession.setActionHandler("seekforward", () => (audio.current.currentTime += 15));
    navigator.mediaSession.setActionHandler("seekbackward", () => (audio.current.currentTime -= 15));
  }, [currentLesson, isPlaying]);

  return (
    <GlobalAudioContext.Provider
      value={{ playLesson, togglePlay, isPlaying, currentLesson, setIsFullscreen }}
    >
      {children}

      {/* === MINI-PLAYER (toujours visible si un cours joue) === */}
      <AnimatePresence>
        {currentLesson && !isFullscreen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-white shadow-xl border-t p-3 flex items-center gap-3 cursor-pointer"
            onClick={() => setIsFullscreen(true)}
          >
            <img src={currentLesson.image} className="w-12 h-12 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="text-sm font-medium line-clamp-1">{currentLesson.title}</p>
              <div className="w-full bg-gray-200 h-1 rounded mt-1">
                <div className="bg-blue-600 h-1 rounded" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className="p-2 bg-blue-600 text-white rounded-full"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === FULLSCREEN PLAYER (B) === */}
      <AnimatePresence>
        {isFullscreen && currentLesson && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 120 }}
            className="fixed inset-0 bg-white z-50 flex flex-col p-5"
          >
            <button className="ml-auto mb-3" onClick={() => setIsFullscreen(false)}>
              <X size={26} />
            </button>

            <img
              src={currentLesson.image}
              className="w-48 h-48 mx-auto rounded-2xl shadow-md object-cover"
            />

            <h2 className="text-lg font-bold text-center mt-4">{currentLesson.title}</h2>

            {/* Waveform (A) */}
            <div ref={containerRef} className="mt-6 w-full" />

            <button
              onClick={togglePlay}
              className="mx-auto mt-6 p-4 bg-blue-600 text-white rounded-full shadow-lg"
            >
              {isPlaying ? <Pause size={40} /> : <Play size={40} />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </GlobalAudioContext.Provider>
  );
}
