export type AudioSettings = {
  selectedTrackId: string;
  volume: number;
  musicEnabled: boolean;
  cueEnabled: boolean;
};

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  selectedTrackId: "ambient-1",
  volume: 0.42,
  musicEnabled: false,
  cueEnabled: true,
};

function clampVolume(value: number | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_AUDIO_SETTINGS.volume;
  }

  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function normalizeAudioSettings(
  settings: Partial<AudioSettings> | undefined,
): AudioSettings {
  return {
    selectedTrackId:
      typeof settings?.selectedTrackId === "string" &&
      settings.selectedTrackId.trim()
        ? settings.selectedTrackId
        : DEFAULT_AUDIO_SETTINGS.selectedTrackId,
    volume: clampVolume(settings?.volume),
    musicEnabled: settings?.musicEnabled ?? DEFAULT_AUDIO_SETTINGS.musicEnabled,
    cueEnabled: settings?.cueEnabled ?? DEFAULT_AUDIO_SETTINGS.cueEnabled,
  };
}
