import { create } from 'zustand';

export const useAudioStore = create((set, get) => ({
  audio: typeof window !== 'undefined' ? new Audio() : null,
  currentLesson: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isMuted: false,
  playbackRate: 1,
  isFullscreen: false,
  lessonStartedMap: {},

  playLesson: async ({ title, url, image, lessonId, incrementCounter }) => {
    if (!url) return;

    const { audio, lessonStartedMap } = get();
    if (!audio) return;

    set({
      currentLesson: { title, url, image, lessonId },
      lessonStartedMap: { ...lessonStartedMap, [lessonId]: false }
    });

    audio.src = url;
    audio.volume = get().volume;
    audio.playbackRate = get().playbackRate;

    const onLoaded = async () => {
      audio.removeEventListener('loadedmetadata', onLoaded);

      const savedPos = parseFloat(localStorage.getItem(`audio_pos_${lessonId}`));
      if (!isNaN(savedPos) && savedPos > 0) {
        audio.currentTime = savedPos;
      }

      try {
        await audio.play();
        set({ isPlaying: true });

        const currentMap = get().lessonStartedMap;
        if (!currentMap[lessonId] && incrementCounter) {
          try {
            await incrementCounter('listen');
            set({ lessonStartedMap: { ...currentMap, [lessonId]: true } });
          } catch (err) {
            console.warn('Stats error:', err);
          }
        }
      } catch (err) {
        console.warn('Autoplay blocked:', err);
        set({ isPlaying: false });
      }
    };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.load();
  },

  togglePlay: async () => {
    const { audio, isPlaying } = get();
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      set({ isPlaying: false });
    } else {
      try {
        await audio.play();
        set({ isPlaying: true });
      } catch (err) {
        console.warn('Play error:', err);
        set({ isPlaying: false });
      }
    }
  },

  handleSkip: (seconds) => {
    const { audio } = get();
    if (audio) audio.currentTime += seconds;
  },

  handleVolumeChange: (v) => {
    const { audio } = get();
    if (audio) {
      audio.volume = v;
      set({ volume: v, isMuted: v === 0 });
    }
  },

  toggleMute: () => {
    const { audio, isMuted } = get();
    if (audio) {
      audio.muted = !isMuted;
      set({ isMuted: !isMuted });
    }
  },

  handlePlaybackRateChange: (rate) => {
    const { audio } = get();
    if (audio) {
      audio.playbackRate = rate;
      set({ playbackRate: rate });
    }
  },

  setIsFullscreen: (value) => set({ isFullscreen: value }),

  close: () => {
    const { audio } = get();
    if (audio) audio.pause();
    set({
      isPlaying: false,
      currentLesson: null,
      isFullscreen: false
    });
  },

  initAudioListeners: () => {
    const { audio } = get();
    if (!audio) return;

    audio.addEventListener('timeupdate', () => {
      const currentLesson = get().currentLesson;
      set({
        currentTime: audio.currentTime,
        duration: audio.duration || 0
      });
      if (currentLesson?.lessonId) {
        localStorage.setItem(`audio_pos_${currentLesson.lessonId}`, audio.currentTime);
      }
    });

    audio.addEventListener('ended', () => {
      set({ isPlaying: false });
    });
  }
}));
