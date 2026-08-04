import { useRef, useState, useEffect, useCallback } from 'react';

export function useAudioPlayer(url) {
  const audioRef = useRef(null);
  const isMountedRef = useRef(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Reset audio state when URL changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setError(null);
      setIsLoading(true);
    }
  }, [url]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleCanPlay = () => {
      if (isMountedRef.current) {
        setError(null);
        setDuration(audio.duration);
        setIsLoading(false);
      }
    };

    const handleTimeUpdate = () => {
      if (isMountedRef.current) {
        setCurrentTime(audio.currentTime);
      }
    };

    const handleEnded = () => {
      if (isMountedRef.current) {
        setIsPlaying(false);
        setCurrentTime(0);
        audio.currentTime = 0;
      }
    };

    const handleError = (e) => {
      if (isMountedRef.current) {
        const errorMessage = e.target.error ? 
          `Error loading audio: ${e.target.error.code} - ${e.target.error.message}` :
          'Error loading audio file';
        console.error('Audio error:', errorMessage);
        setError(errorMessage);
        setIsPlaying(false);
        setIsLoading(false);
      }
    };

    const handleVolumeChange = () => {
      if (isMountedRef.current) {
        setVolume(audio.volume);
        setIsMuted(audio.muted);
      }
    };

    const handleLoadStart = () => {
      if (isMountedRef.current) {
        setIsLoading(true);
      }
    };

    const handleLoadedData = () => {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    };

    const handlePlay = () => {
      if (isMountedRef.current) {
        setIsPlaying(true);
      }
    };

    const handlePause = () => {
      if (isMountedRef.current) {
        setIsPlaying(false);
      }
    };
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('volumechange', handleVolumeChange);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    
    // Set initial volume and playback rate
    audio.volume = volume;
    audio.playbackRate = playbackRate;
    
    return () => {
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('volumechange', handleVolumeChange);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [volume, playbackRate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handlePlayPause = useCallback(async () => {
    if (!audioRef.current || isLoading) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        if (isMountedRef.current) {
          setIsPlaying(false);
        }
      } else {
        // Check if the audio element is still in the document
        if (document.contains(audioRef.current)) {
          await audioRef.current.play();
          if (isMountedRef.current) {
            setIsPlaying(true);
            setError(null);
          }
        } else {
          throw new Error('Audio element is no longer in the document');
        }
      }
    } catch (error) {
      console.error('Playback error:', error);
      if (isMountedRef.current) {
        // Detect NotAllowedError (autoplay policy)
        if (error.name === 'NotAllowedError' || error.message.includes('not allowed')) {
          setError('Veuillez cliquer à nouveau sur le bouton de lecture pour démarrer l\'audio.');
        } else if (error.name === 'NotSupportedError') {
          setError('Format audio non supporté par votre navigateur.');
        } else {
          setError(`Erreur de lecture : ${error.message}`);
        }
        setIsPlaying(false);
      }
    }
  }, [isPlaying, isLoading]);

  const handleSeek = useCallback((e) => {
    if (!audioRef.current || isLoading) return;
    const time = parseFloat(e.target.value);
    audioRef.current.currentTime = time;
    if (isMountedRef.current) {
      setCurrentTime(time);
    }
  }, [isLoading]);

  const handleVolumeChange = useCallback((e) => {
    if (!audioRef.current) return;
    const newVolume = parseFloat(e.target.value);
    audioRef.current.volume = newVolume;
    if (isMountedRef.current) {
      setVolume(newVolume);
      if (newVolume > 0) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const newMuted = !audioRef.current.muted;
    audioRef.current.muted = newMuted;
    if (isMountedRef.current) {
      setIsMuted(newMuted);
    }
  }, []);

  const handleSkip = useCallback((seconds) => {
    if (!audioRef.current || isLoading) return;
    const newTime = audioRef.current.currentTime + seconds;
    audioRef.current.currentTime = Math.max(0, Math.min(newTime, duration));
  }, [duration, isLoading]);

  const handlePlaybackRateChange = useCallback((rate) => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = rate;
    if (isMountedRef.current) {
      setPlaybackRate(rate);
    }
  }, []);

  const formatTime = useCallback((time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  return {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    error,
    isLoading,
    handlePlayPause,
    handleSeek,
    handleVolumeChange,
    toggleMute,
    handleSkip,
    handlePlaybackRateChange,
    formatTime
  };
}