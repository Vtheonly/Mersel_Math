import { useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import { InstallModal } from "./components/InstallModal";
import { ModuleExplorer } from "./components/ModuleExplorer";
import { PlatformHero } from "./components/PlatformHero";
import { ProgressPanel } from "./components/ProgressPanel";
import { usePlatformProgress } from "./hooks/usePlatformProgress";
import { usePwaInstall } from "./hooks/usePwaInstall";

export default function App() {
  const pwa = usePwaInstall();
  const progress = usePlatformProgress();
  const [activeSection, setActiveSection] = useState("home");

  const dailyGoal = Math.max(1, progress.dailyGoal || 3);
  const progressPercent = Math.min(
    100,
    Math.round(
      (Math.min(progress.todayCompleted, dailyGoal) / dailyGoal) * 100,
    ),
  );

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const ids = ["home", "topics", "labs", "progress"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <AppShell
      activeSection={activeSection}
      isInstalled={pwa.isInstalled}
      isOnline={pwa.isOnline}
      stars={progress.stars}
      onInstallClick={pwa.triggerInstall}
    >
      <PlatformHero
        isInstalled={pwa.isInstalled}
        onInstallClick={pwa.triggerInstall}
        progressPercent={progressPercent}
        streakDays={progress.streakDays}
      />

      <ProgressPanel progress={progress} />

      <ModuleExplorer />

      <InstallModal open={pwa.showGuideModal} onClose={pwa.closeGuide} />
    </AppShell>
  );
}
