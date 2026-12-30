import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { PlayerBar } from "@/components/player/PlayerBar";
import { SongCard } from "@/components/music/SongCard";
import { makeStore } from "@/store/store";
import { playSong } from "@/store/slices/playerSlice";
import type { Song } from "@/types/music";

const sampleSong: Song = {
  id: "song-1",
  title: "Midnight Horizon",
  artistId: "artist-1",
  artist: "Aurora Echo",
  albumId: "album-1",
  album: "Neon Skies",
  genre: "Electronic",
  tags: ["Focus"],
  year: 2025,
  duration: 215,
  coverUrl: "https://picsum.photos/seed/song1/400/400",
  streamUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  playCount: 0,
  lastPlayed: null,
};

const mockPlay = jest.fn();
const mockPause = jest.fn();

beforeEach(() => {
  mockPlay.mockReset().mockResolvedValue(undefined);
  mockPause.mockReset();
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    configurable: true,
    value: mockPlay,
  });
  Object.defineProperty(HTMLMediaElement.prototype, "pause", {
    configurable: true,
    value: mockPause,
  });
});

describe("PlayerBar", () => {
  it("plays the selected SongCard track through the existing audio element", async () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <SongCard song={sampleSong} />
        <PlayerBar />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Play Midnight Horizon" }));

    await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1));
    expect(store.getState().player.currentSong).toEqual(sampleSong);
    expect(store.getState().player.isPlaying).toBe(true);
    expect(screen.getAllByText("Midnight Horizon")).toHaveLength(2);
    expect(screen.getByText("Aurora Echo")).toBeInTheDocument();

    const audio = container.querySelector("audio");
    expect(audio).toHaveAttribute("src", sampleSong.streamUrl);
    expect(audio).not.toHaveAttribute("crossorigin");
  });

  it("pauses and resumes playback from the PlayerBar controls", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <PlayerBar />
      </Provider>
    );

    act(() => store.dispatch(playSong(sampleSong)));
    await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    await waitFor(() => expect(mockPause).toHaveBeenCalledTimes(1));
    expect(store.getState().player.isPlaying).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(2));
    expect(store.getState().player.isPlaying).toBe(true);
  });

  it("shows a playback error and resets the Redux playing state when play is rejected", async () => {
    const store = makeStore();
    mockPlay.mockRejectedValueOnce(new Error("NotAllowedError"));

    render(
      <Provider store={store}>
        <PlayerBar />
      </Provider>
    );

    act(() => store.dispatch(playSong(sampleSong)));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Audio playback failed: NotAllowedError"
    );
    expect(store.getState().player.isPlaying).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(store.getState().player.isPlaying).toBe(true);
  });

  it("reports audio element load errors", async () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <PlayerBar />
      </Provider>
    );

    act(() => store.dispatch(playSong(sampleSong)));
    await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1));
    const audio = container.querySelector("audio");
    if (!audio) throw new Error("Expected PlayerBar to render an audio element.");
    fireEvent.error(audio);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to play this song. Check your connection and try again."
    );
    expect(store.getState().player.isPlaying).toBe(false);
  });
});
