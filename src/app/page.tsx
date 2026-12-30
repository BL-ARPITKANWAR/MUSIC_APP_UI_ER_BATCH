"use client";

import { useEffect, useState } from "react";
import { SongCard } from "@/components/music/SongCard";
import { fetchSongs } from "@/services/api";
import type { Song } from "@/types/music";

export default function HomePage() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    fetchSongs()
      .then((fetchedSongs) => {
        if (isCurrent) {
          setSongs(fetchedSongs);
          setError(null);
        }
      })
      .catch((fetchError: unknown) => {
        if (isCurrent) {
          const details =
            fetchError instanceof Error ? ` ${fetchError.message}` : "";
          setError(
            `Unable to load songs.${details} Make sure JSON Server is running with npm run server.`
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-sm font-medium text-[var(--accent)]">Your music</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome to PulseStream
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Find a track for every moment.
        </p>
      </section>

      <section aria-labelledby="songs-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="songs-heading" className="text-lg font-semibold">
            All songs
          </h2>
          {!isLoading && !error && (
            <p className="text-sm text-[var(--muted)]">
              {songs.length} {songs.length === 1 ? "song" : "songs"}
            </p>
          )}
        </div>

        {isLoading ? (
          <p role="status" className="text-sm text-[var(--muted)]">
            Loading songs...
          </p>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300"
          >
            {error}
          </p>
        ) : songs.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
            No songs are available yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {songs.map((song) => (
              <SongCard key={song.id} song={song} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
