import { RotateCcw, Trash2 } from "lucide-react";
import { TASK_CATEGORY_LABELS } from "../tasks/taskTypes";
import type { DeleteBuildingMode } from "./cityEngine";
import type { BuildingInstance } from "./cityTypes";

type BuildingListProps = {
  buildings: BuildingInstance[];
  selectedBuildingId: string | null;
  onSelectBuilding: (buildingId: string) => void;
  onDeleteBuilding: (buildingId: string, mode?: DeleteBuildingMode) => void;
};

function formatBuildingLabel(building: BuildingInstance, index: number) {
  const level = building.level === 1 ? "基础" : `Lv.${building.level}`;
  return `${TASK_CATEGORY_LABELS[building.category]} ${level} ${index + 1}`;
}

export function BuildingList({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
  onDeleteBuilding,
}: BuildingListProps) {
  if (buildings.length === 0) {
    return null;
  }

  return (
    <div className="building-list" aria-label="已有建筑清单">
      {buildings.map((building, index) => {
        const label = formatBuildingLabel(building, index);
        const isMergedParent = (building.sourceBuildingIds?.length ?? 0) > 0;

        return (
          <article
            className={`building-list-item ${
              building.id === selectedBuildingId ? "is-active" : ""
            }`}
            key={building.id}
          >
            <button
              type="button"
              className="building-list-main"
              aria-label={`选择建筑：${label}`}
              onClick={() => onSelectBuilding(building.id)}
            >
              <strong>{label}</strong>
              <span>
                X {building.position.x.toFixed(2)} · Z{" "}
                {building.position.z.toFixed(2)}
              </span>
            </button>
            {isMergedParent ? (
              <div className="building-list-merge-actions">
                <button
                  type="button"
                  className="building-list-delete"
                  aria-label={`拆回子建筑：${label}`}
                  title="拆回子建筑"
                  onClick={() => onDeleteBuilding(building.id, "restore-children")}
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  type="button"
                  className="building-list-delete is-danger"
                  aria-label={`删除大建筑和子建筑：${label}`}
                  title="删除大建筑和子建筑"
                  onClick={() => onDeleteBuilding(building.id, "with-children")}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="building-list-delete"
                aria-label={`删除建筑：${label}`}
                title="删除建筑"
                onClick={() => onDeleteBuilding(building.id)}
              >
                <Trash2 size={15} />
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
