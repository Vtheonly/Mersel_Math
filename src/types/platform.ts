export type MathDomainId =
  | "all"
  | "arithmetic"
  | "numbers"
  | "algebra"
  | "geometry"
  | "tools";

export interface MathWorld {
  id: Exclude<MathDomainId, "all" | "tools">;
  title: string;
  subtitle: string;
  description: string;
  symbol: string;
  colorVar: string;
  softVar: string;
  borderVar: string;
  moduleCountLabel: string;
}

export interface LearningModule {
  id: string;
  domain: Exclude<MathDomainId, "all">;
  kind: "lesson" | "reference" | "lab";
  title: string;
  domainLabel: string;
  description: string;
  symbol:
    | "division"
    | "house"
    | "multiply"
    | "fractions"
    | "algebra"
    | "geometry"
    | "ratios";
  status: "available" | "coming-soon";
  href?: string;
  badge?: string;
  estimatedMinutes?: number;
  searchTerms: string[];
}

export interface PlatformPrinciple {
  id: string;
  icon: "layers" | "touch" | "wifi" | "compass";
  title: string;
  desc: string;
}

export interface PlatformProgress {
  stars: number;
  completedLessons: string[];
  streakDays: number;
  lastActiveDate: string | null;
  todayCompleted: number;
  dailyGoal: number;
  recentModuleId: string | null;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}
