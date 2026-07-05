import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CityArchive } from "./cityArchive";
import { CityArchiveDrawer } from "./CityArchiveDrawer";

const archive: CityArchive = {
  summary: {
    totalFocusCount: 2,
    totalFocusMinutes: 55,
    totalBreakMinutes: 5,
    activeDayCount: 2,
    visibleBuildingCount: 2,
    completedTaskCount: 1,
    rewardCount: 2,
  },
  buildingCatalog: [
    {
      id: "study-1",
      category: "study",
      level: 1,
      label: "学习 Lv.1",
      count: 1,
      sourceFocusCount: 1,
      latestCreatedAt: "2026-07-04T09:25:00.000Z",
    },
  ],
  topCategories: [
    {
      category: "study",
      categoryLabel: "学习",
      minutes: 25,
      ratio: 1,
    },
  ],
};

describe("CityArchiveDrawer", () => {
  it("shows archive overview, catalog, and data actions", () => {
    const onClose = vi.fn();
    const onExportData = vi.fn();

    render(
      <CityArchiveDrawer
        open
        archive={archive}
        weekFocusMinutes={55}
        reviewCompletionRatio={0.5}
        onClose={onClose}
        onExportData={onExportData}
      />,
    );

    expect(screen.getByRole("dialog", { name: "城市档案" })).toBeTruthy();
    expect(screen.getByText("长期成果")).toBeTruthy();
    expect(screen.getByText("总专注")).toBeTruthy();
    expect(screen.getAllByText("55").length).toBeGreaterThan(0);
    expect(screen.getByText("建筑图鉴")).toBeTruthy();
    expect(screen.getByText("学习 Lv.1")).toBeTruthy();
    expect(screen.getByText("× 1")).toBeTruthy();
    expect(screen.getByText("本周复盘率")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "导出数据" }));
    fireEvent.click(screen.getByRole("button", { name: "关闭档案" }));

    expect(onExportData).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not render when closed", () => {
    const { container } = render(
      <CityArchiveDrawer
        open={false}
        archive={archive}
        weekFocusMinutes={55}
        reviewCompletionRatio={0.5}
        onClose={vi.fn()}
        onExportData={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });
});
