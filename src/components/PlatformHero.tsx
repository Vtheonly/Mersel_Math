import {
  Flame, Check,
  ChevronLeft,
  Download,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";

interface PlatformHeroProps {
  isInstalled: boolean;
  onInstallClick: () => void;
  progressPercent: number;
  streakDays: number;
}

export function PlatformHero({
  isInstalled,
  onInstallClick,
  progressPercent,
  streakDays,
}: PlatformHeroProps) {
  return (
    <section className="hub-hero" id="home" aria-label="تعريف بالمنصّة">
      <div className="hub-hero-wave" aria-hidden="true" />
      <div className="hub-hero-glow" aria-hidden="true" />

      <div className="hub-hero-copy">
        <span className="mm-badge mm-badge-warm">
          <Sparkles size={14} aria-hidden="true" />
          تطبيق رياضيات شامل · يعمل بدون إنترنت
        </span>

        <h1>
          كل فكرة رياضية،
          <em>تُفهم بالرؤية والتجربة.</em>
        </h1>

        <p>
          منصّة عربية تفاعلية تجمع{" "}
          <strong>الحساب، الكسور، الجبر، والهندسة</strong> في تجربة واحدة سهلة
          على الهاتف والحاسوب — بخطوات مرئية تتحكّم بها بنفسك وبالأرقام القياسية{" "}
          <span className="mm-num">0–9</span>.
        </p>

        <div className="hub-hero-actions">
          <a className="mm-btn mm-btn-primary" href="#topics">
            استكشف المواضيع <ChevronLeft size={18} aria-hidden="true" />
          </a>

          {!isInstalled ? (
            <button
              type="button"
              className="mm-btn mm-btn-dark"
              onClick={onInstallClick}
            >
              <Download size={18} aria-hidden="true" />
              ثبّت التطبيق على هاتفك
            </button>
          ) : (
            <a className="mm-btn mm-btn-secondary" href="#labs">
              افتح الأدوات التفاعلية
            </a>
          )}
        </div>

        <div className="hub-trust-row">
          <div className="hub-domain-dots" aria-hidden="true">
            <span style={{ background: "var(--mm-arith)" }}>±</span>
            <span style={{ background: "var(--mm-frac)" }}>½</span>
            <span style={{ background: "var(--mm-alg)" }}>x</span>
            <span style={{ background: "var(--mm-geom)" }}>△</span>
          </div>
          <div className="hub-trust-text">
            <strong>4 عوالم رياضية + أدوات تفاعلية</strong>
            <small>
              <Smartphone size={12} aria-hidden="true" /> متجاوب للهاتف أولاً ·{" "}
              <ShieldCheck size={12} aria-hidden="true" /> بدون إعلانات أو تشتيت
            </small>
          </div>
        </div>
      </div>

      {/* Product App Mockup showcasing the whole platform (not division-only) */}
      <div
        className="hub-mockup-wrap"
        aria-label="معاينة واجهة تطبيق Mersel Math"
      >
        <div className="hub-float-chip chip-top" aria-hidden="true">
          <span className="hub-float-ico warm"><Flame size={18} /></span>
          <div>
            <b className="mm-num">
              {streakDays > 0 ? `${streakDays} أيام` : "ابدأ اليوم"}
            </b>
            <small>سلسلة التعلّم</small>
          </div>
        </div>

        <div className="hub-phone-frame">
          <div className="hub-phone-screen">
            <div className="hub-phone-status" aria-hidden="true">
              <span className="mm-num">9:41</span>
              <span className="hub-phone-island" />
              <span>PWA</span>
            </div>

            <div className="hub-phone-body">
              <div className="hub-p-head">
                <div className="hub-p-brand">
                  <span className="hub-p-mark">M</span>
                  <span>Mersel Math</span>
                </div>
                <span className="hub-p-pill">جاهز أوفلاين</span>
              </div>

              <div className="hub-p-progress">
                <div
                  className="hub-p-ring"
                  style={{
                    background: `conic-gradient(#ffffff ${progressPercent}%, rgba(255,255,255,0.28) ${progressPercent}% 100%)`,
                  }}
                >
                  <span className="mm-num">{progressPercent}%</span>
                </div>
                <div>
                  <b>هدفك اليومي</b>
                  <small>تابع التعلّم من أي فرع رياضيات</small>
                </div>
              </div>

              <div className="hub-p-chips" aria-hidden="true">
                <span className="active">الكل</span>
                <span>الحساب</span>
                <span>الكسور</span>
                <span>الجبر</span>
                <span>الهندسة</span>
              </div>

              <div className="hub-p-grid">
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-arith-soft)",
                      color: "var(--mm-arith)",
                    }}
                  >
                    ±×
                  </i>
                  <b>الحساب</b>
                  <small>العمليات الأساسية</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-frac-soft)",
                      color: "var(--mm-frac)",
                    }}
                  >
                    ½
                  </i>
                  <b>الكسور</b>
                  <small>أجزاء ونسب</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-alg-soft)",
                      color: "var(--mm-alg)",
                    }}
                  >
                    x
                  </i>
                  <b>الجبر</b>
                  <small>معادلات وأنماط</small>
                </div>
                <div className="hub-p-world">
                  <i
                    style={{
                      background: "var(--mm-geom-soft)",
                      color: "var(--mm-geom)",
                    }}
                  >
                    △
                  </i>
                  <b>الهندسة</b>
                  <small>زوايا ومساحات</small>
                </div>
              </div>
            </div>

            <div className="hub-phone-tabbar" aria-hidden="true">
              <span className="active">الرئيسية</span>
              <span>المواضيع</span>
              <span>الأدوات</span>
              <span>تقدّمك</span>
            </div>
          </div>
        </div>

        <div className="hub-float-chip chip-bot" aria-hidden="true">
          <span className="hub-float-ico mint"><Check size={18} /></span>
          <div>
            <b>تطبيق واحد</b>
            <small>يعمل على الهاتف والحاسوب</small>
          </div>
        </div>
      </div>
    </section>
  );
}
