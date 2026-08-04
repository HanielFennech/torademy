import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAudioStore } from '../../stores/audioStore';

const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds === Infinity) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export function GlobalAudioPlayerV2({ children }) {
  const navigate = useNavigate();
  const {
    currentLesson,
    isPlaying,
    isFullscreen,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    togglePlay,
    handleSkip,
    handleVolumeChange,
    toggleMute,
    handlePlaybackRateChange,
    setIsFullscreen,
    close,
    initAudioListeners
  } = useAudioStore();

  useEffect(() => {
    initAudioListeners();
  }, [initAudioListeners]);

  const goToLesson = () => {
    if (currentLesson?.lessonId) {
      navigate(`/lesson/${currentLesson.lessonId}`);
      setIsFullscreen(false);
    }
  };

  return (
    <>
      {children}

      <AnimatePresence>
        {currentLesson && !isFullscreen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 right-5 z-50 bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl flex items-center gap-3 px-4 py-2 cursor-pointer w-64 max-w-[90vw] hover:shadow-2xl transition-shadow duration-200"
            onClick={() => setIsFullscreen(true)}
          >
            <img src={currentLesson.image} alt={currentLesson.title} className="w-12 h-12 rounded-lg object-cover" />
            <div className="flex-1 flex flex-col">
              <p className="text-sm font-medium line-clamp-1">{currentLesson.title}</p>
              <div className="w-full bg-gray-300 h-1 rounded mt-1">
                <div className="bg-blue-600 h-1 rounded" style={{ width: `${(currentTime/duration)*100 || 0}%` }} />
              </div>
            </div>
            <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="p-2 bg-blue-600 text-white rounded-full">
              {isPlaying ? <Pause size={20}/> : <Play size={20}/>}
            </button>
            <button onClick={(e) => { e.stopPropagation(); close(); }} className="ml-2 p-1 bg-gray-200 rounded-full hover:bg-gray-300">
              <X size={16}/>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFullscreen && currentLesson && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 120 }}
            className="fixed inset-0 bg-white z-50 flex flex-col p-5"
          >
            <div className="flex justify-between items-center mb-3">
              <button onClick={() => setIsFullscreen(false)}><X size={26}/></button>
              <button onClick={goToLesson} className="flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200">
                <ArrowLeft size={16}/> Retour au cours
              </button>
            </div>

            <img src={currentLesson.image} alt={currentLesson.title} className="w-48 h-48 mx-auto rounded-2xl shadow-md object-cover" />
            <h2 className="text-lg font-bold text-center mt-4">{currentLesson.title}</h2>

            <div className="mt-6 w-full flex justify-center gap-3">
              <button onClick={() => handleSkip(-10)} className="p-2 bg-gray-100 rounded-full font-medium text-sm hover:bg-gray-200">-10s</button>
              <button onClick={togglePlay} className="p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition">
                {isPlaying ? <Pause size={40}/> : <Play size={40}/>}
              </button>
              <button onClick={() => handleSkip(10)} className="p-2 bg-gray-100 rounded-full font-medium text-sm hover:bg-gray-200">+10s</button>
            </div>

            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime || 0}
              onChange={(e) => useAudioStore.getState().audio.currentTime = parseFloat(e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg mt-4 accent-blue-600 cursor-pointer"
            />

            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            <div className="flex justify-center gap-6 mt-6">
              <select
                value={playbackRate}
                onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
                className="p-2 border rounded-lg bg-white"
              >
                <option value={0.5}>0.5x</option>
                <option value={1}>1x (Normal)</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>

              <div className="flex items-center gap-2">
                <button onClick={toggleMute} className="p-2 text-gray-600 rounded-full hover:bg-gray-100">
                  {isMuted || volume === 0 ? <X size={20}/> : <span role="img" aria-label="volume">🔊</span>}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="h-2 bg-gray-200 rounded-lg cursor-pointer accent-blue-600 w-24"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
