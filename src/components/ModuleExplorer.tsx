import { useMemo, useState } from "react";
import {
  ChevronLeft,
  Compass,
  Hand,
  Layers,
  Search,
  WifiOff,
  X,
} from "lucide-react";
import {
  FILTER_CHIPS,
  LEARNING_MODULES,
  MATH_WORLDS,
  PLATFORM_PRINCIPLES,
} from "../data/curriculum";
import type { MathDomainId, PlatformPrinciple } from "../types/platform";
import { ModuleSymbol } from "./Icons";

function PrincipleIcon({ icon }: { icon: PlatformPrinciple["icon"] }) {
  switch (icon) {
    case "layers":
      return <Layers size={20} aria-hidden="true" />;
    case "touch":
      return <Hand size={20} aria-hidden="true" />;
    case "wifi":
      return <WifiOff size={20} aria-hidden="true" />;
    case "compass":
      return <Compass size={20} aria-hidden="true" />;
  }
}

export function ModuleExplorer() {
  const [selectedDomain, setSelectedDomain] = useState<MathDomainId>("all");
  const [query, setQuery] = useState("");

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARNING_MODULES.filter((mod) => {
      const domainMatch =
        selectedDomain === "all" || mod.domain === selectedDomain;
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.domainLabel.toLowerCase().includes(q) ||
        mod.searchTerms.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedDomain, query]);

  const activeTools = LEARNING_MODULES.filter(
    (m) => m.kind === "reference" || m.kind === "lab",
  );

  return (
    <>
      {/* Balanced Math Worlds Overview */}
      <section className="hub-section" id="topics" aria-label="عوالم الرياضيات">
        <div className="hub-section-head">
          <div>
            <span className="mm-badge">خريطة التعلّم</span>
            <h2>4 عوالم رياضية في منصّة واحدة</h2>
          </div>
          <p>
            اختر المجال الذي تريد استكشافه — كل موضوع مصمّم ليكون مرئياً وسهل
            الفهم.
          </p>
        </div>

        <div className="hub-worlds-grid">
          {MATH_WORLDS.map((world) => {
            const isActive = selectedDomain === world.id;
            return (
              <button
                key={world.id}
                type="button"
                className={`hub-world-card${isActive ? " active" : ""}`}
                onClick={() => setSelectedDomain(isActive ? "all" : world.id)}
              >
                <span
                  className="hub-world-symbol mm-num"
                  style={{
                    background: world.softVar,
                    color: world.colorVar,
                    borderColor: world.borderVar,
                  }}
                >
                  {world.symbol}
                </span>
                <div className="hub-world-body">
                  <h3>{world.title}</h3>
                  <p>{world.description}</p>
                  <small style={{ color: world.colorVar }}>
                    {world.moduleCountLabel}
                  </small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filter Chips + Search Bar */}
        <div className="hub-filter-bar">
          <div
            className="hub-chips-scroll"
            role="tablist"
            aria-label="تصفية الوحدات حسب الموضوع"
          >
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={selectedDomain === chip.id}
                className={`hub-chip${selectedDomain === chip.id ? " active" : ""}`}
                onClick={() => setSelectedDomain(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <label className="hub-search-box" aria-label="ابحث في الوحدات">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موضوع أو أداة..."
            />
            {query && (
              <button
                type="button"
                className="hub-search-clear"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
              >
                <X size={16} />
              </button>
            )}
          </label>
        </div>

        {/* Filtered Module Cards */}
        {filteredModules.length === 0 ? (
          <div className="hub-empty-state">
            <p>لا توجد نتائج مطابقة لبحثك حالياً.</p>
            <button
              type="button"
              className="mm-btn mm-btn-secondary mm-btn-sm"
              onClick={() => {
                setQuery("");
                setSelectedDomain("all");
              }}
            >
              عرض كل المواضيع
            </button>
          </div>
        ) : (
          <div className="module-grid">
            {filteredModules.map((mod) => {
              const isLive = mod.status === "available" && Boolean(mod.href);
              const content = (
                <>
                  <div className="module-card-top">
                    <span className="mm-badge">{mod.domainLabel}</span>
                    {mod.badge && (
                      <span
                        className={`module-status-pill${isLive ? " live" : ""}`}
                      >
                        {mod.badge}
                      </span>
                    )}
                  </div>

                  <div className={`module-icon-box domain-${mod.domain}`}>
                    <ModuleSymbol symbol={mod.symbol} />
                  </div>

                  <h3>{mod.title}</h3>
                  <p>{mod.description}</p>

                  <div className="module-card-foot">
                    {isLive ? (
                      <span className="module-cta">
                        افتح الوحدة الآن
                        <ChevronLeft size={17} aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="module-soon-note">
                        ضمن خارطة التطوير
                      </span>
                    )}
                    {mod.estimatedMinutes && isLive && (
                      <span className="module-time mm-num">
                        {mod.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                </>
              );

              if (isLive) {
                return (
                  <a
                    key={mod.id}
                    href={mod.href}
                    className="module-card available"
                  >
                    {content}
                  </a>
                );
              }
              return (
                <div key={mod.id} className="module-card roadmap">
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Shared Interactive Tools & References */}
      <section
        className="hub-section"
        id="labs"
        aria-label="الأدوات والمختبرات"
      >
        <div className="hub-section-head">
          <div>
            <span className="mm-badge mm-badge-warm">مختبرات تفاعلية</span>
            <h2>أدوات مرجعية قابلة لإعادة الاستخدام</h2>
          </div>
          <p>
            نماذج مستقلة تعمل على الهاتف والحاسوب وتسمح بتجربة أرقامك الخاصة
            خطوة بخطوة.
          </p>
        </div>

        <div className="hub-labs-row">
          {activeTools.map((tool) => {
            const isLive = tool.status === "available" && tool.href;
            return isLive ? (
              <a key={tool.id} href={tool.href} className="hub-lab-card live">
                <div className={`module-icon-box domain-${tool.domain}`}>
                  <ModuleSymbol symbol={tool.symbol} />
                </div>
                <div className="hub-lab-copy">
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                </div>
                <span className="hub-lab-arrow" aria-hidden="true">
                  <ChevronLeft size={20} />
                </span>
              </a>
            ) : (
              <div key={tool.id} className="hub-lab-card soon">
                <div className={`module-icon-box domain-${tool.domain}`}>
                  <ModuleSymbol symbol={tool.symbol} />
                </div>
                <div className="hub-lab-copy">
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                </div>
                <span className="module-status-pill">قريباً</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Platform Learning Principles */}
      <section
        className="hub-section"
        id="why-mersel"
        aria-label="مميزات المنصّة"
      >
        <div className="hub-section-head">
          <div>
            <span className="mm-badge">لماذا Mersel Math؟</span>
            <h2>تجربة تعلّم هادئة، مرئية، ومناسبة لكل شاشة</h2>
          </div>
        </div>

        <div className="hub-principles-grid">
          {PLATFORM_PRINCIPLES.map((item) => (
            <article key={item.id} className="hub-principle-card">
              <div className="hub-principle-ico">
                <PrincipleIcon icon={item.icon} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
