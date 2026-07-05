import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioControlPanel } from "./AudioControlPanel";

describe("AudioControlPanel", () => {
  it("updates controlled background music settings", () => {
    const onUpdateAudioSettings = vi.fn();

    render(
      <AudioControlPanel
        audioSettings={{
          selectedTrackId: "ambient-1",
          volume: 0.42,
          musicEnabled: false,
          cueEnabled: true,
        }}
        onUpdateAudioSettings={onUpdateAudioSettings}
      />,
    );

    fireEvent.change(screen.getByLabelText("背景音乐"), {
      target: { value: "ambient-3" },
    });
    fireEvent.change(screen.getByLabelText("音量"), {
      target: { value: "0.55" },
    });
    fireEvent.click(screen.getByRole("button", { name: "播放音乐" }));

    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(1, {
      selectedTrackId: "ambient-3",
    });
    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(2, {
      volume: 0.55,
    });
    expect(onUpdateAudioSettings).toHaveBeenNthCalledWith(3, {
      musicEnabled: true,
    });
  });
});
