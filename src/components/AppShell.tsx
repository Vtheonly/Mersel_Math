import type { ReactNode } from "react";
import {
  Star,
  Download,
  FlaskConical,
  Home,
  LayoutGrid,
  Sparkles,
  WifiOff,
} from "lucide-react";

interface AppShellProps {
  activeSection: string;
  isInstalled: boolean;
  isOnline: boolean;
  stars: number;
  onInstallClick: () => void;
  children: ReactNode;
}

const NAV_ITEMS = [
  { id: "home", label: "الرئيسية", href: "#home", Icon: Home },
  { id: "topics", label: "المواضيع", href: "#topics", Icon: LayoutGrid },
  { id: "labs", label: "الأدوات", href: "#labs", Icon: FlaskConical },
  { id: "progress", label: "تقدّمك", href: "#progress", Icon: Sparkles },
];

export function AppShell({
  activeSection,
  isInstalled,
  isOnline,
  stars,
  onInstallClick,
  children,
}: AppShellProps) {
  return (
    <div className="hub-shell" dir="rtl">
      <header className="mm-topbar">
        <div className="mm-topbar-in">
          <a className="mm-brand" href="#home">
            <span className="mm-brand-mark">
              <img src="/assets/brand-mark.svg" alt="Mersel Math" />
            </span>
            <span className="mm-brand-text">
              <b>Mersel Math</b>
              <small>منصّة الرياضيات التفاعلية</small>
            </span>
          </a>

          <nav className="mm-top-nav" aria-label="أقسام المنصّة">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={activeSection === item.id ? "active" : ""}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mm-top-actions">
            <a
              href="#progress"
              className="mm-pill mm-pill-star"
              aria-label={`مجموع النجوم: ${stars}`}
            >
              <Star size={18} aria-hidden="true" />
              <span className="mm-num">{stars}</span>
            </a>

            {!isInstalled && (
              <button
                type="button"
                className="mm-pill mm-pill-brand"
                onClick={onInstallClick}
                aria-label="تثبيت تطبيق Mersel Math"
              >
                <Download size={17} aria-hidden="true" />
                <span className="mm-pill-label">تثبيت</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="mm-offline-chip show" role="status">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WifiOff size={14} aria-hidden="true" />
            تعمل الآن بدون إنترنت من النسخة المحفوظة
          </span>
        </div>
      )}

      <main className="hub-main">{children}</main>

      <footer className="mm-footer">
        <b>Mersel Math</b> · منصّة عربية لتعلّم الرياضيات بالفهم والرؤية ·{" "}
        <span className="mm-num">0–9</span> · يعمل كتطبيق ويب تقدّمي (PWA)
      </footer>

      <nav className="mm-bottom-nav" aria-label="التنقل الرئيسي">
        {NAV_ITEMS.map(({ id, label, href, Icon }) => (
          <a
            key={id}
            href={href}
            className={`mm-bnav-item${activeSection === id ? " active" : ""}`}
          >
            <span className="ico" aria-hidden="true">
              <Icon size={19} strokeWidth={2} />
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
