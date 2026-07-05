import { useEffect, useMemo, useRef } from "react";
import { Button } from "../ui/Button";
import type { AudioSettings } from "./audioSettings";
import {
  BACKGROUND_MUSIC_TRACKS,
  SOUND_CUE_SLOTS,
  findBackgroundMusicTrack,
} from "./audioAssets";

type AudioControlPanelProps = {
  audioSettings: AudioSettings;
  onUpdateAudioSettings: (settings: Partial<AudioSettings>) => void;
};

export function AudioControlPanel({
  audioSettings,
  onUpdateAudioSettings,
}: AudioControlPanelProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const selectedTrack = useMemo(
    () => findBackgroundMusicTrack(audioSettings.selectedTrackId),
    [audioSettings.selectedTrackId],
  );

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioSettings.volume;
    }
  }, [audioSettings.volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.src) {
      audio.pause();
      audio.currentTime = 0;
    }
    audio.loop = true;

    if (!selectedTrack.url) {
      audio.removeAttribute("src");
      onUpdateAudioSettings({ musicEnabled: false });
      return;
    }

    audio.src = selectedTrack.url;

    if (!audioSettings.musicEnabled) return;

    const playAttempt = audio.play();
    if (playAttempt) {
      void playAttempt.catch(() => {
        onUpdateAudioSettings({ musicEnabled: false });
      });
    }
  }, [audioSettings.musicEnabled, onUpdateAudioSettings, selectedTrack.url]);

  return (
    <section className="audio-panel">
      <div className="panel-heading">
        <span className="panel-kicker">声音</span>
        <h2>音乐与提示音</h2>
      </div>
      <div className="audio-track-row">
        <label>
          <span>背景音乐</span>
          <select
            value={audioSettings.selectedTrackId}
            onChange={(event) =>
              onUpdateAudioSettings({ selectedTrackId: event.target.value })
            }
          >
            {BACKGROUND_MUSIC_TRACKS.map((track) => (
              <option key={track.id} value={track.id}>
                {track.url ? track.label : `${track.label}（待补充）`}
              </option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          disabled={!selectedTrack.url}
          onClick={() =>
            onUpdateAudioSettings({
              musicEnabled: !audioSettings.musicEnabled,
            })
          }
        >
          {audioSettings.musicEnabled ? "暂停音乐" : "播放音乐"}
        </Button>
      </div>
      <label className="audio-volume-control">
        <span>音量</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={audioSettings.volume}
          onChange={(event) =>
            onUpdateAudioSettings({ volume: Number(event.target.value) })
          }
        />
      </label>
      <p className="muted">
        {audioSettings.cueEnabled ? "提示音已开启" : "提示音已关闭"}
      </p>
      <div className="sound-cue-list" aria-label="提示音槽位">
        {SOUND_CUE_SLOTS.map((cue) => (
          <div className="sound-cue-item" key={cue.id}>
            <strong>{cue.label}</strong>
            <span>{cue.url ? cue.timing : `${cue.timing} / 待补充`}</span>
          </div>
        ))}
      </div>
      <audio ref={audioRef} preload="metadata" />
    </section>
  );
}
