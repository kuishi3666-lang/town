import type { CSSProperties } from "react";
import type { TaskCategory } from "../tasks/taskTypes";
import type {
  FocusReview,
  FocusReviewCategoryShare,
  FocusReviewDay,
} from "./focusReview";

type FocusReviewPanelProps = {
  review: FocusReview;
};

type LegendItem = {
  category: TaskCategory;
  label: string;
  color: string;
};

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  study: "#4f8bd6",
  work: "#e9825d",
  exercise: "#55a96f",
  reading: "#8e73d6",
  rest: "#4faea2",
  custom: "#df7eaa",
};

function shortDate(dateKey: string) {
  return dateKey.slice(5).replace("-", "/");
}

function formatEndedAt(endedAt: string) {
  const date = new Date(endedAt);
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hour = `${date.getHours()}`.padStart(2, "0");
  const minute = `${date.getMinutes()}`.padStart(2, "0");
  return `${month}/${day} ${hour}:${minute}`;
}

function formatPercent(ratio: number) {
  return `${Math.round(ratio * 100)}%`;
}

function formatRating(rating: number | null) {
  return rating === null ? "未评分" : rating.toFixed(1);
}

function buildConicGradient(shares: FocusReviewCategoryShare[]) {
  if (shares.length === 0) {
    return "conic-gradient(#dfece7 0deg 360deg)";
  }

  let cursor = 0;
  const segments = shares.map((share, index) => {
    const start = cursor;
    const isLast = index === shares.length - 1;
    const end = isLast ? 360 : cursor + share.ratio * 360;
    cursor = end;
    return `${CATEGORY_COLORS[share.category]} ${start.toFixed(2)}deg ${end.toFixed(2)}deg`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

function collectLegendItems(days: FocusReviewDay[]): LegendItem[] {
  const items = new Map<TaskCategory, LegendItem>();
  days.forEach((day) => {
    day.categoryShares.forEach((share) => {
      if (!items.has(share.category)) {
        items.set(share.category, {
          category: share.category,
          label: share.categoryLabel,
          color: CATEGORY_COLORS[share.category],
        });
      }
    });
  });

  return Array.from(items.values());
}

export function FocusReviewPanel({ review }: FocusReviewPanelProps) {
  const legendItems = collectLegendItems(review.dailySeries);
  const mostRecentDay =
    [...review.dailySeries].reverse().find((day) => day.totalMinutes > 0) ??
    review.dailySeries.at(-1);
  const bestFocusDay = review.insights.bestFocusDay;

  return (
    <section
      className="history-panel category-share-panel"
      aria-label="每日专注分类占比"
    >
      <div className="category-share-heading">
        <div className="panel-heading">
          <span className="panel-kicker">复盘</span>
          <h2>专注占比</h2>
        </div>
        <p>按天查看学习、工作、休息等分类的时间占比。</p>
      </div>

      <div className="history-insight-card" aria-label="本周复盘概览">
        <div className="history-section-heading">
          <strong>本周概览</strong>
          <span>质量、节奏和时间重心</span>
        </div>
        <div className="history-insight-grid">
          <div>
            <span>本周专注</span>
            <strong>{review.week.focusMinutes}</strong>
            <small>
              {review.week.focusCount} 轮 · 最长一轮{" "}
              {review.insights.longestFocusMinutes} 分钟
            </small>
          </div>
          <div>
            <span>平均评分</span>
            <strong>{formatRating(review.insights.averageReviewRating)}</strong>
            <small>{review.insights.reviewedFocusCount} 条复盘</small>
          </div>
          <div>
            <span>复盘率</span>
            <strong>{formatPercent(review.insights.reviewCompletionRatio)}</strong>
            <small>完成后记录质量</small>
          </div>
          <div>
            <span>最佳日</span>
            <strong>{bestFocusDay ? shortDate(bestFocusDay.dateKey) : "-"}</strong>
            <small>{bestFocusDay?.focusMinutes ?? 0} 分钟</small>
          </div>
        </div>

        <div className="weekly-category-card">
          <div className="history-section-heading">
            <strong>本周重心</strong>
            <span>
              {review.insights.topCategory
                ? `${review.insights.topCategory.categoryLabel} 占比最高`
                : "暂无记录"}
            </span>
          </div>
          {review.weeklyCategoryShares.length > 0 ? (
            <div className="weekly-category-list">
              {review.weeklyCategoryShares.slice(0, 4).map((share) => (
                <div className="weekly-category-row" key={share.category}>
                  <div>
                    <span>
                      <i style={{ background: CATEGORY_COLORS[share.category] }} />
                      {share.categoryLabel}
                    </span>
                    <strong>{formatPercent(share.ratio)}</strong>
                  </div>
                  <div className="weekly-category-meter">
                    <span
                      style={{
                        width: formatPercent(share.ratio),
                        background: CATEGORY_COLORS[share.category],
                      }}
                    />
                  </div>
                  <small>
                    {share.categoryLabel} · {share.minutes} 分钟
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">完成一轮专注后，这里会显示本周时间重心。</p>
          )}
        </div>
      </div>

      <div className="category-share-overview">
        <div
          className="category-share-feature"
          aria-label={
            mostRecentDay
              ? `${shortDate(mostRecentDay.dateKey)} 分类占比`
              : "暂无分类占比"
          }
        >
          <div
            className="category-share-donut category-share-donut-large"
            style={
              {
                "--share-gradient": mostRecentDay
                  ? buildConicGradient(mostRecentDay.categoryShares)
                  : "conic-gradient(#dfece7 0deg 360deg)",
              } as CSSProperties
            }
          >
            <div className="category-share-donut-core">
              <span>{mostRecentDay ? shortDate(mostRecentDay.dateKey) : "今日"}</span>
              <strong>{mostRecentDay?.totalMinutes ?? 0}</strong>
              <small>分钟</small>
            </div>
          </div>
          <div className="category-share-feature-copy">
            <strong>最近有记录的一天</strong>
            <span>
              专注 {mostRecentDay?.focusMinutes ?? 0} 分钟 · 休息{" "}
              {mostRecentDay?.breakMinutes ?? 0} 分钟
            </span>
          </div>
        </div>

        <div className="category-share-legend" aria-label="分类颜色图例">
          {legendItems.length > 0 ? (
            legendItems.map((item) => (
              <span key={item.category}>
                <i style={{ background: item.color }} />
                {item.label}
              </span>
            ))
          ) : (
            <span>
              <i />
              暂无分类记录
            </span>
          )}
        </div>
      </div>

      <div className="category-share-day-grid" aria-label="近七天分类占比">
        {review.dailySeries.map((day) => (
          <article
            className={`category-share-day ${day.totalMinutes === 0 ? "is-empty" : ""}`}
            key={day.dateKey}
          >
            <div
              className="category-share-donut"
              style={
                {
                  "--share-gradient": buildConicGradient(day.categoryShares),
                } as CSSProperties
              }
              aria-label={`${shortDate(day.dateKey)} 分类占比`}
            >
              <div className="category-share-donut-core">
                <span>{shortDate(day.dateKey)}</span>
                <strong>{day.totalMinutes}</strong>
                <small>分钟</small>
              </div>
            </div>
            {day.categoryShares.length > 0 ? (
              <div className="category-share-breakdown">
                {day.categoryShares.map((share) => (
                  <div key={share.category}>
                    <span>
                      <i
                        style={{ background: CATEGORY_COLORS[share.category] }}
                      />
                      {share.categoryLabel}
                    </span>
                    <strong>
                      {formatPercent(share.ratio)} · {share.minutes} 分钟
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted">暂无记录</p>
            )}
          </article>
        ))}
      </div>

      <div className="review-fan-detail-grid">
        <div className="review-fan-detail">
          <div className="history-section-heading">
            <strong>任务复盘</strong>
            <span>{review.taskReviews.length} 个任务有专注记录</span>
          </div>
          {review.taskReviews.length > 0 ? (
            <div className="task-review-list">
              {review.taskReviews.slice(0, 3).map((task) => (
                <article className="task-review-card" key={task.taskId}>
                  <div>
                    <strong>{task.title}</strong>
                    <span>
                      {task.categoryLabel} · {task.progressText}
                    </span>
                  </div>
                  <div className="task-review-metrics">
                    <span>{task.focusCount} 轮</span>
                    <span>{task.focusMinutes} 分钟</span>
                    <span>{task.rewardCount} 建筑</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">完成一轮专注后，这里会出现任务复盘。</p>
          )}
        </div>

        <div className="review-fan-detail">
          <div className="history-section-heading">
            <strong>最近记录</strong>
            <span>只记录已完成的专注轮</span>
          </div>
          {review.recentFocusSessions.length > 0 ? (
            <div className="recent-focus-list">
              {review.recentFocusSessions.slice(0, 3).map((session) => (
                <article className="recent-focus-item" key={session.sessionId}>
                  <div>
                    <strong>{session.taskTitle}</strong>
                    <span>
                      {formatEndedAt(session.endedAt)} · {session.categoryLabel}
                    </span>
                  </div>
                  <small>
                    {session.focusMinutes} 分钟 ·{" "}
                    {session.generatedBuilding ? "生成建筑" : "无建筑"}
                  </small>
                  {session.reviewRating ? (
                    <span className="recent-focus-review-score">
                      评分 {session.reviewRating}
                    </span>
                  ) : null}
                  {session.reviewNote ? (
                    <p className="recent-focus-review-note">
                      {session.reviewNote}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">暂无完成记录。</p>
          )}
        </div>
      </div>
    </section>
  );
}
