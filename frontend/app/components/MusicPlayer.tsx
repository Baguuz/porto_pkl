"use client";

import { useState, useEffect, useRef } from "react";

type Track = {
  id: number;
  title: string;
  artist?: string | null;
  duration?: string | null;
  file_url: string;
  cover_image_url?: string | null;
};

export function MusicPlayer() {
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetchMusics();
  }, []);

  async function fetchMusics(retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        console.log(`[MusicPlayer] Fetching music from: ${baseUrl}/api/musics?is_published=1 (Attempt ${i + 1}/${retries})`);

        const res = await fetch(`${baseUrl}/api/musics?is_published=1`);

        if (!res.ok) {
          console.error(`[MusicPlayer] Fetch failed with status: ${res.status}`);
          if (i === retries - 1) {
            console.error(`[MusicPlayer] Failed after ${retries} attempts`);
            setLoading(false);
            return;
          }
          // Wait before retry with exponential backoff
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
          continue;
        }

        const data = await res.json();
        const publishedMusics = Array.isArray(data)
          ? data.filter((m: any) => m.is_published !== false)
          : [];

        console.log(`[MusicPlayer] Successfully fetched ${publishedMusics.length} published music(s)`);
        setTracks(publishedMusics);

        if (publishedMusics.length > 0 && audioRef.current) {
          audioRef.current.src = publishedMusics[0].file_url;
        }

        setLoading(false);
        return; // Success, exit function
      } catch (error: any) {
        console.error(`[MusicPlayer] Error on attempt ${i + 1}:`, {
          name: error.name,
          message: error.message,
          stack: error.stack
        });

        if (i === retries - 1) {
          console.error("[MusicPlayer] Failed to fetch musics after all retries");
          setLoading(false);
        } else {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    }
  }

  useEffect(() => {
    if (tracks.length > 0 && audioRef.current && tracks[currentTrack]) {
      audioRef.current.src = tracks[currentTrack].file_url;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentTrack, tracks, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handlePrevious = () => {
    if (tracks.length === 0) return;
    setCurrentTrack((prev) => (prev > 0 ? prev - 1 : tracks.length - 1));
    setIsPlaying(true);
  };

  const handleNext = () => {
    if (tracks.length === 0) return;
    setCurrentTrack((prev) => (prev < tracks.length - 1 ? prev + 1 : 0));
    setIsPlaying(true);
  };

  const handleTrackSelect = (index: number) => {
    setCurrentTrack(index);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    // Can be used for progress bar if needed
  };

  const handleEnded = () => {
    handleNext();
  };

  if (loading) {
    return (
      <aside className="fixed top-0 right-0 h-screen w-80 glass-card p-4 backdrop-blur-xl z-[99] border-l border-white/10 overflow-y-auto">
        <div className="flex items-center justify-center h-full">
          <p className="text-xs text-white/60 pixel-text">Loading music...</p>
        </div>
      </aside>
    );
  }

  if (tracks.length === 0) {
    return null; // Don't show player if no tracks
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-[99] lg:hidden">
        <button
          onClick={() => setIsMinimized(false)}
          className="glass-card p-4 hover:bg-white/10 transition-all"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <aside className="fixed top-0 right-0 h-screen w-80 glass-card p-4 backdrop-blur-xl z-[99] border-l border-white/10 overflow-y-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10 sticky top-0 bg-black/20 backdrop-blur-sm -m-4 mb-4 p-4">
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 hover:bg-white/10 rounded transition-colors"
          >
            <svg className="w-3.5 h-3.5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <button className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <svg className="w-3.5 h-3.5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
          <button className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <svg className="w-3.5 h-3.5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMinimized(true)}
          className="lg:hidden p-1.5 hover:bg-white/10 rounded transition-colors"
        >
          <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />

      {/* Track List */}
      <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
        {tracks.map((track, index) => (
          <button
            key={track.id}
            onClick={() => handleTrackSelect(index)}
            className={`w-full flex items-center gap-3 p-2 rounded transition-all ${index === currentTrack
                ? 'bg-white/10 border border-white/20'
                : 'hover:bg-white/5'
              }`}
          >
            <div className="w-12 h-12 bg-black/50 border border-white/10 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
              {track.cover_image_url ? (
                <img src={track.cover_image_url} alt={track.title} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-white/40 font-light">♪</span>
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-light text-white truncate">{track.title}</p>
              <p className="text-xs text-white/50 truncate">
                {track.artist || "Unknown Artist"} {track.duration ? `• ${track.duration}` : ""}
              </p>
            </div>
            {index === currentTrack && isPlaying && (
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            )}
          </button>
        ))}
      </div>

      {/* Current Track Display */}
      <div className="mb-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 bg-black/50 border border-white/10 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
            {tracks[currentTrack]?.cover_image_url ? (
              <img
                src={tracks[currentTrack].cover_image_url}
                alt={tracks[currentTrack].title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-lg text-white/40 font-light">♪</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-light text-white truncate">{tracks[currentTrack]?.title || "No Track"}</p>
            <p className="text-xs text-white/50 font-light pixel-text mt-0.5">
              {tracks[currentTrack]?.artist || "Unknown Artist"}
            </p>
          </div>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handlePrevious}
          className="p-2 hover:bg-white/10 rounded transition-colors"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
          </svg>
        </button>

        <button
          onClick={handlePlayPause}
          className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all border border-white/20"
        >
          {isPlaying ? (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </button>

        <button
          onClick={handleNext}
          className="p-2 hover:bg-white/10 rounded transition-colors"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

