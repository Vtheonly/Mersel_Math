(() => {
  "use strict";

  const EXAMPLES = [
    {
      id: "20-5",
      a: 20,
      b: 5,
      tag: "ابدأ هنا",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#TreePalm></use></svg>",
      scene: "dates",
      unitPlural: "حبات تمر",
      container: "صحن",
      containerPlural: "صحون",
      title: "ضيافة التمر (20 ÷ 5)",
      story:
        "أحضرت الأم 20 حبة تمر (دقلة نور) وتريد وضع 5 حبات في كل صحن للضيوف. كم صحناً كاملاً ستمتلئ؟",
    },
    {
      id: "120-12",
      a: 120,
      b: 12,
      tag: "جدار 3D",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#BrickWall></use></svg>",
      scene: "bricks",
      unitPlural: "طوبة",
      container: "صف",
      containerPlural: "صفوف",
      title: "بناء جدار بالطوب (120 ÷ 12)",
      story:
        "لدى البنّاء 120 طوبة، ويريد بناء جدار بوضع 12 طوبة في كل صف. كم صفّاً كاملاً يمكنه بناؤه؟",
    },
    {
      id: "125-12",
      a: 125,
      b: 12,
      tag: "باقٍ 3D",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Construction></use></svg>",
      scene: "bricks",
      unitPlural: "طوبة",
      container: "صف",
      containerPlural: "صفوف",
      title: "صفّ غير مكتمل (125 ÷ 12)",
      story:
        "وصلت 5 طوبات إضافية فأصبح لدينا 125 طوبة (12 في كل صف). كم صفّاً كاملاً نبني؟ وكم طوبة تبقى وتنقص لإكمال الصف الجديد؟",
    },
    {
      id: "47-6",
      a: 47,
      b: 6,
      tag: "البستان",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Apple></use></svg>",
      scene: "orchard",
      unitPlural: "تفاحة",
      container: "سلة",
      containerPlural: "سلال",
      title: "جني وتوزيع التفاح (47 ÷ 6)",
      story:
        "جنينا 47 تفاحة في البستان ونريد توزيعها بالتساوي على 6 سلال. كم تفاحة في كل سلة؟ وكم تفاحة ستتبقى؟",
    },
    {
      id: "15-3",
      a: 15,
      b: 3,
      tag: "تمهيد",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Notebook></use></svg>",
      scene: "groups",
      unitPlural: "كراريس",
      container: "رزمة",
      containerPlural: "رزم",
      title: "ترتيب الكراريس (15 ÷ 3)",
      story:
        "تملك سلمى 15 كراساً وتريد ربط كل 3 كراريس معاً في رزمة واحدة. كم رزمة تحصل عليها؟",
    },
    {
      id: "73-8",
      a: 73,
      b: 8,
      tag: "باقٍ",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Milk></use></svg>",
      scene: "groups",
      unitPlural: "علب عصير",
      container: "صندوق",
      containerPlural: "صناديق",
      title: "تعبئة صناديق العصير (73 ÷ 8)",
      story:
        "لدى صاحب محل 73 علبة عصير، وكل صندوق يتّسع لـ 8 علب فقط. كم صندوقاً كاملاً يملأ؟ وكم علبة تبقى خارج الصناديق؟",
    },
    {
      id: "54-6",
      a: 54,
      b: 6,
      tag: "",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#TreeDeciduous></use></svg>",
      scene: "groups",
      unitPlural: "شتلة زيتون",
      container: "صف",
      containerPlural: "صفوف",
      title: "غرس شتلات الزيتون (54 ÷ 6)",
      story:
        "أراد فلاح غرس 54 شتلة زيتون في صفوف متساوية، في كل صف 6 شتلات. كم صفّاً سيغرس؟",
    },
    {
      id: "72-5",
      a: 72,
      b: 5,
      tag: "قفزة 10×",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Library></use></svg>",
      scene: "groups",
      unitPlural: "كتاباً",
      container: "رف",
      containerPlural: "رفوف",
      title: "مكتبة المدرسة (72 ÷ 5)",
      story:
        "في مكتبة القسم 72 كتاباً، نضع 5 كتب في كل علبة. كيف نجد عدد العلب بسرعة باستعمال قفزة 10 مرات؟",
    },
    {
      id: "82-6",
      a: 82,
      b: 6,
      tag: "قفزة 10×",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Armchair></use></svg>",
      scene: "groups",
      unitPlural: "كرسياً",
      container: "صف",
      containerPlural: "صفوف",
      title: "قاعة الحفل (82 ÷ 6)",
      story:
        "رتّب التلاميذ 82 كرسياً بحيث يوجد 6 كراسٍ في كل صف. كم صفّاً كاملاً نحصل عليه؟ وكم كرسياً يتبقى؟",
    },
    {
      id: "64-8",
      a: 64,
      b: 8,
      tag: "",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Leaf></use></svg>",
      scene: "groups",
      unitPlural: "شجيرة",
      container: "صف",
      containerPlural: "صفوف",
      title: "حديقة الحي (64 ÷ 8)",
      story:
        "في حديقة الحي 64 شجيرة مزروعة في صفوف، كل صف يضم 8 شجيرات. كم صفّاً في الحديقة؟",
    },
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeChoices(answer, extras = []) {
    const set = new Set([answer, ...extras]);
    for (const off of [1, -1, 2, -2, 3]) {
      if (set.size >= 4) break;
      if (answer + off >= 0) set.add(answer + off);
    }
    return shuffle(Array.from(set).slice(0, 4));
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Graduated Algerian Real-World Problem Quiz Ladder:
   * Level 1: Semi-concrete pictorial scene (20 ÷ 5 dates or similar)
   * Level 2: Everyday exact division (school supplies / olive trees)
   * Level 3: Remainder problem (brick wall — remaining or missing to complete row!)
   * Level 4: No-overflow multiple choice (compare vs wall limit)
   * Level 5: Knowledge transfer decision problem (transport minibuses / whole paint buckets)
   */
  function buildGraduatedQuizDeck() {
    const l1Pool = [
      {
        a: 20,
        b: 5,
        story:
          "أحضرت الأم 20 حبة تمر وتريد وضع 5 حبات في كل صحن. انظر للصورة: كم صحناً كاملاً ستمتلئ؟",
        hint: "احسب عدد الصحون التي تكفي لـ 5 حبات في كل مرة حتى نصل إلى 20.",
      },
      {
        a: 18,
        b: 3,
        story:
          "جمع أمين 18 تفاحة ووضع 3 تفاحات في كل كيس. انظر للرسم: كم كيساً يملأ؟",
        hint: "اجمع 3 في كل مرة: 3، 6، 9، 12، 15، 18.",
      },
    ];
    const l2Pool = [
      {
        a: 24,
        b: 4,
        story:
          "وزّعت الأستاذة 24 كراساً بحيث وضعت 4 كراريس في كل كومة. كم كومة حصلت عليها؟",
        hint: "ما العدد الذي نضربه في 4 ليعطينا 24؟",
      },
      {
        a: 36,
        b: 6,
        story:
          "غرس عمّي 36 شتلة زيتون في صفوف، كل صف فيه 6 شتلات. كم صفّاً كاملاً غرس؟",
        hint: "جرّب جدول الضرب للعدد 6 حتى تصل إلى 36.",
      },
      {
        a: 42,
        b: 7,
        story:
          "لدى مكتبة 42 قلماً، وتضع 7 أقلام في كل علبة. كم علبة كاملة ستُحضّر؟",
        hint: "فكّر: 7 × كم = 42؟",
      },
    ];
    const l3Brick = pickOne([
      { a: 125, b: 12, askMissing: false },
      { a: 125, b: 12, askMissing: true },
      { a: 73, b: 8, askMissing: false },
    ]);
    const l3Q = Math.floor(l3Brick.a / l3Brick.b);
    const l3R = l3Brick.a % l3Brick.b;
    const l3Missing = l3Brick.b - l3R;

    const l4 = pickOne([
      { a: 73, b: 8 },
      { a: 50, b: 7 },
      { a: 41, b: 6 },
    ]);
    const l4Q = Math.floor(l4.a / l4.b);

    const l5 = pickOne([
      {
        mode: "transport",
        a: 29,
        b: 6,
        story:
          "في رحلة مدرسية بالجزائر، لدينا 29 تلميذاً وكل حافلة صغيرة تتّسع لـ 6 تلاميذ فقط. كم حافلة نحتاج لنقل جميع التلاميذ؟",
        hint: "4 حافلات تنقل 24 تلميذاً فقط. هل نترك الـ 5 الباقين في المدرسة أم نضيف حافلة أخرى؟",
        answer: 5,
        eqHTML: `<span class="c-div">29</span> ÷ <span class="c-dvs">6</span> = <span class="c-quo">4</span> <span style="font-size:18px;color:var(--rem)">باقي 5</span> ← <span class="q-blank" id="padEqBlank">?</span> حافلات`,
        explain:
          "6 × 4 = 24 ويبقى 5 تلاميذ! لنقل الجميع دون أن يتخلّف أحد، نحتاج 4 + 1 = 5 حافلات.",
      },
      {
        mode: "paint",
        a: 20,
        b: 8,
        story:
          "مساحة جدار الغرفة 20 م²، وكل دلو طلاء (1 لتر) يغطي 8 م². كم دلواً كاملاً يجب شراؤه لطلاء الجدار كله؟",
        hint: "دلوان يغطّيان 16 م² فقط ويبقى 4 م² غير مطلية. كم دلواً نشتري؟",
        answer: 3,
        eqHTML: `<span class="c-div">20</span> ÷ <span class="c-dvs">8</span> = <span class="c-quo">2</span> <span style="font-size:18px;color:var(--rem)">باقي 4 م²</span> ← <span class="q-blank" id="padEqBlank">?</span> دلاء`,
        explain:
          "2 × 8 = 16 م² ويتبقّى 4 م² تحتاج لطلاء؛ لذلك لا بد من شراء الدلو الثالث (3 دلاء كاملة).",
      },
    ]);

    const q1 = pickOne(l1Pool);
    const q1Ans = q1.a / q1.b;
    const q2 = pickOne(l2Pool);
    const q2Ans = q2.a / q2.b;

    return [
      {
        level: "المستوى 1 · شبه محسوس بالصور",
        type: "choice",
        showPictorialBeforeAnswer: true,
        prompt: q1.story,
        hint: q1.hint,
        a: q1.a,
        b: q1.b,
        q: q1Ans,
        r: 0,
        eqHTML: `<span class="c-div">${q1.a}</span> ÷ <span class="c-dvs">${q1.b}</span> = <span class="q-blank">?</span>`,
        answer: q1Ans,
        options: makeChoices(q1Ans),
        explain: `وزّعنا ${q1.a} إلى مجموعات من ${q1.b}، فامتلأت ${q1Ans} مجموعات كاملة بالضبط.`,
        wrongFeedback: (val) =>
          val > q1Ans
            ? `لو كانت ${val} مجموعات كاملة لاحتجنا إلى ${val * q1.b}، وهذا أكثر من ${q1.a}!`
            : `لو صنعنا ${val} مجموعات فقط لاستعملنا ${val * q1.b} وبقي ${q1.a - val * q1.b} يمكن بها إكمال مجموعة أخرى.`,
      },
      {
        level: "المستوى 2 · وضعية حياتية بسيطة",
        type: "choice",
        prompt: q2.story,
        hint: q2.hint,
        a: q2.a,
        b: q2.b,
        q: q2Ans,
        r: 0,
        eqHTML: `<span class="c-div">${q2.a}</span> ÷ <span class="c-dvs">${q2.b}</span> = <span class="q-blank">?</span>`,
        answer: q2Ans,
        options: makeChoices(q2Ans),
        explain: `لأن ${q2.b} × ${q2Ans} = ${q2.a}، إذن عدد المجموعات الكاملة هو ${q2Ans}.`,
        wrongFeedback: (val) =>
          `تحقّق بالضرب العكسي: ${q2.b} × ${val} = ${q2.b * val} وليس ${q2.a}.`,
      },
      {
        level: "المستوى 3 · مشكلة واقعية مع باقٍ",
        type: "choice",
        prompt: l3Brick.askMissing
          ? `لدى بنّاء ${l3Brick.a} طوبة (12 في كل صف). بنى ${l3Q} صفوف وبقيت ${l3R} طوبات. كم طوبة تنقصه لإكمال الصف الـ ${l3Q + 1}؟`
          : `لدى بنّاء ${l3Brick.a} طوبة، يضع ${l3Brick.b} طوبة في كل صف. بعد إكمال ${l3Q} صفوف، كم طوبة ستتبقى خارج الصفوف الكاملة؟`,
        hint: l3Brick.askMissing
          ? `كل صف يحتاج ${l3Brick.b} طوبة، ولدينا الآن ${l3R} فقط. احسب: ${l3Brick.b} − ${l3R}.`
          : `اضرب ${l3Brick.b} × ${l3Q} لتعرف الطوب المستعمل، ثم اطرحه من ${l3Brick.a}.`,
        a: l3Brick.a,
        b: l3Brick.b,
        q: l3Q,
        r: l3R,
        eqHTML: l3Brick.askMissing
          ? `<span class="c-rem">${l3R}</span> + <span class="q-blank">?</span> = <span class="c-dvs">${l3Brick.b}</span>`
          : `<span class="c-div">${l3Brick.a}</span> ÷ <span class="c-dvs">${l3Brick.b}</span> = <span class="c-quo">${l3Q}</span> <span style="font-size:19px;color:var(--rem)">والباقي</span> <span class="q-blank">?</span>`,
        answer: l3Brick.askMissing ? l3Missing : l3R,
        options: makeChoices(
          l3Brick.askMissing ? l3Missing : l3R,
          l3Brick.askMissing ? [l3R, l3Brick.b] : [0, l3Missing],
        ),
        explain: l3Brick.askMissing
          ? `الصف غير المكتمل به ${l3R} طوبات، لذلك ينقصنا ${l3Brick.b} − ${l3R} = ${l3Missing} طوبات ليصبح كاملاً.`
          : `استعملنا ${l3Brick.b} × ${l3Q} = ${l3Brick.b * l3Q} طوبة، فتبقّت ${l3Brick.a} − ${l3Brick.b * l3Q} = ${l3R} طوبات.`,
        wrongFeedback: (val) =>
          l3Brick.askMissing
            ? `انظر إلى الصف الأخير: لو أضفنا ${val} إلى ${l3R} لصار المجموع ${l3R + val} وليس ${l3Brick.b}!`
            : `لو كان الباقي ${val} مع ${l3Q} صفوف لكان المجموع ${l3Q * l3Brick.b + val} وليس ${l3Brick.a}.`,
      },
      {
        level: "المستوى 4 · لا نتجاوز الحدّ المتوفّر",
        type: "choice",
        prompt: `لديك ${l4.a} طوبة وتريد صفوفاً من ${l4.b} طوبات. أي مقدار مستعمل هو الأقرب دون تجاوز ${l4.a}؟`,
        hint: `قارن بين ${l4.b} × ${l4Q} و${l4.b} × ${l4Q + 1}: أيهما لا يتعدّى ${l4.a}؟`,
        a: l4.a,
        b: l4.b,
        q: l4Q,
        r: l4.a % l4.b,
        eqHTML: `<span class="c-dvs">${l4.b}</span> × ? ≤ <span class="c-div">${l4.a}</span>`,
        answer: l4Q * l4.b,
        options: shuffle([
          (l4Q - 1) * l4.b,
          l4Q * l4.b,
          (l4Q + 1) * l4.b,
          (l4Q + 2) * l4.b,
        ]),
        explain: `${l4Q * l4.b} ≤ ${l4.a} <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg> أما ${(l4Q + 1) * l4.b} فيتجاوز ${l4.a} بـ ${(l4Q + 1) * l4.b - l4.a}!`,
        wrongFeedback: (val) =>
          val > l4.a
            ? `انتبه! ${val} أكبر من ${l4.a} (تجاوزنا الكمية المتوفرة بـ ${val - l4.a}).`
            : `يمكنك بناء صف إضافي! ${val} أصغر كثيراً من ${l4.a} ويبقى ${l4.a - val}.`,
      },
      {
        level: "المستوى 5 · قرار واقعي (نقل المعرفة)",
        type: "pad",
        prompt: l5.story,
        hint: l5.hint,
        a: l5.a,
        b: l5.b,
        q: Math.floor(l5.a / l5.b),
        r: l5.a % l5.b,
        eqHTML: l5.eqHTML,
        answer: l5.answer,
        explain: l5.explain,
        wrongFeedback: (val) =>
          val === Math.floor(l5.a / l5.b)
            ? `انتبه! ${val} تغطي ${val * l5.b} فقط ويبقى ${l5.a % l5.b} دون تغطية — لا تنسَ الحاجة لوحدة إضافية!`
            : `جرّب الحساب: ${val} × ${l5.b} = ${val * l5.b} مقارنة بـ ${l5.a}.`,
      },
    ];
  }

  window.MerselScenarios = { EXAMPLES, buildGraduatedQuizDeck };
})();
