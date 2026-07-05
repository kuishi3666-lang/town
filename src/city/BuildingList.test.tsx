import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { BuildingInstance } from "./cityTypes";
import { BuildingList } from "./BuildingList";

const buildings: BuildingInstance[] = [
  {
    id: "building-1",
    buildingKey: "study-book-house",
    category: "study",
    level: 1,
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-04T09:25:00.000Z",
    sourceRewardIds: ["reward-1"],
  },
  {
    id: "building-2",
    buildingKey: "bookshop",
    category: "reading",
    level: 2,
    position: { x: 1.26, y: 0, z: 0 },
    rotationY: 0,
    scale: 1,
    createdAt: "2026-07-04T10:25:00.000Z",
    sourceRewardIds: ["reward-2", "reward-3", "reward-4"],
  },
];

describe("BuildingList", () => {
  it("lets users select and delete any existing building", () => {
    const onSelectBuilding = vi.fn();
    const onDeleteBuilding = vi.fn();

    render(
      <BuildingList
        buildings={buildings}
        selectedBuildingId="building-1"
        onSelectBuilding={onSelectBuilding}
        onDeleteBuilding={onDeleteBuilding}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "选择建筑：阅读 Lv.2 2" }));
    fireEvent.click(screen.getByRole("button", { name: "删除建筑：阅读 Lv.2 2" }));

    expect(onSelectBuilding).toHaveBeenCalledWith("building-2");
    expect(onDeleteBuilding).toHaveBeenCalledWith("building-2");
  });

  it("lets users restore or remove child buildings from a merged parent", () => {
    const onSelectBuilding = vi.fn();
    const onDeleteBuilding = vi.fn();
    const mergedBuilding: BuildingInstance = {
      ...buildings[1],
      id: "upgrade-1",
      sourceBuildingIds: ["building-1", "building-2", "building-3"],
    };

    render(
      <BuildingList
        buildings={[mergedBuilding]}
        selectedBuildingId="upgrade-1"
        onSelectBuilding={onSelectBuilding}
        onDeleteBuilding={onDeleteBuilding}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "拆回子建筑：阅读 Lv.2 1" }));
    fireEvent.click(
      screen.getByRole("button", { name: "删除大建筑和子建筑：阅读 Lv.2 1" }),
    );

    expect(onDeleteBuilding).toHaveBeenNthCalledWith(
      1,
      "upgrade-1",
      "restore-children",
    );
    expect(onDeleteBuilding).toHaveBeenNthCalledWith(
      2,
      "upgrade-1",
      "with-children",
    );
  });
});
