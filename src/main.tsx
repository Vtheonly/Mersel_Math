import * as React from "react";
import { createRoot } from "react-dom/client";
import { ChevronLeft, Sparkles } from "lucide-react";
import "./styles.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => undefined),
  );
}

function DivisionMarkIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="6.2" r="2.2" fill="#f4b93b" />
      <rect
        x="4"
        y="10.6"
        width="16"
        height="2.8"
        rx="1.4"
        fill="currentColor"
      />
      <circle cx="12" cy="17.8" r="2.2" fill="#f4b93b" />
    </svg>
  );
}

function LongDivisionHouseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="11.5" r="1.4" fill="#f4b93b" />
      <rect
        x="11.5"
        y="14.5"
        width="7"
        height="1.9"
        rx="0.95"
        fill="currentColor"
      />
      <circle cx="15" cy="18.3" r="1.4" fill="#f4b93b" />
    </svg>
  );
}

function App() {
  const upcomingModules = [
    {
      symbol: "×",
      label: "الحساب · Arithmetic",
      title: "مفتاح الضرب",
      desc: "فهم الضرب عبر المصفوفات والمجموعات المتساوية والأنماط.",
    },
    {
      symbol: "½",
      label: "الأعداد · Numbers",
      title: "عالم الكسور",
      desc: "تمثيل الأجزاء والكسور المتكافئة والمقارنة البصرية.",
    },
    {
      symbol: "x",
      label: "الجبر · Algebra",
      title: "مدخل إلى الجبر",
      desc: "فهم المتغيرات والمعادلات بطريقة مرئية وتفاعلية.",
    },
    {
      symbol: "△",
      label: "الهندسة · Geometry",
      title: "اكتشف الهندسة",
      desc: "استكشاف الأشكال والزوايا والمحيط والمساحة خطوة بخطوة.",
    },
  ];

  return (
    <div className="hub-shell" dir="rtl">
      <header className="mm-topbar">
        <div className="mm-topbar-in">
          <a className="mm-brand" href="/">
            <span className="mm-brand-mark">
              <img src="/assets/brand-mark.svg" alt="Mersel Math" />
            </span>
            <span>
              <b>Mersel Math</b>
              <small>منصّة تعلّم الرياضيات بالفهم</small>
            </span>
          </a>

          <div className="mm-top-actions">
            <a className="mm-pill mm-pill-soft" href="/artifact/long-division/">
              <LongDivisionHouseIcon size={18} />
              <span>مرجع القسمة المطوّلة</span>
            </a>
            <a className="mm-pill mm-pill-brand" href="/lessons/division/">
              <DivisionMarkIcon size={16} />
              <span>ابدأ القسمة</span>
            </a>
          </div>
        </div>
      </header>

      <main className="hub-main">
        <section className="hub-hero">
          <div>
            <span className="mm-badge">
              <Sparkles size={14} /> تعلّم مرئي خطوة بخطوة
            </span>
            <h1>
              كل فكرة رياضية،
              <br />
              <em>تُفهم بالرؤية والتجربة.</em>
            </h1>
            <p>
              منصة عربية توحّد الدروس التفاعلية، والتمارين العملية، والنماذج
              الرياضية القابلة للتحكم خطوة بخطوة — بالأرقام العادية{" "}
              <span className="mm-num">0–9</span> وبوضوح تام.
            </p>
            <div className="hub-hero-actions">
              <a className="mm-btn mm-btn-primary" href="/lessons/division/">
                افتح درس القسمة <ChevronLeft size={18} />
              </a>
              <a
                className="mm-btn mm-btn-secondary"
                href="/artifact/long-division/"
              >
                المرجع المكتوب خطوة بخطوة
              </a>
            </div>
            <div className="mm-legend" style={{ marginTop: 14 }}>
              <span className="mm-legend-pill div">
                <i />
                المقسوم
              </span>
              <span className="mm-legend-pill dvs">
                <i />
                حجم المجموعة
              </span>
              <span className="mm-legend-pill quo">
                <i />
                الحاصل
              </span>
              <span className="mm-legend-pill rem">
                <i />
                الباقي
              </span>
            </div>
          </div>

          <div className="hub-preview-card">
            <div className="hub-eq-tiles">
              <span className="hub-tile div">15</span>
              <span style={{ color: "#8e7953" }}>÷</span>
              <span className="hub-tile dvs">3</span>
              <span style={{ color: "#8e7953" }}>=</span>
              <span className="hub-tile quo">5</span>
            </div>
            <div className="hub-dot-groups" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <div className="hub-dot-box" key={i}>
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 12,
                fontWeight: 700,
                color: "var(--mm-muted)",
              }}
            >
              5 مجموعات متساوية · كل مجموعة تحتوي على 3 عناصر
            </div>
          </div>
        </section>

        <div className="hub-section-head">
          <div>
            <span className="mm-badge">مكتبة التعلّم</span>
            <h2>الوحدات والنماذج المتاحة</h2>
          </div>
          <span
            style={{ fontSize: 13, fontWeight: 600, color: "var(--mm-muted)" }}
          >
            تصميم موحّد عبر كل الدروس والمراجع
          </span>
        </div>

        <section className="module-grid">
          <a className="module-card available" href="/lessons/division/">
            <span className="mm-badge">الحساب · Arithmetic</span>
            <div className="module-icon-box">
              <DivisionMarkIcon size={28} />
            </div>
            <h3>مفتاح القسمة — الدرس التفاعلي</h3>
            <p>
              تعلّم معنى القسمة عبر التجميع، وخط الأعداد، والتقدير، واللعبة
              التفاعلية، ومختبر الأرقام، وتحدّي النجوم.
            </p>
            <span className="module-cta">
              ابدأ الوحدة الآن <ChevronLeft size={16} />
            </span>
          </a>

          <a className="module-card available" href="/artifact/long-division/">
            <span className="mm-badge">نموذج مرجعي · Artifact</span>
            <div className="module-icon-box">
              <LongDivisionHouseIcon size={28} />
            </div>
            <h3>القسمة المطوّلة — المرجع التفاعلي</h3>
            <p>
              نموذج مستقل يشرح خوارزمية القسمة المطوّلة خطوة بخطوة مع إبراز
              الأرقام النشطة، والمضاعفات، والمنازل العشرية، والتحقق الإقليدي.
            </p>
            <span className="module-cta">
              افتح المرجع التفاعلي <ChevronLeft size={16} />
            </span>
          </a>

          {upcomingModules.map((m) => (
            <div className="module-card upcoming" key={m.title}>
              <span className="mm-badge">{m.label}</span>
              <div className="module-icon-box">{m.symbol}</div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              <span className="mm-badge" style={{ marginTop: "auto" }}>
                قريباً
              </span>
            </div>
          ))}
        </section>
      </main>

      <footer className="mm-footer">
        <b>Mersel Math</b> · منصّة تعليمية عربية متكاملة لتعلّم الرياضيات بالفهم
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
