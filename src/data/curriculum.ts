import type {
  LearningModule,
  MathDomainId,
  MathWorld,
  PlatformPrinciple,
} from "../types/platform";

export const FILTER_CHIPS: { id: MathDomainId; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "arithmetic", label: "الحساب" },
  { id: "numbers", label: "الكسور والأعداد" },
  { id: "algebra", label: "الجبر" },
  { id: "geometry", label: "الهندسة" },
  { id: "tools", label: "الأدوات والمراجع" },
];

export const MATH_WORLDS: MathWorld[] = [
  {
    id: "arithmetic",
    title: "الحساب والعمليات",
    subtitle: "± × ÷",
    description:
      "بناء فهم عميق للجمع والطرح والضرب والقسمة عبر المجموعات والخطوات المرئية.",
    symbol: "±×÷",
    colorVar: "var(--mm-arith)",
    softVar: "var(--mm-arith-soft)",
    borderVar: "var(--mm-arith-border)",
    moduleCountLabel: "وحدتان متاحتان الآن",
  },
  {
    id: "numbers",
    title: "الأعداد والكسور",
    subtitle: "½ · % · 0.5",
    description:
      "تصوّر الكسور المتكافئة والأعداد العشرية والنسب المئوية بطريقة بصرية واضحة.",
    symbol: "½%",
    colorVar: "var(--mm-frac)",
    softVar: "var(--mm-frac-soft)",
    borderVar: "var(--mm-frac-border)",
    moduleCountLabel: "17 درسًا في الكسور",
  },
  {
    id: "algebra",
    title: "الجبر والأنماط",
    subtitle: "x · y · f(x)",
    description:
      "فهم المتغيرات والمعادلات والتفكير الجبري باستخدام الميزان والتمثيل البياني.",
    symbol: "x=",
    colorVar: "var(--mm-alg)",
    softVar: "var(--mm-alg-soft)",
    borderVar: "var(--mm-alg-border)",
    moduleCountLabel: "قيد التطوير",
  },
  {
    id: "geometry",
    title: "الهندسة والقياس",
    subtitle: "△ · ∠ · m²",
    description:
      "استكشاف الأشكال والزوايا والمحيط والمساحة عبر أدوات رسم وتجربة تفاعلية.",
    symbol: "△∠",
    colorVar: "var(--mm-geom)",
    softVar: "var(--mm-geom-soft)",
    borderVar: "var(--mm-geom-border)",
    moduleCountLabel: "قيد التطوير",
  },
];

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: "division-lesson",
    domain: "arithmetic",
    kind: "lesson",
    title: "مفتاح القسمة",
    domainLabel: "الحساب · درس تفاعلي",
        description:
  "رحلة من شبه المحسوس (20÷5 بالتمر، بناء جدار طوب 3D، توزيع التفاح 47÷6) إلى القسمة المطوّلة ووضعيات مشكلة متدرجة.",
    symbol: "division",
    status: "available",
    href: "/lessons/division/",
    badge: "متاح الآن",
    estimatedMinutes: 12,
    searchTerms: [
      "قسمة", "حساب", "مجموعات", "باقي", "تمر",
      "طوب", "جدار", "طلاء", "بستان", "وضعية مشكلة",
      "ثلاثي الأبعاد", "division", "arithmetic",
    ],
  },
  {
    id: "fractions-world",
    domain: "numbers",
    kind: "lesson",
    title: "عالم الكسور",
    domainLabel: "الثالثة ابتدائي إلى الثانية متوسط",
    description: "من التقاسم بالتساوي إلى مقارنة الكسور وجمعها وطرحها وضربها، مع تمارين ورسوم متحرّكة.",
    symbol: "fractions",
    status: "available",
    href: "/lessons/fractions/",
    badge: "17 درسًا",
    searchTerms: ["كسور", "أعداد", "عشري", "البسط", "المقام", "الاختزال", "الرابعة", "الخامسة", "الأولى متوسط", "fractions", "decimals"],
  },
  {
    id: "long-division-ref",
    domain: "tools",
    kind: "reference",
    title: "مختبر القسمة المطوّلة",
    domainLabel: "أداة مرجعية · قابلة للتخصيص",
    description:
      "نموذج تفاعلي خطوة بخطوة لتتبع القسمة المطوّلة، المضاعفات، المنازل العشرية، والتقريب.",
    symbol: "house",
    status: "available",
    href: "/artifact/long-division/",
    badge: "أداة تفاعلية",
    estimatedMinutes: 6,
    searchTerms: [
      "مطولة",
      "مرجع",
      "عشري",
      "مضاعفات",
      "artifact",
      "reference",
      "long division",
    ],
  },
  {
    id: "multiplication-arrays",
    domain: "arithmetic",
    kind: "lesson",
    title: "مفتاح الضرب والمصفوفات",
    domainLabel: "الحساب · درس تفاعلي",
    description:
      "اكتشف علاقة الضرب بالجمع المتكرر والمصفوفات البصرية والأنماط الرقمية.",
    symbol: "multiply",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["ضرب", "مصفوفات", "جداول", "multiplication"],
  },
  {
    id: "ratios-percents",
    domain: "numbers",
    kind: "lab",
    title: "مختبر النسب المئوية",
    domainLabel: "الأعداد والكسور · أداة",
    description:
      "أداة بصرية لفهم التناسب والنسب المئوية في الحياة اليومية خطوة بخطوة.",
    symbol: "ratios",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["نسبة", "مئوية", "تناسب", "ratios", "percent"],
  },
  {
    id: "algebra-balance",
    domain: "algebra",
    kind: "lesson",
    title: "مدخل إلى الجبر والمعادلات",
    domainLabel: "الجبر والأنماط",
    description:
      "وازن كفّتي المعادلة وتعلّم إيجاد قيمة المتغير x بحدس بصري واضح.",
    symbol: "algebra",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["جبر", "معادلات", "متغيرات", "algebra"],
  },
  {
    id: "geometry-shapes",
    domain: "geometry",
    kind: "lesson",
    title: "اكتشف الهندسة والقياس",
    domainLabel: "الهندسة والقياس",
    description:
      "تعرّف على الزوايا والأشكال الهندسية واحسب المحيط والمساحة بالتحريك المباشر.",
    symbol: "geometry",
    status: "coming-soon",
    badge: "قريباً",
    searchTerms: ["هندسة", "زوايا", "مساحة", "محيط", "geometry"],
  },
];

export const PLATFORM_PRINCIPLES: PlatformPrinciple[] = [
  {
    id: "steps",
    icon: "layers",
    title: "خطوات بيدك أنت",
    desc: "كل شرح مرئي يتحرّك خطوة بخطوة عند ضغط «التالي» حتى تستوعب الفكرة قبل الانتقال.",
  },
  {
    id: "touch",
    icon: "touch",
    title: "مصمّم للهاتف أولاً",
    desc: "أزرار مريحة للمس، تخطيط مرن بدون قص أو تداخل، وتنقل سفلي سهل بإبهام اليد.",
  },
  {
    id: "offline",
    icon: "wifi",
    title: "يعمل بدون إنترنت (PWA)",
    desc: "ثبّته على الشاشة الرئيسية كأي تطبيق محلي وواصل التعلّم في أي وقت ومكان.",
  },
  {
    id: "clarity",
    icon: "compass",
    title: "أرقام موحّدة ووضوح تام",
    desc: "استخدام الأرقام القياسية 0–9 مع ألوان دلالية ثابتة تقلّل التشتّت وتوضح المعنى.",
  },
];
