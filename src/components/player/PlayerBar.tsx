"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setPlaying, setVolume, toggleMute, togglePlay } from "@/store/slices/playerSlice";
import { audioService } from "@/services/audioService";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function PlayerBar() {
  const dispatch = useAppDispatch();
  const { currentSong, isPlaying, volume, isMuted } = useAppSelector(
    (state) => state.player
  );
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    audioService.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  useEffect(() => {
    const unsubscribeTime = audioService.onTimeUpdate((time) => {
      setCurrentTime(time);
    });
    const unsubscribeDuration = audioService.onLoadedMetadata((dur) => {
      setDuration(dur);
    });
    const unsubscribeEnded = audioService.onEnded(() => {
      dispatch(setPlaying(false));
      setCurrentTime(0);
    });

    return () => {
      unsubscribeTime();
      unsubscribeDuration();
      unsubscribeEnded();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!currentSong) return;

    if (isPlaying) {
      audioService.play(currentSong.streamUrl).catch(() => {
        dispatch(setPlaying(false));
      });
    } else {
      audioService.pause();
    }
  }, [currentSong, isPlaying, dispatch]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    audioService.seek(nextTime);
  };

  return (
    <footer className="h-20 shrink-0 border-t border-white/10 bg-[var(--surface)] px-6 flex items-center justify-between gap-4">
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
      </div>

      <div className="flex flex-[1.5] flex-col items-center gap-1.5 max-w-md">
        <button
          type="button"
          onClick={() => dispatch(togglePlay())}
          disabled={!currentSong}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-white disabled:opacity-40"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </button>

        <div className="flex w-full items-center gap-2 text-xs text-[var(--muted)]">
          <span className="w-9 text-right tabular-nums">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={1}
            value={currentTime}
            onChange={handleSeek}
            disabled={!currentSong}
            aria-label="Seek"
            className="h-1 flex-1 accent-[var(--accent)] disabled:opacity-40"
          />
          <span className="w-9 tabular-nums">
            {formatTime(duration || currentSong?.duration || 0)}
          </span>
        </div>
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