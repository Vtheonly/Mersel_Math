(() => {
  "use strict";

  /* ===================== Helpers & Unified Platform Storage ===================== */
  const $ = (id) => document.getElementById(id);
  const {moveStep} = window.MerselSteps;
  const REDUCED =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k, fallback) {
      try {
        const v = localStorage.getItem("mersel_div_" + k);
        return v === null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("mersel_div_" + k, JSON.stringify(v));
      } catch {}
    },
  };

  /* ===================== Web Audio Sound Effects ===================== */
  let soundOn = store.get("sound", true);
  let audioCtx = null;

  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }
  function tone(
    freq,
    dur = 0.09,
    type = "sine",
    vol = 0.08,
    delay = 0,
    freqEnd = null,
  ) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {}
  }
  const sfx = {
    pop() {
      tone(520, 0.075, "triangle", 0.07, 0, 680);
    },
    hop(i = 0) {
      const scale = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
      tone(
        scale[i % scale.length],
        0.1,
        "triangle",
        0.065,
        0,
        scale[i % scale.length] * 1.12,
      );
    },
    bonk() {
      tone(190, 0.18, "sawtooth", 0.055, 0, 110);
    },
    chime() {
      tone(523, 0.14, "sine", 0.08, 0);
      tone(659, 0.14, "sine", 0.08, 0.08);
      tone(784, 0.22, "sine", 0.09, 0.16);
    },
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(f, 0.22, "triangle", 0.085, i * 0.09),
      );
    },
  };
  function updateSoundBtn() {
    $("soundToggle").innerHTML = soundOn ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Volume2></use></svg>" : "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#VolumeX></use></svg>";
  }
  updateSoundBtn();
  $("soundToggle").addEventListener("click", () => {
    soundOn = !soundOn;
    store.set("sound", soundOn);
    updateSoundBtn();
    if (soundOn) sfx.pop();
  });

  // Optional pop feedback when tapping unified install button (modal & SW live in mersel-pwa.js)
  $("installBtn")?.addEventListener("click", () => sfx.pop());

  /* ===================== Stars, Unified Progress & Confetti ===================== */
  function getSharedStars() {
    return window.MerselProgress
      ? window.MerselProgress.get().stars
      : store.get("stars", 0);
  }
  function getSharedDoneLessons() {
    return window.MerselProgress
      ? window.MerselProgress.getTopicLessons("division")
      : store.get("doneLessons", []);
  }

  let stars = getSharedStars();
  let doneLessons = getSharedDoneLessons();
  $("starCount").textContent = stars;

  function syncStarUI(newTotal) {
    stars = newTotal;
    $("starCount").textContent = stars;
    const pill = $("starPill");
    pill.classList.remove("bump");
    void pill.offsetWidth;
    pill.classList.add("bump");
  }

  function addStars(n = 1) {
    if (window.MerselProgress) {
      const state = window.MerselProgress.addStars(n, "division-lesson");
      syncStarUI(state.stars);
    } else {
      stars += n;
      store.set("stars", stars);
      syncStarUI(stars);
    }
  }

  function markExampleComplete(exId) {
    if (window.MerselProgress) {
      const { state, isNew } = window.MerselProgress.markLessonComplete(
        "division",
        exId,
        "division-lesson",
      );
      doneLessons = window.MerselProgress.getTopicLessons("division");
      if (isNew) syncStarUI(state.stars);
    } else if (!doneLessons.includes(exId)) {
      doneLessons.push(exId);
      store.set("doneLessons", doneLessons);
      addStars(1);
    }
  }

  window.MerselProgress?.setRecentModule?.("division-lesson");

  const confettiCanvas = $("confettiCanvas");
  const cCtx = confettiCanvas.getContext("2d");
  let particles = [];
  let confettiRaf = null;

  function launchConfetti(count = 42) {
    if (REDUCED) return;
    const w = (confettiCanvas.width = window.innerWidth);
    const h = (confettiCanvas.height = window.innerHeight);
    const colors = [
      "#26a36e",
      "#f4b93b",
      "#216ca8",
      "#6d4aa6",
      "#ef6c57",
      "#ffffff",
    ];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: w * (0.25 + Math.random() * 0.5),
        y: h * 0.35 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 11,
        vy: -6 - Math.random() * 8,
        size: 6 + Math.random() * 7,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 65 + Math.random() * 40,
        shape: Math.random() > 0.45 ? "rect" : "circle",
      });
    }
    if (!confettiRaf) tickConfetti();
  }
  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vrot;
      p.life--;
      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rot * Math.PI) / 180);
      cCtx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      cCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        cCtx.fill();
      } else {
        cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      cCtx.restore();
      return p.life > 0;
    });
    if (particles.length) confettiRaf = requestAnimationFrame(tickConfetti);
    else {
      confettiRaf = null;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ===================== Mascot SVG ("مرسال") ===================== */
  function mascotSVG(mood = "happy") {
    let eyes = `
    <circle cx="22" cy="28" r="3.6" fill="#18382b"/>
    <circle cx="34" cy="28" r="3.6" fill="#18382b"/>
    <circle cx="23.2" cy="26.8" r="1.3" fill="#fff"/>
    <circle cx="35.2" cy="26.8" r="1.3" fill="#fff"/>`;
    let mouth = `<path d="M23 36 Q28 41 33 36" fill="none" stroke="#18382b" stroke-width="2.6" stroke-linecap="round"/>`;
    let brow = "";
    let spark = "";
    if (mood === "thinking") {
      eyes = `
      <circle cx="22" cy="27" r="3.5" fill="#18382b"/>
      <circle cx="34" cy="27" r="3.5" fill="#18382b"/>
      <circle cx="23.5" cy="25.8" r="1.2" fill="#fff"/>
      <circle cx="35.5" cy="25.8" r="1.2" fill="#fff"/>`;
      brow = `<path d="M18 21 L25 22" stroke="#18382b" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M31 20 Q34.5 18 38 20" fill="none" stroke="#18382b" stroke-width="2.2" stroke-linecap="round"/>`;
      mouth = `<path d="M24 37 Q28 35 32 37" fill="none" stroke="#18382b" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (mood === "oops") {
      eyes = `
      <circle cx="22" cy="28" r="4" fill="#18382b"/>
      <circle cx="34" cy="28" r="4" fill="#18382b"/>
      <circle cx="23.2" cy="26.5" r="1.4" fill="#fff"/>
      <circle cx="35.2" cy="26.5" r="1.4" fill="#fff"/>`;
      mouth = `<ellipse cx="28" cy="38" rx="4" ry="4.5" fill="#cf483a"/>`;
    } else if (mood === "wow") {
      mouth = `<path d="M21 35 Q28 45 35 35 Z" fill="#cf483a" stroke="#18382b" stroke-width="2"/>`;
      spark = `<use href="/assets/lucide.svg#Sparkles" x="42" width="14" height="14"/>`;
    }
    return `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
    ${spark}
    <rect x="6" y="10" width="44" height="40" rx="18" fill="#2a8d64" stroke="#164b35" stroke-width="2.5"/>
    <rect x="11" y="15" width="34" height="30" rx="13" fill="#e9f8f0"/>
    <circle cx="17" cy="34" r="3.4" fill="#f5a593" opacity=".75"/>
    <circle cx="39" cy="34" r="3.4" fill="#f5a593" opacity=".75"/>
    <path d="M24 10 L28 3 L32 10" fill="#f4b93b" stroke="#b97b10" stroke-width="1.8" stroke-linejoin="round"/>
    ${brow}${eyes}${mouth}
  </svg>`;
  }

  /* ===================== Item Theme SVGs for Pack Game ===================== */
  const THEMES = [
    {
      id: "marble",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Circle></use></svg>",
      svg: () =>
        `<svg viewBox="0 0 32 32"><defs><radialGradient id="mg" cx="35%" cy="30%"><stop offset="0%" stop-color="#8cd0ff"/><stop offset="70%" stop-color="#216ca8"/><stop offset="100%" stop-color="#13456e"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#mg)"/><ellipse cx="12" cy="11" rx="4" ry="2.5" fill="#fff" opacity=".55" transform="rotate(-25 12 11)"/></svg>`,
    },
    {
      id: "apple",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Apple></use></svg>",
      svg: () =>
        `<svg viewBox="0 0 32 32"><path d="M16 9 C16 5,20 3,22 4" fill="none" stroke="#6f4e28" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="19.5" cy="7.5" rx="4" ry="2.2" fill="#2c9c64" transform="rotate(-25 19.5 7.5)"/><path d="M16 10 C10 8,5 12,6 19 C7 26,12 29,16 27 C20 29,25 26,26 19 C27 12,22 8,16 10Z" fill="#e54f44"/><ellipse cx="11.5" cy="15" rx="2.3" ry="3.8" fill="#fff" opacity=".35" transform="rotate(15 11.5 15)"/></svg>`,
    },
    {
      id: "star",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Star></use></svg>",
      svg: () =>
        `<svg viewBox="0 0 32 32"><path d="M16 3 L19.8 11.2 L29 12.2 L22.2 18.4 L24.1 27.5 L16 22.9 L7.9 27.5 L9.8 18.4 L3 12.2 L12.2 11.2 Z" fill="#f4b93b" stroke="#c9860d" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "cookie",
      icon: "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Cookie></use></svg>",
      svg: () =>
        `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#d99a52" stroke="#9e6529" stroke-width="1.8"/><circle cx="11" cy="12" r="2.2" fill="#5d3616"/><circle cx="20" cy="11" r="1.9" fill="#5d3616"/><circle cx="15" cy="19" r="2.3" fill="#5d3616"/><circle cx="21" cy="21" r="1.8" fill="#5d3616"/><circle cx="10" cy="21" r="1.6" fill="#5d3616"/></svg>`,
    },
  ];
  let gameThemeId = "apple";

  /* ===================== Lesson Data (6 Click-Controlled Steps Each) ===================== */
  const EXAMPLES = window.MerselScenarios?.EXAMPLES || [
    { id: "15-3", a: 15, b: 3, tag: "تمهيد" },
    { id: "54-6", a: 54, b: 6, tag: "" },
    { id: "73-8", a: 73, b: 8, tag: "باقٍ" },
    { id: "72-5", a: 72, b: 5, tag: "قفزة 10×" },
    { id: "82-6", a: 82, b: 6, tag: "قفزة 10×" },
    { id: "24-4", a: 24, b: 4, tag: "" },
    { id: "17-5", a: 17, b: 5, tag: "باقٍ" },
    { id: "36-9", a: 36, b: 9, tag: "" },
    { id: "95-12", a: 95, b: 12, tag: "باقٍ" },
    { id: "84-7", a: 84, b: 7, tag: "" },
    { id: "64-8", a: 64, b: 8, tag: "" },
  ];

  function buildSteps(a, b) {
    const q = Math.floor(a / b);
    const r = a % b;
    const used = q * b;
    const nextMul = (q + 1) * b;
    const overBy = nextMul - a;
    const hasTurbo = q > 10;
    const extraQ = q - 10;

    if (curEx.scene === "orchard") {
      return Array.from({length:q+2}, (_,i) => {
        const rounds = Math.min(q, i);
        const final = i > q;
        return {
          kind: "orchard", rounds, mood: final ? "wow" : "happy",
          title: final ? "لماذا نتوقّف هنا؟" : i ? "جولة التوزيع " + i : "نعرف عدد السلال ونبحث عن نصيب كل سلة",
          text: final ? `بقيت ${r} تفاحات، وهي أقلّ من عدد السلال. لا نستطيع إعطاء تفاحة أخرى لكلّ سلة. نتحقّق: <b dir="ltr">${b} × ${q} + ${r} = ${a}</b>.`
            : i ? `أعطينا كل سلة تفاحة إضافية. في كل سلة الآن ${i}. بقي في الصندوق <b dir="ltr">${a} − ${b} × ${i} = ${a-b*i}</b>.` : curEx.story,
          look: final ? "عدد الجولات هو نصيب السلة الواحدة." : "في كل جولة نوزّع تفاحة واحدة على كل سلة. هل تكفي التفاحات لجولة أخرى؟"
        };
      });
    }

    const steps = [
      {
        title: "1. افهم السؤال",
        mood: "happy",
        text: `لدينا <b class="c-div num">${a}</b> شيئاً. نريد وضع <b class="c-dvs num">${b}</b> في كل مجموعة. كم مجموعة كاملة نستطيع صنعها؟`,
        look: `انظر إلى الكومة الزرقاء (${a}) وإلى السلة الفارغة التي تتسع لـ ${b} فقط.`,
        kind: "intro",
      },
      {
        title: "2. نعبّئ المجموعات",
        mood: "wow",
        text: hasTurbo
          ? `العدد كبير! نملأ أول <b class="num c-quo">10</b> مجموعات (${b * 10})، ثم نضيف <b class="num c-quo">${extraQ}</b> مجموعات أخرى (${extraQ * b}). المجموع <b class="num c-quo">${q}</b> مجموعات!`
          : `نوزّع الأشياء <b class="num c-dvs">${b}</b> في كل سلة. كلما امتلأت سلة، يقل عدد الكومة وتزداد المجموعات!`,
        look:
          r > 0
            ? `راقب العداد الأخضر وهو يصعد إلى ${q}، والباقي الذهبي (${r}) في الأسفل!`
            : `راقب الكومة وهي تنقص حتى 0! كل الأشياء دخلت في ${q} سلال.`,
        kind: "pack",
      },
      {
        title: "3. قفزات على خط الأعداد",
        mood: "happy",
        text: hasTurbo
          ? `بدلاً من العد البطيء: قفزة عملاقة <b class="num c-dvs">+${b * 10}</b> (أي 10 مجموعات!) ثم <b class="num c-quo">${extraQ}</b> قفزات صغيرة بـ <b class="num c-dvs">+${b}</b> لنصل إلى <b class="num c-quo">${used}</b>.`
          : `كل قفزة تساوي <b class="num c-dvs">+${b}</b>. عدد القفزات هو نفسه عدد المجموعات: <b class="num c-quo">${q}</b> قفزات!`,
        look:
          r > 0
            ? `انظر أين هبطت القفزة الأخيرة: عند ${used} قبل الجدار الأزرق (${a}) مباشرة!`
            : `رائع! القفزة الأخيرة هبطت بالضبط على الجدار الأزرق ${a}!`,
        kind: "numberline",
      },
      {
        title: "4. لماذا لا نختار مجموعة أخرى؟",
        mood: r > 0 ? "oops" : "thinking",
        text: `<b class="num">${b} × ${q} = ${used}</b> يناسب داخل <b class="num c-div">${a}</b>. أما <b class="num">${b} × ${q + 1} = ${nextMul}</b> فيتجاوز <b class="num c-div">${a}</b> بمقدار <b class="num c-over">${overBy}</b>!`,
        look: `قارن الشريط الأخضر (${used}) بالشريط الأحمر (${nextMul}) الذي يخرج بعد الخط المنقّط ${a}!`,
        kind: "compare",
      },
      {
        title: "5. الباقي وبيت القسمة",
        mood: r > 0 ? "thinking" : "wow",
        text:
          r > 0
            ? `استعملنا <b class="num c-quo">${used}</b> من أصل <b class="num c-div">${a}</b>. نطرح: <b class="num">${a} − ${used} = ${r}</b>. بقي <b class="num c-rem">${r}</b> وهو أصغر من <b class="num c-dvs">${b}</b>.`
            : `استعملنا <b class="num c-quo">${used}</b> بالضبط! نطرح: <b class="num">${a} − ${used} = 0</b>. إذن القسمة تامة ولا يوجد باقٍ!`,
        look: `انظر إلى الرقم الذهبي (${r}) في الشريط وفي أسفل بيت القسمة!`,
        kind: "remainder",
      },
      {
        title: "6. التحقق السحري بالضرب",
        mood: "wow",
        text:
          r > 0
            ? `نرجع إلى البداية: <b class="num">${b} × ${q} + ${r} = ${a}</b>! حلّك صحيح <span class="num">100%</span>!`
            : `نرجع إلى البداية: <b class="num">${b} × ${q} = ${a}</b>! حلّك صحيح <span class="num">100%</span>!`,
        look: `الألوان تحكي القصة: البنفسجي × الأخضر${r > 0 ? " + الذهبي" : ""} = الأزرق!`,
        kind: "verify",
      },
    ];
    if (curEx.scene === "bricks") {
      steps[0].text = curEx.story;
      steps[0].look = "اضغط على التالي لبناء صف واحد في كل مرة.";
      steps.splice(1, 1, ...Array.from({length:q}, (_, i) => ({
        kind:"pack", rows:i+1, mood:"wow", title:"القسمة بالتجميع · الصف " + (i+1),
        text:`استعملنا <b dir="ltr">${i+1} × ${b} = ${(i+1)*b}</b> طوبة. المتبقي <b dir="ltr">${a} − ${(i+1)*b} = ${a-(i+1)*b}</b>.`,
        look:i+1 === q && r ? "لاحظ الطوب المتبقي والفراغات في الصف الأخير." : "كل صفّ كامل يضيف واحدًا إلى حاصل القسمة. هل بقي ما يكفي لصفّ آخر؟"
      })));
      // Keep the proof in the same units and the same scene.
      steps.splice(q+1, steps.length, {
        kind:"proof", rows:q, mood:"wow", title:"تحقّق من عدد الصفوف",
        text:`<b dir="ltr">${b} × ${q} + ${r} = ${a}</b>. ${r ? "بقيت "+r+" طوبات. ينقصنا "+(b-r)+" لإكمال صفّ جديد." : "استعملنا كل الطوب دون باقٍ."}`,
        look:"كل صف مجموعة. عدد الصفوف الكاملة هو حاصل القسمة، والطوب خارجها هو الباقي."
      });
    }
    return steps;
  }

  /* ===================== Step Animation Timer Manager ===================== */
  let animTimers = [];
  let animToken = 0;
  let activeWorld;
  let camera = {};
  let requestedMode="build";
  function clearAnimTimers() {
    if(activeWorld?.getState){
      const {view,rotX,rotY,zoom}=activeWorld.getState();
      camera={view,rotX,rotY,zoom};
    }
    activeWorld?.destroy();
    activeWorld = null;
    animTimers.forEach((t) => clearTimeout(t));
    animTimers = [];
    animToken++;
  }
  function later(fn, ms, token) {
    const id = setTimeout(() => {
      if (token === animToken) fn();
    }, ms);
    animTimers.push(id);
  }

  /* ===================== State for Lesson ===================== */
  let curEx = EXAMPLES[0];
  let curStep = 0;
  let selectedEqPart = null;

  function renderTabs() {
    const wrap = $("exampleTabs");
    wrap.innerHTML = EXAMPLES.map((ex) => {
      const active = ex.id === curEx.id ? " active" : "";
      const done = doneLessons.includes(ex.id)
        ? `<span class="done-star"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Star></use></svg></span>`
        : "";
      return `<button class="tab${active}" type="button" role="tab" data-id="${ex.id}" aria-selected="${ex.id === curEx.id}">${ex.scene==="bricks"?"<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#BrickWall></use></svg> ":""}<bdi dir="ltr">${ex.a} ÷ ${ex.b}</bdi>${done}</button>`;
    }).join("");
  }

  function renderEqStage() {
    const banner = $("scenarioBanner");
    if (banner) {
      banner.innerHTML = curEx.story
        ? `<div class="da-bridge-head"><span>${curEx.icon || "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#BookOpen></use></svg>"} وضعية من الواقع — ${curEx.title || ""}</span><small>شبه محسوس ← مجرد</small></div>
           <p style="margin:0;font-size:13.5px;line-height:1.8;color:var(--mm-ink)">${curEx.story}</p>`
        : "";
    }
    const { a, b } = curEx;
    const q = Math.floor(a / b),
      r = a % b;
    const sharing = curEx.scene === "orchard";
    const reveal = sharing || curEx.scene === "bricks" ? curStep >= q : curStep > 0;
    const row = $("eqRow");
    row.innerHTML = `
    <button type="button" class="eq-part p-div${selectedEqPart === "div" ? " selected" : ""}" data-part="div">${a}<small>المقسوم</small></button>
    <span class="eq-op">÷</span>
    <button type="button" class="eq-part p-dvs${selectedEqPart === "dvs" ? " selected" : ""}" data-part="dvs">${b}<small>${sharing ? "عدد السلال" : "حجم المجموعة"}</small></button>
    <span class="eq-op">=</span>
    <button type="button" class="eq-part p-quo${selectedEqPart === "quo" ? " selected" : ""}" data-part="quo">${reveal ? q : "؟"}<small>${sharing ? "نصيب السلة" : "المجموعات"}</small></button>
    ${reveal && r > 0 ? `<button type="button" class="eq-part p-rem${selectedEqPart === "rem" ? " selected" : ""}" data-part="rem">باقي ${r}<small>المتبقي</small></button>` : ""}
  `;
    const msgs = {
      div: `العدد الكبير <b class="c-div num">${a}</b>: هو كل الأشياء التي نملكها في البداية!`,
      dvs: `العدد <b class="c-dvs num">${b}</b>: نضع <b class="num">${b}</b> أشياء داخل كل مجموعة واحدة.`,
      quo: !reveal ? "كم مجموعة كاملة تتوقع؟" : `الناتج <b class="c-quo num">${q}</b>: هذا هو عدد المجموعات الكاملة التي صنعناها.`,
      rem: `الباقي <b class="c-rem num">${r}</b>: بقي <b class="num">${r}</b> خارج السلال لأنه أصغر من <b class="num">${b}</b>.`,
    };
    if (sharing) {
      msgs.dvs = "هذا عدد السلال التي نوزّع عليها التفاح بالتساوي.";
      msgs.quo = reveal ? "وضعنا "+q+" تفاحات في كل سلة." : "كم تفاحة ستحصل عليها كل سلة؟";
    }
    const bubble = $("eqBubble");
    bubble.innerHTML = selectedEqPart
      ? `<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Lightbulb></use></svg> ${msgs[selectedEqPart]}`
      : `<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Hand></use></svg> اضغط على أي عدد فوق لتفهم معناه!`;
    bubble.classList.remove("pop");
    void bubble.offsetWidth;
    bubble.classList.add("pop");
  }

  $("exampleTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    const ex = EXAMPLES.find((x) => x.id === btn.dataset.id);
    if (!ex) return;
    sfx.pop();
    selectExample(ex);
  });

  function selectExample(ex, paint = false) {
    clearAnimTimers();
    camera = ex.id === "125-12" ? {view:"front",rotX:0,rotY:0} : {};
    requestedMode = paint ? "paint" : "build";
    curEx = ex;
    curStep = 0;
    selectedEqPart = null;
    renderTabs();
    renderStep();
    $("stepHeading").scrollIntoView({block:"start"});
  }

  $("eqRow").addEventListener("click", (e) => {
    const p = e.target.closest(".eq-part");
    if (!p) return;
    sfx.pop();
    selectedEqPart = p.dataset.part;
    renderEqStage();
  });

  /* ===================== Shared Visual Builders ===================== */
  function buildNumberLineSVG(a, b, animate = true) {
    const q = Math.floor(a / b);
    const r = a % b;
    const used = q * b;
    if (a === 0 || b <= 0) {
      return `<div style="padding:18px;font-weight:700;color:var(--muted)">العدد <span class="num">0</span> — لا توجد قفزات!</div>`;
    }

    // Keep a single linear scale. Combine jumps when individual ticks would collide.
    const hops = [];
    let pos = 0;
    function addHop(count, over = false) {
      const jump = count * b;
      hops.push({ from: pos, to: pos + jump, over, turbo: count > 1,
        label: count > 1 ? `+${jump}` : `+${b}` });
      pos += jump;
    }
    if (!q) addHop(1, true);
    else if (q > 14) {
      for (let i = 1; i <= 5; i++) {
        addHop(Math.floor(i * q / 5) - Math.floor((i - 1) * q / 5));
      }
    } else {
      if (q > 10) addHop(10);
      while (pos < used) addHop(1);
    }

    const W = 440, H = 179, L = 22, R = 24, baseY = 133;
    const axisMax = Math.max(a, b);
    const toX = (v) => L + (v / axisMax) * (W - L - R);

    let arcs = "";
    let points = "";
    hops.forEach((h, i) => {
      const x1 = toX(h.from),
        x2 = toX(h.to);
      const span = Math.max(20, x2 - x1);
      const arcH = h.turbo ? 76 : Math.min(72, Math.max(36, span * 0.56));
      const midX = (x1 + x2) / 2;
      const ctrlY = baseY - arcH;
      const stroke = h.over ? "#cf483a" : h.turbo ? "#6d4aa6" : "#1d8a5b";
      const sw = h.turbo ? 4.2 : 3.4;
      const dashAttr = h.over ? `stroke-dasharray="7 6"` : "";
      const delay = animate && !REDUCED ? (i * 0.17).toFixed(2) : "0";
      const cls = animate && !REDUCED && !h.over ? "nl-arc" : "";
      const labelColor = h.over ? "#b42e20" : h.turbo ? "#5b3694" : "#156d47";
      const labelY = Math.max(22, baseY - arcH * 0.62 - 6);
      const lblText = h.label;
      arcs += `
      <path class="${cls}" pathLength="100" d="M ${x1} ${baseY} Q ${midX} ${ctrlY} ${x2} ${baseY}"
        fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${dashAttr}
        style="animation-delay:${delay}s"/>
      ${
        lblText
          ? `<text x="${midX}" y="${labelY}" text-anchor="middle" fill="${labelColor}" font-family="Fredoka,sans-serif" font-size="${h.turbo ? 15 : 13.5}" font-weight="700"
        ${animate && !REDUCED ? `opacity="0" style="animation:fadeIn .25s ${delay}s forwards"` : ""}>${lblText}</text>`
          : ""
      }
    `;
      const isLast = !h.over && i === hops.length - 1;
      const tickY = baseY + (i % 2 === 0 && hops.length > 6 && !isLast ? 38 : 24);
      points += `
      <circle cx="${x2}" cy="${baseY}" r="${isLast ? 8 : 5.5}" fill="${h.over ? "#cf483a" : isLast ? "#f4b93b" : "#1d8a5b"}" stroke="#fff" stroke-width="2"
        ${animate && !REDUCED ? `opacity="0" style="animation:fadeIn .2s ${(Number(delay) + 0.18).toFixed(2)}s forwards"` : ""}/>
      ${isLast ? `<circle cx="${x2}" cy="${baseY}" r="14" fill="none" stroke="#f4b93b" stroke-width="3" opacity=".75"/>` : ""}
      <text x="${x2}" y="${tickY}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="${isLast ? 17 : 13.5}" font-weight="700" fill="${h.over ? "#b42e20" : isLast ? "#9e5c04" : "#284c3c"}">${h.to}</text>
    `;
    });

    const wallX = toX(a);
    const badgeX = Math.min(W - 45, Math.max(45, (toX(used) + wallX) / 2));
    const gapBadge = r ? `
      <line x1="${toX(used)}" y1="${baseY}" x2="${wallX}" y2="${baseY}" stroke="#d67d12" stroke-width="5"/>
      <rect x="${badgeX - 40}" y="35" width="80" height="24" rx="12" fill="#fff3db" stroke="#e4a836"/>
      <text direction="rtl" x="${badgeX}" y="52" text-anchor="middle" font-size="14" font-weight="700" fill="#8f5406">الباقي ${r}</text>` : "";

    return `
  <div class="nl-wrap">
    <svg class="nl-svg" direction="ltr" style="direction:ltr" viewBox="0 0 ${W} ${H}" role="img" aria-label="خط الأعداد للقسمة ${a} على ${b}">
      <line x1="${L - 8}" y1="${baseY}" x2="${W - R + 8}" y2="${baseY}" stroke="#c9c2af" stroke-width="5" stroke-linecap="round"/>
      <line x1="${wallX}" y1="30" x2="${wallX}" y2="${baseY}" stroke="#216ca8" stroke-width="3" stroke-dasharray="6 5"/>
      <rect x="${Math.max(6, Math.min(W - 56, wallX - 24))}" y="8" width="48" height="24" rx="12" fill="#216ca8"/>
      <text x="${Math.max(30, Math.min(W - 32, wallX))}" y="25" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#fff">${a}</text>
      ${arcs}
      <circle cx="${L}" cy="${baseY}" r="6" fill="#284c3c"/>
      <text x="${L}" y="${baseY + 23}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#284c3c">0</text>
      ${points}
      ${gapBadge}
      <circle cx="${wallX}" cy="${baseY}" r="4" fill="#216ca8" stroke="white" stroke-width="1.5"/>
    </svg>
    <div class="num" dir="ltr" style="text-align:center;font-weight:700">${q} × ${b}${r ? ` + ${r}` : ""} = ${a}</div>
  </div>`;
  }

  function buildLongDivisionHTML(a, b, animate = false) {
    const animationAttribute = animate ? " data-enter='true'" : "";
    return `<division-artifact dividend="${a}" divisor="${b}" kicker="مختبر القسمة المطوّلة" show-multiples${animationAttribute}></division-artifact>`;
  }

  function buildGroupsHTML(a, b, limit = 16) {
    const q = Math.floor(a / b),
      r = a % b;
    const compact = q > 9 || b > 8;
    const showQ = Math.min(q, limit);
    let html = `<div class="baskets-grid">`;
    for (let i = 0; i < showQ; i++) {
      html += `<div class="basket filled${compact ? " compact" : ""}">
      <div class="basket-head"><span>#${i + 1}</span><span class="cnt">${b}</span></div>
      <div class="basket-dots">${Array.from({ length: b }, () => `<i class="token green ${compact ? "xs" : "sm"}"></i>`).join("")}</div>
    </div>`;
    }
    if (q > limit) {
      html += `<div class="basket filled compact" style="display:grid;place-items:center;font-weight:700;color:var(--quotient);font-size:13px"><span class="num">+${q - limit}</span>مجموعة</div>`;
    }
    html += `</div>`;
    if (r > 0) {
      html += `<div style="text-align:center"><div class="leftover-tray"><span>الباقي:</span>${Array.from({ length: Math.min(r, 24) }, () => `<i class="token gold sm"></i>`).join("")}${r > 24 ? `<span class="num">(${r})</span>` : ""}<b class="num c-rem">${r}</b></div></div>`;
    } else if (q > 0) {
      html += `<div style="text-align:center"><div class="exact-badge"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg> لا يوجد باقٍ! (الباقي <span class="num">0</span>)</div></div>`;
    }
    return html;
  }

  /* ===================== Render Current Step & Single-Step Animation ===================== */
  function syncPaintGuide({question, reason, nextLabel, current, limit, done}) {
    $("scenarioBanner").innerHTML = "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#PaintRoller></use></svg> " + question;
    $("eqRow").parentElement.hidden = true;
    $("stepHeading").textContent = done ? "تحقّق من القسمة" : "كم مرّة تتّسع المساحة لتغطية لتر واحد؟";
    $("stepDesc").textContent = question;
    $("lookHereText").textContent = reason;
    $("prevBtn").disabled = current === 0;
    $("nextBtn").innerHTML = done ? "التالي · توزيع التفاح" : nextLabel;
    if (done && !doneLessons.includes("paint")) markExampleComplete("paint");
    $("stepCounter").textContent = (current+1)+" / "+(limit+1);
    $("progressFill").style.width = ((current+1)/(limit+1)*100)+"%";
    $("stepDots").innerHTML = Array.from({length:limit+1},(_,i)=>{
      if (i && i!==limit && Math.abs(current-i)>2) return "";
      return `<button type="button" class="step-dot ${i===current?"active":i<current?"done":""}" data-step="${i}" aria-label="خطوة الطلاء ${i+1}" aria-selected="${i===current}">${i+1}</button>`;
    }).join("");
  }

  function renderStep() {
    $("eqRow").parentElement.hidden = false;
    clearAnimTimers();
    const token = animToken;
    const { a, b } = curEx;
    const q = Math.floor(a / b),
      r = a % b,
      used = q * b,
      nextMul = (q + 1) * b;
    const steps = buildSteps(a, b);
    const s = steps[curStep];

    $("stepDots").innerHTML = steps
      .map((_, idx) => {
        const cls = idx === curStep ? "active" : idx < curStep ? "done" : "";
        return `<button type="button" class="step-dot ${cls}" data-step="${idx}" aria-label="الخطوة ${idx + 1}" aria-selected="${idx === curStep}">${idx + 1}</button>`;
      })
      .join("");
    $("stepCounter").textContent = `${curStep + 1} / ${steps.length}`;
    $("progressFill").style.width = `${((curStep + 1) / steps.length) * 100}%`;

    const mascot = $("mascotWrap");
    mascot.innerHTML = mascotSVG(s.mood);
    mascot.classList.remove("bounce");
    void mascot.offsetWidth;
    mascot.classList.add("bounce");
    $("lookHereText").textContent = s.look;

    $("stepHeading").textContent = s.title;
    $("stepDesc").innerHTML = s.text;

    $("prevBtn").disabled = curStep === 0;
    const isLast = curStep === steps.length - 1;
    $("nextBtn").textContent = !isLast ? "التالي ←" : curEx.id === "125-12"
      ? "التالي · طلاء الجدار" : curEx === EXAMPLES.at(-1) ? "ابدأ من جديد" : "المثال التالي ←";
    $("nextBtn").classList.remove("pulse-next");

    const stage = $("stepStage");

    renderEqStage();
    if (isLast && !doneLessons.includes(curEx.id) && ["bricks","orchard"].includes(curEx.scene)) {
      markExampleComplete(curEx.id);
      renderTabs();
    }
    if (s.kind === "orchard") {
      activeWorld = window.MerselWorld.mountOrchard(stage, {total:a, baskets:b, rounds:s.rounds});
    } else if (curEx.scene === "bricks") {
      const rows = s.rows || 0;
      const show = rows === q && r > 0;
      activeWorld = window.MerselWorld.mountBrickWall(stage, {
        ...camera, mode:requestedMode, onNext:()=>$("nextBtn").click(),
        onPaint:syncPaintGuide, onBuild:renderStep,
        onPaintComplete:()=>selectExample(EXAMPLES.find(ex=>ex.scene==="orchard")),
        onFinish:()=>{curStep=q; renderStep();},
        totalBricks:a, bricksPerRow:b, completedRows:rows, highlightRow:rows-1,
        showRemainder:show, showMissingGhosts:show
      });
      requestedMode="build";
    } else if (s.kind === "intro") {
      const showTokens = Math.min(a, 54);
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip spotlight"><span>المجموع الكلي:</span><b class="c-div">${a}</b></div>
        <div class="stat-chip"><span>حجم كل سلة:</span><b class="c-dvs">${b}</b></div>
      </div>
      <div class="pile-box">
        ${Array.from({ length: showTokens }, (_, i) => `<i class="token sm${REDUCED ? "" : " pop-in"}" style="animation-delay:${Math.min(i * 12, 420)}ms"></i>`).join("")}
        ${a > showTokens ? `<span class="stat-chip" style="padding:3px 9px"><b class="c-div" style="font-size:15px">+${a - showTokens}</b></span>` : ""}
      </div>
      <div style="text-align:center;margin-top:12px">
        <div class="look-arrow" style="margin-bottom:6px"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#ArrowDown></use></svg> كل سلة تتسع لـ ${b} فقط</div>
        <div style="display:flex;justify-content:center">
          <div class="basket empty spotlight" style="min-width:130px;max-width:180px">
            <div class="basket-head"><span>سلة فارغة</span><span class="cnt">${b}</span></div>
            <div class="basket-dots">${Array.from({ length: b }, () => `<i class="slot-empty"></i>`).join("")}</div>
          </div>
        </div>
      </div>`;
      later(() => $("nextBtn").classList.add("pulse-next"), 700, token);
    } else if (s.kind === "pack") {
      const compact = q > 9 || b > 8;
      const basketsHTML = Array.from({ length: q }, (_, i) => {
        const divider =
          q > 10 && i === 10
            ? `<div class="chunk-divider">أول <span class="num">10</span> مجموعات = <span class="num">${10 * b}</span> &nbsp;|&nbsp; نضيف <span class="num">${q - 10}</span> مجموعات إضافية</div>`
            : "";
        return `${divider}<div class="basket empty${compact ? " compact" : ""}" id="sb-${i}">
        <div class="basket-head"><span>#${i + 1}</span><span class="cnt">${b}</span></div>
        <div class="basket-dots" id="sbd-${i}">${Array.from({ length: b }, () => `<i class="slot-empty"></i>`).join("")}</div>
      </div>`;
      }).join("");
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip" id="stRemChip"><span>المتبقي بالكومة:</span><b class="c-div" id="stRemVal">${a}</b></div>
        <div class="stat-chip spotlight" id="stGrpChip"><span>المجموعات الكاملة:</span><b class="c-quo" id="stGrpVal">0</b></div>
      </div>
      <div class="baskets-grid">${basketsHTML}</div>
      <div style="text-align:center" id="stEndArea"></div>`;

      const perMs = REDUCED
        ? 0
        : Math.min(200, Math.max(95, Math.floor(1700 / Math.max(q, 1))));
      let left = a;
      for (let i = 0; i < q; i++) {
        later(
          () => {
            const el = $(`sb-${i}`);
            const dots = $(`sbd-${i}`);
            if (!el || !dots) return;
            el.classList.remove("empty");
            el.classList.add(
              q > 10 && i >= 10 ? "extra-filled" : "filled",
              "just-filled",
            );
            dots.innerHTML = Array.from(
              { length: b },
              () => `<i class="token green ${compact ? "xs" : "sm"}"></i>`,
            ).join("");
            left -= b;
            const rv = $("stRemVal"),
              gv = $("stGrpVal");
            if (rv) rv.textContent = left;
            if (gv) gv.textContent = i + 1;
            const gc = $("stGrpChip");
            if (gc) {
              gc.classList.remove("pop");
              void gc.offsetWidth;
              gc.classList.add("pop");
            }
            if (!REDUCED) sfx.hop(i);
          },
          120 + i * perMs,
          token,
        );
      }
      later(
        () => {
          const end = $("stEndArea");
          if (!end) return;
          if (r > 0) {
            end.innerHTML = `<div class="leftover-tray spotlight"><span><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Eye></use></svg> الباقي:</span>${Array.from({ length: r }, () => `<i class="token gold sm pop-in"></i>`).join("")}<b class="num c-rem">${r}</b><span>(لا تكفي لسلة!)</span></div>`;
            if (!REDUCED) sfx.bonk();
          } else {
            end.innerHTML = `<div class="exact-badge spotlight"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg> قسمة تامة! الباقي <span class="num">0</span></div>`;
            if (!REDUCED) sfx.chime();
          }
          $("nextBtn").classList.add("pulse-next");
        },
        180 + q * perMs,
        token,
      );
    } else if (s.kind === "numberline") {
      stage.innerHTML = `
      <div class="live-stats">
        <div class="stat-chip"><span>كل قفزة:</span><b dir="ltr" class="c-dvs">+${b}</b></div>
        <div class="stat-chip spotlight"><span>وصلنا إلى:</span><b class="c-quo">${used}</b></div>
        <div class="stat-chip"><span>الجدار:</span><b class="c-div">${a}</b></div>
      </div>
      ${buildNumberLineSVG(a, b, true)}
      <div style="text-align:center;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--muted)">
        ${q > 10 ? `<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Rocket></use></svg> استعملنا قفزة ذكية <span class="num c-dvs">10× = ${10 * b}</span> ثم <span class="num c-quo">${q - 10}</span> قفزات صغيرة!` : `قفزنا <span class="num c-quo">${q}</span> مرات بالضبط!`}
      </div>`;
      const hopCount = q <= 10 ? q : 1 + (q - 10);
      for (let i = 0; i < Math.min(hopCount, 10); i++) {
        later(
          () => {
            if (!REDUCED) sfx.hop(i);
          },
          i * 170,
          token,
        );
      }
      later(
        () => $("nextBtn").classList.add("pulse-next"),
        Math.max(700, hopCount * 170 + 200),
        token,
      );
    } else if (s.kind === "compare") {
      const maxW = Math.max(nextMul, a);
      const pctGood = (used / maxW) * 100;
      const pctBad = (nextMul / maxW) * 100;
      const pctWall = (a / maxW) * 100;
      stage.innerHTML = `
      <div style="text-align:center;margin-bottom:10px">
        <span class="look-arrow"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#ArrowDown></use></svg> الخط الأزرق المنقّط = الحد الأقصى (${a})</span>
      </div>
      <div class="compare-wrap">
        <div class="compare-row good spotlight">
          <div class="compare-meta">
            <span class="compare-eq"><span class="c-dvs">${b}</span> × <span class="c-quo">${q}</span> = <span class="c-quo">${used}</span></span>
            <span class="status-pill ok"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg> يناسب!</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill green" style="width:${pctGood}%">${used}</div>
            <div class="wall-line" style="left:${pctWall}%"><span class="wall-flag">${a}</span></div>
          </div>
        </div>
        <div class="compare-row bad">
          <div class="compare-meta">
            <span class="compare-eq"><span class="c-dvs">${b}</span> × <span class="c-over">${q + 1}</span> = <span class="c-over">${nextMul}</span></span>
            <span class="status-pill no"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#X></use></svg> تجاوز بـ +${nextMul - a}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill red${REDUCED ? "" : " shake-it"}" style="width:${pctBad}%">${nextMul}</div>
            <div class="wall-line" style="left:${pctWall}%"><span class="wall-flag">${a}</span></div>
          </div>
        </div>
      </div>`;
      later(
        () => {
          if (!REDUCED) sfx.bonk();
        },
        680,
        token,
      );
      later(() => $("nextBtn").classList.add("pulse-next"), 1150, token);
    } else if (s.kind === "remainder") {
      const usedPct = a > 0 ? Math.max(8, (used / a) * 100) : 0;
      const remPct = a > 0 && r > 0 ? Math.max(12, (r / a) * 100) : 0;
      stage.innerHTML = `
      <div class="split-stage">
        <div class="sub-card">
          <div class="ld-title" style="margin-bottom:8px">نطرح ما استعملناه</div>
          <div class="sub-eq">
            <span class="c-div">${a}</span>
            <span style="color:#8e7953">−</span>
            <span class="c-quo">${used}</span>
            <span style="color:#8e7953">=</span>
            <span class="${r > 0 ? "c-rem" : "c-quo"} spotlight" style="padding:2px 11px;border-radius:12px;background:${r > 0 ? "var(--rem-soft)" : "var(--quotient-soft)"}">${r}</span>
          </div>
          <div class="split-bar">
            <div class="split-used" style="width:${r > 0 ? Math.min(usedPct, 100 - remPct) : 100}%">${used}</div>
            ${r > 0 ? `<div class="split-rem" style="width:${remPct}%">${r}</div>` : ""}
          </div>
          <div style="margin-top:10px;font-size:12px;font-weight:700;color:${r > 0 ? "#8f5406" : "#156d47"}">
            ${r > 0 ? `الباقي <span class="num">${r}</span> أصغر من <span class="num">${b}</span> <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg>` : `لم يبقَ أي شيء خارج السلال!`}
          </div>
        </div>
        ${buildLongDivisionHTML(a, b, true)}
      </div>`;
      later(
        () => {
          if (!REDUCED) sfx.pop();
        },
        450,
        token,
      );
      later(() => $("nextBtn").classList.add("pulse-next"), 1150, token);
    } else if (s.kind === "verify") {
      const showRows = Math.min(q, 10);
      const arrayRows = Array.from(
        { length: showRows },
        (_, i) => `
      <div class="array-row">
        <span class="array-idx">${i + 1}</span>
        ${Array.from({ length: Math.min(b, 10) }, () => `<i class="token green sm"></i>`).join("")}
      </div>`,
      ).join("");

      stage.innerHTML = `
      <div class="verify-eq spotlight" style="border-radius:20px;background:#fff;border:2.5px solid var(--gold)">
        <div class="verify-tile c-dvs" style="background:var(--divisor-soft);border-color:#d2bdf3;animation-delay:0s">${b}<small>حجم المجموعة</small></div>
        <span class="verify-op">×</span>
        <div class="verify-tile c-quo" style="background:var(--quotient-soft);border-color:#98dcba;animation-delay:.16s">${q}<small>المجموعات</small></div>
        ${
          r > 0
            ? `
          <span class="verify-op">+</span>
          <div class="verify-tile c-rem" style="background:var(--rem-soft);border-color:#f2cb73;animation-delay:.32s">${r}<small>الباقي</small></div>
        `
            : ""
        }
        <span class="verify-op">=</span>
        <div class="verify-tile c-div" style="background:var(--dividend-soft);border-color:#aad3f5;animation-delay:.48s">${a}<small>الأصل</small></div>
      </div>
      <div style="text-align:center;margin-top:8px">
        <div class="array-grid">
          ${arrayRows}
          ${q > showRows ? `<div style="font-size:11px;font-weight:700;color:var(--quotient);text-align:center">+ ${q - showRows} صفوف أخرى</div>` : ""}
        </div>
        ${r > 0 ? `<div style="margin-top:8px"><div class="leftover-tray" style="margin:0;padding:6px 12px">${Array.from({ length: r }, () => `<i class="token gold sm"></i>`).join("")}<span class="num">+ ${r}</span></div></div>` : ""}
      </div>`;

      if (!REDUCED) sfx.fanfare();
      launchConfetti(48);
      if (!doneLessons.includes(curEx.id)) {
        markExampleComplete(curEx.id);
        renderTabs();
      }
    }
  }

  $("stepDots").addEventListener("click", (e) => {
    const d = e.target.closest("button[data-step]");
    if (!d) return;
    sfx.pop();
    if (activeWorld?.navigatePaint?.("step", Number(d.dataset.step))) return;
    curStep = moveStep(curStep,buildSteps(curEx.a,curEx.b).length,"step",d.dataset.step);
    renderStep();
  });
  $("prevBtn").addEventListener("click", () => {
    if (activeWorld?.navigatePaint?.("prev")) return;
    if (curStep > 0) {
      sfx.pop();
      curStep = moveStep(curStep,buildSteps(curEx.a,curEx.b).length,"prev");
      renderStep();
    }
  });
  $("replayBtn").addEventListener("click", () => {
    if (activeWorld?.navigatePaint?.("replay")) return;
    sfx.pop();
    renderStep();
  });
  $("nextBtn").addEventListener("click", () => {
    if (activeWorld?.navigatePaint?.("next")) return;
    const total = buildSteps(curEx.a, curEx.b).length;
    sfx.pop();
    if (curStep >= total - 1) {
      if (curEx.id === "125-12") return selectExample(curEx,true);
      return selectExample(EXAMPLES[(EXAMPLES.indexOf(curEx)+1) % EXAMPLES.length]);
    }
    curStep = moveStep(curStep,total,"next");
    renderStep();
  });
  $("startBtn").addEventListener("click", () => {
    sfx.pop();
    $("lesson").scrollIntoView({ behavior: "smooth" });
  });

  /* ===================== Hands-on Pack Game ===================== */
  const GAME_PRESETS = [
    [14, 3],
    [19, 4],
    [23, 5],
    [29, 6],
  ];
  let gA = 19,
    gB = 4,
    gRemaining = 19,
    gPacked = 0,
    gBusy = false,
    gAwarded = false;

  function currentThemeObj() {
    return THEMES.find((t) => t.id === gameThemeId) || THEMES[0];
  }

  function renderGameToolbar() {
    $("gamePresets").innerHTML = GAME_PRESETS.map(
      ([a, b]) =>
        `<button type="button" class="preset-chip" data-ga="${a}" data-gb="${b}" style="${a === gA && b === gB ? "background:var(--brand);color:#fff;border-color:var(--brand)" : ""}">${a} ÷ ${b}</button>`,
    ).join("");
    $("gameThemes").innerHTML = THEMES.map(
      (t) =>
        `<button type="button" class="theme-chip${t.id === gameThemeId ? " active" : ""}" data-tid="${t.id}" aria-label="${({marble:"كرة",apple:"تفاحة",star:"نجمة",cookie:"بسكويت"})[t.id]}" aria-pressed="${t.id===gameThemeId}">${t.icon}</button>`,
    ).join("");
  }

  function initGame(a = gA, b = gB) {
    gA = a;
    gB = b;
    gRemaining = a;
    gPacked = 0;
    gBusy = false;
    gAwarded = false;
    renderGameToolbar();
    renderGameState();
  }

  function renderGameState() {
    const q = Math.floor(gA / gB),
      r = gA % gB;
    const done = gRemaining < gB;
    const tSvg = currentThemeObj().svg();

    $("gameEq").innerHTML = `
    <span class="eq-part p-div" style="cursor:default;min-width:52px;font-size:28px">${gA}<small>الكل</small></span>
    <span class="eq-op" style="font-size:24px">÷</span>
    <span class="eq-part p-dvs" style="cursor:default;min-width:52px;font-size:28px">${gB}<small>في السلة</small></span>
    <span class="eq-op" style="font-size:24px">=</span>
    <span class="eq-part p-quo" style="cursor:default;min-width:52px;font-size:28px">${done ? q : "?"}<small>سلال</small></span>
    ${done && r > 0 ? `<span class="eq-part p-rem" style="cursor:default;font-size:20px">باقي ${r}<small>المتبقي</small></span>` : ""}
  `;

    $("gamePileCount").textContent = gRemaining;
    $("gameBasketCount").textContent = gPacked;

    const pile = $("gamePile");
    pile.classList.toggle("rem-mode", done && gRemaining > 0);
    pile.innerHTML =
      gRemaining > 0
        ? Array.from(
            { length: gRemaining },
            (_, i) => `<div class="game-item" id="gi-${i}">${tSvg}</div>`,
          ).join("")
        : `<div style="padding:18px;font-weight:700;color:var(--quotient);font-size:13px">فارغة تماماً! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Sparkles></use></svg></div>`;

    const baskets = $("gameBaskets");
    baskets.innerHTML =
      gPacked > 0
        ? Array.from(
            { length: gPacked },
            (_, bi) =>
              `<div class="g-basket"><span class="num-tag">#${bi + 1}</span>${Array.from({ length: gB }, () => tSvg).join("")}</div>`,
          ).join("")
        : `<div style="padding:18px;font-weight:600;color:var(--muted);font-size:12.5px">اضغط الزر بالأسفل لملء أول سلة!</div>`;

    const btn = $("gamePackBtn");
    if (done) {
      btn.disabled = true;
      btn.innerHTML =
        r > 0 ? `لا تكفي لسلة! (الباقي ${r})` : "اكتملت كل السلال! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg>";
      const res = $("gameResult");
      res.hidden = false;
      res.className = "game-result";
      res.innerHTML = `
      <div style="font-size:18px;font-weight:700;color:#155e3d">أحسنت يا بطل! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Star></use></svg></div>
      <div class="num" style="font-size:26px;font-weight:700;margin:6px 0">
        <span class="c-div">${gA}</span> ÷ <span class="c-dvs">${gB}</span> = <span class="c-quo">${q}</span>
        ${r > 0 ? `<span class="c-rem" style="font-size:19px"> (والباقي ${r})</span>` : ""}
      </div>
      <div class="num" style="font-size:15px;font-weight:700;color:#3c574a">
        <span class="c-dvs">${gB}</span> × <span class="c-quo">${q}</span>${r > 0 ? ` + <span class="c-rem">${r}</span>` : ""} = <span class="c-div">${gA}</span>
      </div>`;
      if (!gAwarded) {
        gAwarded = true;
        addStars(1);
        if (!REDUCED) sfx.fanfare();
        launchConfetti(38);
      }
    } else {
      btn.disabled = false;
      btn.innerHTML = `ضع ${gB} في سلة واحدة ←`;
      $("gameResult").hidden = true;
    }
  }

  function animateFlyPack() {
    if (gBusy || gRemaining < gB) return;
    gBusy = true;
    const pileItems = Array.from(
      $("gamePile").querySelectorAll(".game-item"),
    ).slice(-gB);
    const targetRect = $("gameBaskets").getBoundingClientRect();
    const layer = $("flyingLayer");
    const tSvg = currentThemeObj().svg();

    if (REDUCED || !pileItems.length) {
      gRemaining -= gB;
      gPacked++;
      gBusy = false;
      renderGameState();
      return;
    }

    sfx.hop(gPacked);
    const tx = targetRect.left + targetRect.width / 2;
    const ty = targetRect.top + Math.min(70, targetRect.height / 2);

    const anims = pileItems.map((el, idx) => {
      const r = el.getBoundingClientRect();
      const clone = document.createElement("div");
      clone.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:960;`;
      clone.innerHTML = tSvg;
      layer.appendChild(clone);
      el.style.opacity = "0";
      const dx = tx - (r.left + r.width / 2) + (idx - gB / 2) * 8;
      const dy = ty - (r.top + r.height / 2);
      const anim = clone.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          {
            transform: `translate(${dx * 0.5}px, ${dy * 0.4 - 46}px) scale(1.2)`,
            opacity: 1,
            offset: 0.5,
          },
          { transform: `translate(${dx}px, ${dy}px) scale(.75)`, opacity: 0.9 },
        ],
        {
          duration: 420,
          delay: idx * 45,
          easing: "cubic-bezier(.25,.9,.35,1)",
          fill: "forwards",
        },
      );
      return anim.finished.catch(() => {}).finally(() => clone.remove());
    });

    Promise.all(anims).finally(() => {
      gRemaining -= gB;
      gPacked++;
      gBusy = false;
      renderGameState();
    });
  }

  $("gamePackBtn").addEventListener("click", animateFlyPack);
  $("gameResetBtn").addEventListener("click", () => {
    sfx.pop();
    initGame(gA, gB);
  });
  $("gameNewBtn").addEventListener("click", () => {
    sfx.pop();
    const b = 2 + Math.floor(Math.random() * 6);
    const q = 2 + Math.floor(Math.random() * 5);
    const r = Math.floor(Math.random() * b);
    initGame(b * q + r, b);
  });
  $("gamePresets").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-ga]");
    if (!btn) return;
    sfx.pop();
    initGame(Number(btn.dataset.ga), Number(btn.dataset.gb));
  });
  $("gameThemes").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tid]");
    if (!btn) return;
    sfx.pop();
    gameThemeId = btn.dataset.tid;
    renderGameToolbar();
    renderGameState();
  });

  /* ===================== Number Lab / Visual Calculator ===================== */
  const LAB_PRESETS = [
    [12, 4],
    [25, 5],
    [37, 6],
    [50, 7],
    [100, 9],
    [73, 8],
    [3, 8],
    [96, 12],
    [125, 5],
    [999, 99],
  ];
  let labView = "groups";

  $("labPresets").innerHTML = LAB_PRESETS.map(
    ([a, b]) =>
      `<button type="button" class="preset-chip" data-la="${a}" data-lb="${b}">${a} ÷ ${b}</button>`,
  ).join("");

  function renderLab() {
    let rawA = $("labA").value;
    let rawB = $("labB").value;
    let a =
      rawA === ""
        ? 0
        : Math.max(0, Math.min(999, Math.floor(Number(rawA) || 0)));
    let b = rawB === "" ? 1 : Math.floor(Number(rawB));
    const warn = $("labWarn");

    if (b <= 0 || Number.isNaN(b)) {
      warn.style.display = "block";
      warn.textContent = "لا يمكن القسمة على 0! اختر عدداً من 1 إلى 99.";
      $("labEq").innerHTML =
        `<span class="c-div">${a}</span> ÷ <span class="c-over">0</span> = <span class="c-over">?</span>`;
      $("labProof").textContent = "لأننا لا نستطيع صنع مجموعات فارغة!";
      $("labVisual").innerHTML = "";
      return;
    }
    warn.style.display = "none";
    b = Math.min(99, b);
    const q = Math.floor(a / b),
      r = a % b;

    $("labEq").innerHTML = `
    <span class="c-div">${a}</span>
    <span style="color:#8e7953">÷</span>
    <span class="c-dvs">${b}</span>
    <span style="color:#8e7953">=</span>
    <span class="c-quo">${q}</span>
    ${
      r > 0
        ? `<span class="status-pill" style="background:var(--rem-soft);color:#9f5a08;font-size:15px">الباقي <span class="num">${r}</span></span>`
        : `<span class="status-pill ok" style="font-size:14px">تامة <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Check></use></svg></span>`
    }
  `;
    $("labProof").innerHTML =
      `<span class="num"><b class="c-dvs">${b}</b> × <b class="c-quo">${q}</b>${r > 0 ? ` + <b class="c-rem">${r}</b>` : ""} = <b class="c-div">${a}</b></span>`;

    const vis = $("labVisual");
    vis.classList.toggle("lab-house", labView === "house");
    if (labView === "groups") {
      if (a === 0) {
        vis.innerHTML = `<div style="padding:14px;font-weight:700;color:var(--muted)">0 أشياء ← 0 مجموعات!</div>`;
      } else if (b > 24) {
        vis.innerHTML = `<div style="padding:14px;font-weight:700;color:#3d5649">كل مجموعة فيها <span class="num c-dvs">${b}</span> عنصراً — نحصل على <span class="num c-quo">${q}</span> مجموعة${r > 0 ? ` ويتبقى <span class="num c-rem">${r}</span>` : ""}. (جرّب «خط الأعداد» أو «القسمة المطوّلة»!)</div>`;
      } else {
        vis.innerHTML = buildGroupsHTML(a, b, 18);
      }
    } else if (labView === "line") {
      vis.innerHTML = buildNumberLineSVG(a, b, false);
    } else {
      vis.innerHTML = buildLongDivisionHTML(a, b, false);
    }
  }

  $("labA").addEventListener("input", renderLab);
  $("labB").addEventListener("input", renderLab);
  $("labAMinus").addEventListener("click", () => {
    sfx.pop();
    $("labA").value = Math.max(0, (Number($("labA").value) || 0) - 1);
    renderLab();
  });
  $("labAPlus").addEventListener("click", () => {
    sfx.pop();
    $("labA").value = Math.min(999, (Number($("labA").value) || 0) + 1);
    renderLab();
  });
  $("labBMinus").addEventListener("click", () => {
    sfx.pop();
    $("labB").value = Math.max(1, (Number($("labB").value) || 1) - 1);
    renderLab();
  });
  $("labBPlus").addEventListener("click", () => {
    sfx.pop();
    $("labB").value = Math.min(99, (Number($("labB").value) || 1) + 1);
    renderLab();
  });
  $("labPresets").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-la]");
    if (!btn) return;
    sfx.pop();
    $("labA").value = btn.dataset.la;
    $("labB").value = btn.dataset.lb;
    renderLab();
  });
  $("labViewTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-view]");
    if (!btn) return;
    sfx.pop();
    labView = btn.dataset.view;
    document
      .querySelectorAll("#labViewTabs .vtab")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderLab();
  });

  /* ===================== Interactive Multi-Mode Quiz ===================== */
  let quizDeck = [],
    qIdx = 0,
    qStreak = 0,
    qScore = 0,
    qResults = [],
    qAnswered = false,
    padVal = "";

  function generateQuizDeck() {
    return window.MerselScenarios.buildGraduatedQuizDeck();
  }

  function startQuiz() {
    quizDeck = generateQuizDeck();
    qIdx = 0;
    qStreak = 0;
    qScore = 0;
    qResults = [];
    qAnswered = false;
    padVal = "";
    renderQuiz();
  }

  function renderQuiz() {
    $("quizStreak").innerHTML =
      `<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Flame></use></svg> السلسلة: <span class="num">${qStreak}</span>`;
    $("quizDots").innerHTML = quizDeck
      .map((_, i) => {
        const cls =
          i === qIdx && qResults[i] === undefined
            ? "cur"
            : qResults[i] === true
              ? "ok"
              : qResults[i] === false
                ? "no"
                : "";
        return `<span class="q-dot ${cls}"></span>`;
      })
      .join("");

    const body = $("quizBody");
    if (qIdx >= quizDeck.length) {
      const msg =
        qScore === quizDeck.length
          ? "أسطوري! علامة كاملة! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Trophy></use></svg>"
          : qScore >= 3
            ? "عمل رائع جداً! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Star></use></svg>"
            : "بداية ممتازة، جرّب مرة أخرى! <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Dumbbell></use></svg>";
      body.innerHTML = `
      <div class="quiz-q-card">
        <div style="font-size:48px">${qScore === quizDeck.length ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Trophy></use></svg>" : "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#PartyPopper></use></svg>"}</div>
        <h3 style="margin:6px 0;font-size:22px;color:var(--brand)">${msg}</h3>
        <div class="num" style="font-size:34px;font-weight:700;color:var(--quotient);margin:8px 0">${qScore} / ${quizDeck.length}</div>
        <p style="margin:0 0 14px;font-size:13.5px;color:var(--muted)">جمعت نجوماً رائعة في هذا التحدّي!</p>
        <button class="mm-btn mm-btn-primary" id="quizRestart" type="button"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RefreshCw></use></svg> تحدٍّ جديد بأسئلة مختلفة</button>
      </div>`;
      $("quizRestart").addEventListener("click", () => {
        sfx.pop();
        startQuiz();
      });
      if (qScore >= 4) launchConfetti(60);
      return;
    }

    const q = quizDeck[qIdx];
    qAnswered = false;
    padVal = "";

    const inputUI =
      q.type === "choice"
        ? `<div class="quiz-options">${q.options.map((opt) => `<button type="button" class="opt-btn" data-val="${opt}">${opt}</button>`).join("")}</div>`
        : `<div class="pad-wrap">
        <div class="pad-screen" id="padScreen">؟</div>
        <div class="pad-grid">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pad-key" data-k="${n}">${n}</button>`).join("")}
          <button type="button" class="pad-key del" data-k="del">⌫</button>
          <button type="button" class="pad-key" data-k="0">0</button>
          <button type="button" class="pad-key enter" data-k="ok">تحقّق</button>
        </div>
      </div>`;

    body.innerHTML = `
    <div class="quiz-q-card">
      <span class="mm-badge">${q.level}</span>
      ${q.showPictorialBeforeAnswer ? buildGroupsHTML(q.a,q.b) : ""}
      <details><summary><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Lightbulb></use></svg> أظهر التلميح</summary>${q.hint}</details>
      <div class="quiz-prompt">${q.prompt}</div>
      <div class="quiz-big-eq">${q.eqHTML}</div>
      ${inputUI}
      <div id="quizFb"></div>
    </div>`;

    if (q.type === "choice") {
      body.querySelectorAll(".opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (qAnswered) return;
          submitQuizAnswer(Number(btn.dataset.val), btn);
        });
      });
    } else {
      body.querySelectorAll(".pad-key").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (qAnswered) return;
          const k = btn.dataset.k;
          sfx.pop();
          if (k === "del") padVal = padVal.slice(0, -1);
          else if (k === "ok") {
            if (padVal === "") return;
            submitQuizAnswer(Number(padVal), null);
            return;
          } else if (padVal.length < 2) padVal += k;
          $("padScreen").textContent = padVal === "" ? "؟" : padVal;
          const bl = $("padEqBlank");
          if (bl) bl.textContent = padVal === "" ? "?" : padVal;
        });
      });
    }
  }

  function submitQuizAnswer(val, clickedBtn) {
    const q = quizDeck[qIdx];
    qAnswered = true;
    const ok = val === q.answer;
    qResults[qIdx] = ok;
    if (ok) {
      qScore++;
      qStreak++;
      addStars(1);
      if (!REDUCED) sfx.chime();
      launchConfetti(26);
    } else {
      qStreak = 0;
      if (!REDUCED) sfx.bonk();
    }

    $("quizStreak").innerHTML =
      `<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Flame></use></svg> السلسلة: <span class="num">${qStreak}</span>`;
    document.querySelectorAll("#quizBody .opt-btn").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.val) === q.answer) b.classList.add("correct");
      else if (b === clickedBtn && !ok) b.classList.add("wrong");
    });

    const miniDots =
      q.a <= 42 && q.b <= 8
        ? `<div class="quiz-mini-vis">${Array.from({ length: Math.min(q.q, 8) }, () => `<span class="basket filled compact" style="min-width:auto;padding:4px 5px;display:flex;gap:2px">${Array.from({ length: q.b }, () => `<i class="token green xs"></i>`).join("")}</span>`).join("")}${q.r > 0 ? `<span class="leftover-tray" style="margin:0;padding:4px 7px;gap:2px">${Array.from({ length: q.r }, () => `<i class="token gold xs"></i>`).join("")}</span>` : ""}</div>`
        : "";

    $("quizFb").innerHTML = `
    <div class="quiz-fb ${ok ? "ok" : "no"}">
      <div><b>${ok ? "رائع يا بطل! إجابة صحيحة <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Star></use></svg>" : `قريب جداً! الجواب الصحيح هو <span class="num">${q.answer}</span>`}</b></div>
      <div class="num" style="margin-top:4px">${q.explain}</div>
      ${ok ? "" : q.wrongFeedback?.(val) || ""}
      ${miniDots}
      <div style="margin-top:10px">
        <button class="mm-btn mm-btn-primary mm-btn-sm" id="quizNextBtn" type="button">${qIdx === quizDeck.length - 1 ? "شاهد نتيجتك <svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Trophy></use></svg>" : "السؤال التالي ←"}</button>
      </div>
    </div>`;
    $("quizNextBtn").addEventListener("click", () => {
      sfx.pop();
      qIdx++;
      renderQuiz();
    });
    $("quizDots").innerHTML = quizDeck
      .map((_, i) => {
        const cls =
          qResults[i] === true
            ? "ok"
            : qResults[i] === false
              ? "no"
              : i === qIdx
                ? "cur"
                : "";
        return `<span class="q-dot ${cls}"></span>`;
      })
      .join("");
  }

  /* ===================== Bottom Navigation Scroll Highlight ===================== */
  const navItems = Array.from(document.querySelectorAll(".mm-bnav-item"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            navItems.forEach((a) =>
              a.classList.toggle("active", a.dataset.sec === en.target.id),
            );
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 },
    );
    ["lesson", "game", "lab", "quiz"].forEach((id) => {
      const el = $(id);
      if (el) io.observe(el);
    });
  }

  /* ===================== Boot ===================== */
  renderTabs();
  renderEqStage();
  renderStep();
  if ($("orchardMount") && window.MerselWorld) {
    window.MerselWorld.mountOrchard($("orchardMount"), { total: 47, baskets: 6 });
  }
  initGame(19, 4);
  renderLab();
  startQuiz();

  function openScene(hash) {
    if (!["#wall","#flat","#paint"].includes(hash)) return;
    clearAnimTimers();
    camera=hash==="#flat" ? {view:"front",rotX:0,rotY:0} : {};
    requestedMode=hash==="#paint"?"paint":"build";
    curEx=EXAMPLES.find(ex=>ex.id==="125-12");
    curStep=1;
    selectedEqPart=null;
    renderTabs();
    renderStep();
    $("stepHeading").scrollIntoView({block:"start",behavior:"instant"});
  }
  window.addEventListener("hashchange",()=>openScene(location.hash));
  document.querySelectorAll("[data-scene-link]").forEach(link=>link.addEventListener("click",e=>{
    if(location.hash===link.hash){e.preventDefault();openScene(link.hash);}
  }));
  openScene(location.hash);
})();
