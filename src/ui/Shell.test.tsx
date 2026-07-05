import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Shell } from "./Shell";

describe("Shell", () => {
  it("routes topbar archive and settings actions", () => {
    const onOpenArchive = vi.fn();
    const onOpenSettings = vi.fn();

    render(
      <Shell
        left={<div>left</div>}
        center={<div>center</div>}
        right={<div>right</div>}
        onOpenArchive={onOpenArchive}
        onOpenSettings={onOpenSettings}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "城市档案" }));
    fireEvent.click(screen.getByRole("button", { name: "设置" }));

    expect(onOpenArchive).toHaveBeenCalledTimes(1);
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
  });
});
