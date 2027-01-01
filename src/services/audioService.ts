
let audioInstance: HTMLAudioElement | null = null;

function getAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (!audioInstance) {
    audioInstance = new Audio();
  }

  return audioInstance;
}

export const audioService = {
  play(streamUrl: string) {
    const audio = getAudio();
    if (!audio) return Promise.resolve();

    if (audio.src !== streamUrl) {
      audio.pause();
      audio.src = streamUrl;
      audio.load();
    }

    return audio.play();
  },

  pause() {
    const audio = getAudio();
    if (!audio) return;

    audio.pause();
  },

  setVolume(volume: number) {
    const audio = getAudio();
    if (!audio) return;

    audio.volume = volume;
  },
  seek(time: number) {
    const audio = getAudio();
    if (!audio) return;

    audio.currentTime = time;
  },

  onTimeUpdate(callback: (currentTime: number) => void) {
    const audio = getAudio();
    if (!audio) return () => {};

    const handler = () => callback(audio.currentTime);
    audio.addEventListener("timeupdate", handler);
    return () => audio.removeEventListener("timeupdate", handler);
  },

  onLoadedMetadata(callback: (duration: number) => void) {
    const audio = getAudio();
    if (!audio) return () => {};

    const handler = () => callback(audio.duration || 0);
    audio.addEventListener("loadedmetadata", handler);
    return () => audio.removeEventListener("loadedmetadata", handler);
  },

  onEnded(callback: () => void) {
    const audio = getAudio();
    if (!audio) return () => {};

    audio.addEventListener("ended", callback);
    return () => audio.removeEventListener("ended", callback);
  },
};