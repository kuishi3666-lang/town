import backgroundMusicOneUrl from "../assets/audio/background/1-Audio.ogg?url";
import backgroundMusicTwoUrl from "../assets/audio/background/2-Audio.ogg?url";
import backgroundMusicThreeUrl from "../assets/audio/background/3-Audio.ogg?url";
import backgroundMusicFourUrl from "../assets/audio/background/4-Audio.ogg?url";
import backgroundMusicFiveUrl from "../assets/audio/background/5-Audio.ogg?url";
import backgroundMusicSixUrl from "../assets/audio/background/6-Audio.ogg?url";
import backgroundMusicSevenUrl from "../assets/audio/background/7-Audio.ogg?url";
import backgroundMusicEightUrl from "../assets/audio/background/8-Audio.ogg?url";
import backgroundMusicNineUrl from "../assets/audio/background/9-Audio.ogg?url";
import backgroundMusicTenUrl from "../assets/audio/background/10-Audio.ogg?url";

export type AudioTrackSlot = {
  id: string;
  label: string;
  usage: string;
  url: string | null;
};

export type SoundCueSlot = {
  id: SoundCueId;
  label: string;
  timing: string;
  url: string | null;
};

export type SoundCueId =
  | "focus-start"
  | "focus-complete"
  | "break-complete"
  | "tier-unlocked";

export const BACKGROUND_MUSIC_TRACKS: readonly AudioTrackSlot[] = [
  {
    id: "ambient-1",
    label: "背景音乐 1",
    usage: "完全沉浸 / 日常专注",
    url: backgroundMusicOneUrl,
  },
  {
    id: "ambient-2",
    label: "背景音乐 2",
    usage: "日常专注",
    url: backgroundMusicTwoUrl,
  },
  {
    id: "ambient-3",
    label: "背景音乐 3",
    usage: "深度专注",
    url: backgroundMusicThreeUrl,
  },
  {
    id: "ambient-4",
    label: "背景音乐 4",
    usage: "夜间 / 星空场景",
    url: backgroundMusicFourUrl,
  },
  {
    id: "ambient-5",
    label: "背景音乐 5",
    usage: "短休息",
    url: backgroundMusicFiveUrl,
  },
  {
    id: "ambient-6",
    label: "背景音乐 6",
    usage: "长休息",
    url: backgroundMusicSixUrl,
  },
  {
    id: "ambient-7",
    label: "背景音乐 7",
    usage: "完全沉浸",
    url: backgroundMusicSevenUrl,
  },
  {
    id: "ambient-8",
    label: "背景音乐 8",
    usage: "清晨 / 白天场景",
    url: backgroundMusicEightUrl,
  },
  {
    id: "ambient-9",
    label: "背景音乐 9",
    usage: "傍晚 / 雨天场景",
    url: backgroundMusicNineUrl,
  },
  {
    id: "ambient-10",
    label: "背景音乐 10",
    usage: "备用循环音乐",
    url: backgroundMusicTenUrl,
  },
];

export const SOUND_CUE_SLOTS: readonly SoundCueSlot[] = [
  {
    id: "focus-start",
    label: "专注开始",
    timing: "点击开始后播放",
    url: null,
  },
  {
    id: "focus-complete",
    label: "专注完成",
    timing: "番茄或沉浸完成后播放",
    url: null,
  },
  {
    id: "break-complete",
    label: "休息结束",
    timing: "短休息或长休息结束后播放",
    url: null,
  },
  {
    id: "tier-unlocked",
    label: "沉浸达标",
    timing: "达到 30m / 1h / 2h / 3h 时播放",
    url: null,
  },
];

export function findBackgroundMusicTrack(trackId: string): AudioTrackSlot {
  return (
    BACKGROUND_MUSIC_TRACKS.find((track) => track.id === trackId) ??
    BACKGROUND_MUSIC_TRACKS[0]
  );
}

export function findSoundCueSlot(cueId: SoundCueId): SoundCueSlot | null {
  return SOUND_CUE_SLOTS.find((cue) => cue.id === cueId) ?? null;
}
