import { Play } from "lucide-react";
import { useAppDispatch } from "@/store/hooks";
import { playSong } from "@/store/slices/playerSlice";
import type { Song } from "@/types/music";

interface SongCardProps {
  song: Song;
}

function formatDuration(duration: number): string {
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function SongCard({ song }: SongCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="group rounded-xl border border-white/10 bg-[var(--surface)] p-3 transition-colors hover:border-[var(--accent)]">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={song.coverUrl}
          alt={`${song.title} cover`}
          className="aspect-square w-full rounded-lg object-cover"
        />
        <button
          type="button"
          onClick={() => dispatch(playSong(song))}
          aria-label={`Play ${song.title}`}
          className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-white opacity-100 shadow-lg transition-transform hover:scale-105 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        >
          <Play className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-2 pt-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold" title={song.title}>
            {song.title}
          </h3>
          <p className="truncate text-sm text-[var(--muted)]">
            {song.artist} · {song.album}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>{song.genre}</span>
          <span>{formatDuration(song.duration)}</span>
        </div>
        {song.tags.length > 0 && (
          <ul aria-label={`${song.title} tags`} className="flex flex-wrap gap-1.5">
            {song.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-white/5 px-2 py-1 text-xs text-[var(--muted)]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
