import { ChevronLeft, Flame, Star, Target } from "lucide-react";
import { LEARNING_MODULES } from "../data/curriculum";
import type { PlatformProgress } from "../types/platform";

interface ProgressPanelProps {
  progress: PlatformProgress;
}

export function ProgressPanel({ progress }: ProgressPanelProps) {
  const goal = Math.max(1, progress.dailyGoal || 3);
  const doneToday = Math.min(progress.todayCompleted, goal);
  const pct = Math.min(100, Math.round((doneToday / goal) * 100));

  const recentModule =
    LEARNING_MODULES.find(
      (m) => m.id === progress.recentModuleId && m.status === "available",
    ) || LEARNING_MODULES.find((m) => m.status === "available");

  return (
    <section className="hub-section" id="progress" aria-label="تقدّمك اليومي">
      <div className="hub-progress-card">
        <div className="hub-progress-lead">
          <div
            className="hub-ring-lg"
            style={{
              background: `conic-gradient(var(--mm-spot) ${pct}%, #ebe5d6 ${pct}% 100%)`,
            }}
            aria-label={`إنجاز الهدف اليومي ${pct} بالمئة`}
          >
            <span className="mm-num">{pct}%</span>
          </div>

          <div style={{ minWidth: 0 }}>
            <span className="mm-badge">رحلتك في Mersel Math</span>
            <h2>
              {progress.completedLessons.length > 0
                ? "واصل التقدّم خطوة بخطوة!"
                : "ابدأ أول نشاط لك اليوم"}
            </h2>
            <p>
              يُحفظ تقدّمك تلقائياً على جهازك ويعمل حتى بدون اتصال بالإنترنت.
            </p>
          </div>
        </div>

        <div className="hub-stats-row">
          <div className="hub-stat-tile">
            <Star size={18} color="#c9730c" aria-hidden="true" />
            <div>
              <strong className="mm-num">{progress.stars}</strong>
              <small>نجمة مكتسبة</small>
            </div>
          </div>

          <div className="hub-stat-tile">
            <Flame size={18} color="#eb7214" aria-hidden="true" />
            <div>
              <strong className="mm-num">{progress.streakDays}</strong>
              <small>أيام متتالية</small>
            </div>
          </div>

          <div className="hub-stat-tile">
            <Target size={18} color="#1f5a45" aria-hidden="true" />
            <div>
              <strong className="mm-num">
                {doneToday} / {goal}
              </strong>
              <small>هدف اليوم</small>
            </div>
          </div>
        </div>

        {recentModule && recentModule.href && (
          <a
            href={recentModule.href}
            className="mm-btn mm-btn-primary hub-resume-btn"
          >
            {progress.completedLessons.length > 0
              ? `متابعة: ${recentModule.title}`
              : `ابدأ الآن: ${recentModule.title}`}
            <ChevronLeft size={18} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
