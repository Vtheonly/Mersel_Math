import { useEffect, useState } from "react";
import type { PlatformProgress } from "../types/platform";

const PROGRESS_KEY = "mersel_math_progress_v1";

const DEFAULT_PROGRESS: PlatformProgress = {
  stars: 0,
  completedLessons: [],
  streakDays: 0,
  lastActiveDate: null,
  todayCompleted: 0,
  dailyGoal: 3,
  recentModuleId: null,
};

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function daysBetween(a: string | null, b: string): number {
  if (!a) return Infinity;
  return Math.round(
    Math.abs(
      new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime(),
    ) / 86400000,
  );
}

function readProgress(): PlatformProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlatformProgress>;
      const merged: PlatformProgress = {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons
          : [],
      };
      const diff = daysBetween(merged.lastActiveDate, todayISO());
      if (merged.lastActiveDate && diff > 0) {
        merged.todayCompleted = 0;
        if (diff > 1) merged.streakDays = 0;
      }
      return merged;
    }

    // One-time migration from legacy division-only storage keys
    const legacyStars =
      Number(JSON.parse(localStorage.getItem("mersel_div_stars") || "0")) || 0;
    const legacyDoneRaw = JSON.parse(
      localStorage.getItem("mersel_div_doneLessons") || "[]",
    );
    const completedLessons = Array.isArray(legacyDoneRaw)
      ? legacyDoneRaw.map((id) =>
          String(id).includes(":") ? String(id) : `division:${id}`,
        )
      : [];

    return {
      ...DEFAULT_PROGRESS,
      stars: legacyStars,
      completedLessons,
      streakDays: legacyStars > 0 ? 1 : 0,
      lastActiveDate: legacyStars > 0 ? todayISO() : null,
      recentModuleId: legacyStars > 0 ? "division-lesson" : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function usePlatformProgress() {
  const [progress, setProgress] = useState<PlatformProgress>(readProgress);

  useEffect(() => {
    const refresh = () => setProgress(readProgress());
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("mersel:progress", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("mersel:progress", refresh);
    };
  }, []);

  return progress;
}
