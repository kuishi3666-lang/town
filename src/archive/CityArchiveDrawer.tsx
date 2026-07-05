import type { CityArchive } from "./cityArchive";
import { Button } from "../ui/Button";

type CityArchiveDrawerProps = {
  open: boolean;
  archive: CityArchive;
  weekFocusMinutes: number;
  reviewCompletionRatio: number;
  onClose: () => void;
  onExportData: () => void;
};

function formatPercent(ratio: number) {
  return `${Math.round(ratio * 100)}%`;
}

function formatDateTime(value: string | null) {
  if (!value) return "暂无记录";
  const date = new Date(value);
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${month}/${day}`;
}

export function CityArchiveDrawer({
  open,
  archive,
  weekFocusMinutes,
  reviewCompletionRatio,
  onClose,
  onExportData,
}: CityArchiveDrawerProps) {
  if (!open) return null;

  return (
    <div className="archive-drawer-backdrop">
      <aside
        className="archive-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="城市档案"
      >
        <div className="archive-drawer-heading">
          <div className="panel-heading">
            <span className="panel-kicker">城市档案</span>
            <h2>长期成果</h2>
          </div>
          <Button type="button" variant="ghost" onClick={onClose}>
            关闭档案
          </Button>
        </div>

        <div className="archive-summary-grid" aria-label="长期成果总览">
          <div>
            <span>总专注</span>
            <strong>{archive.summary.totalFocusMinutes}</strong>
            <small>{archive.summary.totalFocusCount} 轮</small>
          </div>
          <div>
            <span>活跃天数</span>
            <strong>{archive.summary.activeDayCount}</strong>
            <small>有完成记录</small>
          </div>
          <div>
            <span>城市建筑</span>
            <strong>{archive.summary.visibleBuildingCount}</strong>
            <small>{archive.summary.rewardCount} 个奖励</small>
          </div>
          <div>
            <span>完成任务</span>
            <strong>{archive.summary.completedTaskCount}</strong>
            <small>已完成清单</small>
          </div>
        </div>

        <section className="archive-section">
          <div className="history-section-heading">
            <strong>本周复盘</strong>
            <span>质量记录完成度</span>
          </div>
          <div className="archive-week-card">
            <div>
              <span>本周专注</span>
              <strong>{weekFocusMinutes}</strong>
              <small>分钟</small>
            </div>
            <div>
              <span>本周复盘率</span>
              <strong>{formatPercent(reviewCompletionRatio)}</strong>
              <small>完成后记录质量</small>
            </div>
            <div>
              <span>总休息</span>
              <strong>{archive.summary.totalBreakMinutes}</strong>
              <small>分钟</small>
            </div>
          </div>
        </section>

        <section className="archive-section">
          <div className="history-section-heading">
            <strong>时间重心</strong>
            <span>按长期专注分钟排序</span>
          </div>
          {archive.topCategories.length > 0 ? (
            <div className="archive-category-list">
              {archive.topCategories.slice(0, 4).map((category) => (
                <div className="archive-category-row" key={category.category}>
                  <span>{category.categoryLabel}</span>
                  <strong>{category.minutes} 分钟</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">完成一轮专注后，这里会显示长期时间重心。</p>
          )}
        </section>

        <section className="archive-section">
          <div className="history-section-heading">
            <strong>建筑图鉴</strong>
            <span>{archive.buildingCatalog.length} 类已解锁</span>
          </div>
          {archive.buildingCatalog.length > 0 ? (
            <div className="archive-catalog-list">
              {archive.buildingCatalog.map((entry) => (
                <article className="archive-catalog-item" key={entry.id}>
                  <div>
                    <strong>{entry.label}</strong>
                    <span>
                      来源 {entry.sourceFocusCount} 次专注 · 最近{" "}
                      {formatDateTime(entry.latestCreatedAt)}
                    </span>
                  </div>
                  <b>× {entry.count}</b>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">生成第一座建筑后，这里会形成图鉴。</p>
          )}
        </section>

        <section className="archive-section">
          <div className="history-section-heading">
            <strong>本地数据</strong>
            <span>备份当前城市和历史</span>
          </div>
          <div className="archive-data-actions">
            <Button type="button" onClick={onExportData}>
              导出数据
            </Button>
            <p className="muted">导入入口仍保留在右侧“本地数据”模块。</p>
          </div>
        </section>
      </aside>
    </div>
  );
}
