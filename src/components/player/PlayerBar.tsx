"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setPlaying, setVolume, toggleMute, togglePlay } from "@/store/slices/playerSlice";

function formatPlaybackError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";

  return message
    ? `Audio playback failed: ${message}`
    : "Unable to play this song. Check your connection and try again.";
}

export function PlayerBar() {
  const dispatch = useAppDispatch();
  const { currentSong, isPlaying, volume, isMuted } = useAppSelector(
    (state) => state.player
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playbackError, setPlaybackError] = useState<{
    songId: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (audio.src !== currentSong.streamUrl) {
      audio.src = currentSong.streamUrl;
    }

    if (isPlaying) {
      audio.play().catch((error: unknown) => {
        setPlaybackError({
          songId: currentSong.id,
          message: formatPlaybackError(error),
        });
        dispatch(setPlaying(false));
      });
    } else {
      audio.pause();
    }
  }, [currentSong, isPlaying, dispatch]);

  return (
    <footer className="h-20 shrink-0 border-t border-white/10 bg-[var(--surface)] px-6 flex items-center justify-between gap-4">
      <audio
        ref={audioRef}
        onError={(event) => {
          if (!currentSong) return;
          setPlaybackError({
            songId: currentSong.id,
            message: formatPlaybackError(event.currentTarget.error?.message),
          });
          dispatch(setPlaying(false));
        }}
      />

      <div className="min-w-0 flex-1">
        {currentSong ? (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentSong.coverUrl}
              alt={currentSong.title}
              className="h-12 w-12 rounded-md object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {currentSong.title}
              </p>
              <p className="truncate text-xs text-[var(--muted)]">
                {currentSong.artist}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Select a song to start listening
          </p>
        )}
        {playbackError &&
          playbackError.songId === currentSong?.id &&
          !isPlaying && (
          <p role="alert" className="truncate text-xs text-red-400">
            {playbackError.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setPlaybackError(null);
            dispatch(togglePlay());
          }}
          disabled={!currentSong}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-white disabled:opacity-40"
        >
          {isPlaying ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5" />
          )}
        </button>
      </div>

      <div className="flex flex-1 items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => dispatch(toggleMute())}
          aria-label={isMuted ? "Unmute" : "Mute"}
          className="p-1.5 text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          onChange={(e) => dispatch(setVolume(Number(e.target.value)))}
          aria-label="Volume"
          className="w-24 accent-[var(--accent)]"
        />
      </div>
    </footer>
  );
}