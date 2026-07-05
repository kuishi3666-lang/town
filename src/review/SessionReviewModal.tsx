import { useState } from "react";
import type {
  BreakTimerKind,
  FocusSession,
  SessionReviewNextAction,
  SessionReviewRating,
} from "../timer/timerEngine";
import { Button } from "../ui/Button";

export type SessionReviewSubmit = {
  rating: SessionReviewRating;
  note: string;
  nextAction: SessionReviewNextAction;
};

type SessionReviewModalProps = {
  session: FocusSession;
  taskTitle: string;
  generatedBuildingLabel: string | null;
  pendingBreakKind: BreakTimerKind | null;
  onSubmit: (review: SessionReviewSubmit) => void;
};

const RATING_OPTIONS: SessionReviewRating[] = [1, 2, 3, 4, 5];

function formatMinutes(seconds: number) {
  return Math.round(seconds / 60);
}

function breakLabel(kind: BreakTimerKind) {
  return kind === "long-break" ? "长休息" : "短休息";
}

export function SessionReviewModal({
  session,
  taskTitle,
  generatedBuildingLabel,
  pendingBreakKind,
  onSubmit,
}: SessionReviewModalProps) {
  const [rating, setRating] = useState<SessionReviewRating>(4);
  const [note, setNote] = useState("");

  function submit(nextAction: SessionReviewNextAction) {
    onSubmit({
      rating,
      note: note.trim(),
      nextAction,
    });
  }

  return (
    <div className="review-modal-backdrop">
      <section
        className="review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-review-title"
      >
        <div className="review-modal-heading">
          <span className="panel-kicker">本轮复盘</span>
          <h2 id="session-review-title">记录这次专注质量</h2>
        </div>

        <div className="review-modal-summary">
          <div>
            <span>任务</span>
            <strong>{taskTitle}</strong>
          </div>
          <div>
            <span>时长</span>
            <strong>{formatMinutes(session.focusedSeconds)} 分钟</strong>
          </div>
          <div>
            <span>建筑</span>
            <strong>{generatedBuildingLabel ?? "本轮未生成建筑"}</strong>
          </div>
        </div>

        <div className="review-rating-group" aria-label="效率评分">
          {RATING_OPTIONS.map((option) => (
            <button
              className={`review-rating-button ${
                rating === option ? "is-active" : ""
              }`}
              type="button"
              key={option}
              aria-label={`评分 ${option}`}
              onClick={() => setRating(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="review-note-field">
          <span>本轮备注</span>
          <textarea
            value={note}
            rows={3}
            placeholder="写下完成了什么，或者下一轮要接着做什么"
            onChange={(event) => setNote(event.target.value)}
          />
        </label>

        <div className="review-modal-actions">
          {pendingBreakKind ? (
            <Button type="button" onClick={() => submit("break")}>
              开始{breakLabel(pendingBreakKind)}
            </Button>
          ) : null}
          <Button type="button" onClick={() => submit("focus")}>
            继续下一轮
          </Button>
          <Button type="button" variant="ghost" onClick={() => submit("finish")}>
            结束今天
          </Button>
        </div>
      </section>
    </div>
  );
}
