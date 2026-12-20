import { useEffect, useState } from "react";

declare global {
  interface Window {
    MerselPWA: { isInstalled(): boolean; openInstallPrompt(): Promise<void> };
  }
}

export function usePwaInstall() {
  const [isInstalled, setInstalled] = useState(() => window.MerselPWA?.isInstalled() ?? false);
  const [isOnline, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const sync = () => {
      setInstalled(window.MerselPWA.isInstalled());
      setOnline(navigator.onLine);
    };
    const events = ["online", "offline", "mersel:installchange", "pageshow"];
    events.forEach(event => window.addEventListener(event, sync));
    if (window.MerselPWA) sync();
    return () => events.forEach(event => window.removeEventListener(event, sync));
  }, []);
  return { isInstalled, isOnline, triggerInstall: () => window.MerselPWA.openInstallPrompt() };
}
