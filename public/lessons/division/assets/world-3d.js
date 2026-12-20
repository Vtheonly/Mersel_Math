(() => {
  "use strict";

  const VIEW_PRESETS = {
    iso: { label: "منظور 3D", rotX: 24, rotY: -34 },
    front: { label: "أمامي 2D", rotX: 0, rotY: 0 },
    top: { label: "علوي", rotX: 52, rotY: 0 },
    side: { label: "جانبي", rotX: 8, rotY: -56 },
  };

  function paintBucketSVG(fillPct) {
    const clamped = Math.max(0, Math.min(100, fillPct));
    const liquidH = (clamped / 100) * 60;
    const liquidY = 92 - liquidH;
    return `
      <svg width="96" height="106" viewBox="0 0 96 106" aria-hidden="true">
        <path d="M18 30 Q48 8 78 30" fill="none" stroke="#5f7167" stroke-width="4" stroke-linecap="round"/>
        <path d="M16 30 L80 30 L74 92 Q48 99 22 92 Z" fill="#f3efe4" stroke="#172d24" stroke-width="3" stroke-linejoin="round"/>
        <clipPath id="mwBucketClip"><path d="M19 32 L77 32 L71 89 Q48 95 25 89 Z"/></clipPath>
        <rect x="14" y="${liquidY}" width="68" height="${liquidH}" fill="#2a9166" clip-path="url(#mwBucketClip)"/>
        <ellipse cx="48" cy="30" rx="32" ry="6" fill="#fff" stroke="#172d24" stroke-width="2.5"/>
        <text x="48" y="65" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#172d24">${Math.round(clamped)}%</text>
      </svg>`;
  }

  // Orthographic camera. Each brick is a cuboid with separately lit faces.
  function drawWall(canvas, state, animate) {
    const ctx = canvas.getContext("2d");
    const b = state.bricksPerRow, rows = state.completedRows;
    const total = state.totalBricks, extra = state.showRemainder ? total % b : 0;
    const count = rows * b, first = Math.max(0, count-b);
    const card = canvas.closest(".mw-card");
    const counter = card.querySelector("[data-count]");
    const remaining = card.querySelector("[data-left]");
    const readout = card.querySelector("[data-live]");
    const start = performance.now();
    const drop = 210, stagger = 38;
    const completed = card.querySelector("[data-complete]");
    const operation = card.querySelector("[data-operation]");
    let lastPlaced = -1;
    let frame, drag, time = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Infinity;
    function draw() {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(W*ratio) || canvas.height !== Math.round(H*ratio)) {
        canvas.width = Math.round(W*ratio);
        canvas.height = Math.round(H*ratio);
      }
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,W,H);
      const flat = state.view === "front";
      const yaw = flat ? 0 : state.rotY*Math.PI/180;
      const pitch = flat ? 0 : state.rotX*Math.PI/180;
      const c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(pitch), v = Math.sin(pitch);
      const height = Math.max(1, rows + (extra ? 1 : 0)) * .55;
      const scale = Math.min((W-24)/(b*Math.abs(c)+1.5*Math.abs(s)+.6),
        (H-24)/(height*u+(b*Math.abs(s)+1.4)*v+1.8), 56)*state.zoom;
      function project(x,y,z) {
        return [W/2+scale*(x*c+z*s),H*.53+scale*((height/2-y)*u+(z*c-x*s)*v)];
      }
      function face(points,fill,stroke) {
        ctx.beginPath();
        points.forEach((p,i)=>i ? ctx.lineTo(...p) : ctx.moveTo(...p));
        ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
        ctx.strokeStyle=stroke; ctx.lineWidth=.85; ctx.stroke();
      }
      if (!flat) {
        face([[-.4,-.85],[b+.4,-.85],[b+.4,.85],[-.4,.85]].map(([x,z])=>project(x-b/2,0,z)),
          "#6c957a66","#689775");
      }
      const settled = Math.min(b,Math.max(0,Math.floor((time-drop)/stagger)+1));
      const placed = rows ? first + settled : 0;
      if (lastPlaced !== placed) {
        lastPlaced = placed;
        const groups = Math.floor(placed/b);
        const left = total - placed;
        const done = left < b && placed % b === 0;
        counter.textContent = placed;
        remaining.textContent = left;
        completed.textContent = groups;
        operation.textContent = total+" ÷ "+b+" = "+(done ? groups : "؟");
        card.querySelector("[data-remainder]").textContent = done && left ? "والباقي "+left : "";
        readout.textContent = done
          ? total+" = "+b+" × "+groups+(left ? " + "+left : "")
          : placed && placed%b===0 ? total+" = "+groups+" × "+b+" + "+left
          : total+" − "+placed+" = "+left;
        card.querySelector("[data-reason]").textContent = done
          ? left ? `الباقي ${left} أصغر من ${b}، فلا نعدّ الصفّ الأصفر. نحتاج إلى ${b-left} طوبات لإكماله.`
                 : "استعملنا كل الطوب. عدد الصفوف الكاملة هو حاصل القسمة، والباقي صفر."
          : `نبحث عن عدد المجموعات من ${b} طوبة. اكتمل ${groups} من الصفوف، وبقي ${left} من الطوب.`;
      }
      for (let r=0;r<Math.max(1,rows+(extra?1:0));r++) {
        for(let k=0;k<b;k++) {
          const j=s>0?b-1-k:k;
          const rem = r>=rows, ghost = rem && j>=extra;
          const fresh = r===rows-1 || (rem && !ghost);
          const t=fresh ? Math.min(1,Math.max(0,(time-(j+(rem?b:0))*stagger)/drop)) : 1;
          if(t===0) continue;
          const x=j-b/2+.018, y=r*.55+(1-t)**2*2.6;
          const p=(dx,dy,dz)=>project(x+dx,y+dy,dz);
          const l=p(0,0,.46), h=p(0,.52,.46), m=p(.964,.52,.46), n=p(.964,0,.46);
          const edge=rem?"#996018":"#803823";
          if(ghost) {
            ctx.setLineDash([3,3]); face([l,h,m,n],"#ffffff66","#a88751");ctx.setLineDash([]);continue;
          }
          if(!flat) {
            const a=p(0,.52,-.46), d=p(.964,.52,-.46);
            face([h,a,d,m],rem?"#ffe396":"#ffb489",edge);
            face(s<0?[m,d,p(.964,0,-.46),n]:[h,a,p(0,0,-.46),l],rem?"#bb7519":"#993e29",edge);
          }
          face([l,h,m,n],rem?"#ffc64a":(j+r)%2?"#df6846":"#ed8054",edge);
          if(flat && scale>17) {
            ctx.fillStyle="#43251c";ctx.textAlign="center";ctx.textBaseline="middle";
            ctx.font="bold "+Math.min(16,scale*.37)+"px sans-serif";
            ctx.fillText(r*b+j+1,...p(.482,.26,.46));
          }
        }
      }
    }
    function tick(now) {
      time=now-start;draw();
      if(time<drop+(b+extra)*stagger) frame=requestAnimationFrame(tick);
    }
    const observer=new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    if(rows && time===0) frame=requestAnimationFrame(tick);
    canvas.onpointerdown=e=>{
      if(state.view==="front")return;
      canvas.setPointerCapture(e.pointerId);
      drag=[e.clientX,state.rotY];
    };
    canvas.onpointermove=e=>{
      if(!drag)return;
      state.rotY=Math.max(-75,Math.min(75,drag[1]+(e.clientX-drag[0])*.45));
      card.querySelector('[data-mw-range="rotY"]').value=state.rotY;
      card.querySelector('[data-angle]').textContent=Math.round(state.rotY)+"°";
      draw();
    };
    canvas.onlostpointercapture=()=>{drag=null};
    return { draw, stop(){observer.disconnect();cancelAnimationFrame(frame)} };
  }

  function mountBrickWall(container, initialOpts = {}) {
    const state = {
      totalBricks: 125,
      bricksPerRow: 12,
      completedRows: 10,
      showRemainder: true,
      showMissingGhosts: true,
      highlightRow: -1,
      mode: "build", // "build" | "paint"
      view: "iso",
      rotX: 24,
      rotY: -34,
      zoom: 1,
      allowModeSwitch: true,
      wallW: 6,
      wallH: 4,
      coverage: 8,
      hasWindow: false,
      coats: 1,
      litersUsed: 0,
      bucketPriceDzd: 1200,
      ...initialOpts,
    };

    let scene, paintLimit = 0;
    function navigatePaint(action, index) {
      if (state.mode !== "paint") return false;
      if (action === "next" && state.litersUsed === paintLimit && state.onPaintComplete) {
        state.onPaintComplete();
        return true;
      }
      if (action === "next") state.litersUsed = state.litersUsed === paintLimit ? 0 : state.litersUsed+1;
      if (action === "prev") state.litersUsed = Math.max(0,state.litersUsed-1);
      if (action === "step") state.litersUsed = Math.max(0,Math.min(index,paintLimit));
      render(action !== "prev");
      return true;
    }
    function render(animate = false) {
      scene?.stop();
      const a = Math.max(0, Math.floor(Number(state.totalBricks) || 0));
      const b = Math.max(1, Math.min(40, Math.floor(Number(state.bricksPerRow) || 1)));
      const fullRows = Math.floor(a / b);
      const rem = a % b;
      const missing = rem > 0 ? b - rem : 0;
      const shownRows = Math.max(0, Math.min(fullRows, Number(state.completedRows) || 0));
      const usedBricks = shownRows * b;
      const leftBricks = a - usedBricks;


      if (state.mode === "paint") {
        const w = Math.max(2, Math.min(10, Math.floor(state.wallW)));
        const h = Math.max(2, Math.min(7, Math.floor(state.wallH)));
        const cov = Math.max(2, Math.min(20, Math.floor(state.coverage)));
        const coats = state.coats === 2 ? 2 : 1;
        const winArea = state.hasWindow && w >= 3 && h >= 3 ? 2 : 0;
        const grossArea = w * h;
        const netSingle = Math.max(1, grossArea - winArea);
        const totalArea = netSingle * coats;
        const exactLiters = totalArea / cov;
        const bucketsNeeded = Math.ceil(exactLiters);
        state.litersUsed = Math.max(0, Math.min(bucketsNeeded, state.litersUsed));
        const paintedNow = Math.min(totalArea, state.litersUsed * cov);
        const remArea = Math.max(0, totalArea - paintedNow);
        const available = bucketsNeeded - paintedNow / cov;
        const fillPct = 100 * available / bucketsNeeded;
        const winIdxSet = winArea === 2 ? new Set([w + 1, w + 2]) : new Set();

        paintLimit = bucketsNeeded;
        const previous = Math.max(0,(state.litersUsed-1)*cov);
        const done = remArea === 0;
        const fraction = totalArea % cov;
        const measure = Number.isInteger(exactLiters*1000) ? String(exactLiters)
          : (exactLiters>=1 ? Math.floor(exactLiters)+" + " : "")+fraction+"/"+cov;
        const answer = done ? measure : "؟";
        const area = (winArea ? "("+grossArea+" − 2)" : grossArea)+(coats===2 ? " × 2" : "");
        const question = `كل لتر يغطّي ${cov} م². كم لترًا نحتاج لطلاء ${totalArea} م²؟`;
        const reason = done
          ? fraction ? `للجزء الأخير من الجدار نحتاج إلى ${fraction} من أصل ${cov} أجزاء من اللتر. نشتري ${bucketsNeeded} من عبوات اللتر الواحد.`
                     : `كوّنّا ${bucketsNeeded} مجموعات متساوية، في كل منها ${cov} م². كمية الطلاء باللتر هي ${bucketsNeeded}.`
          : `اطلِ ${Math.min(remArea,cov)} م² في الخطوة التالية. ${remArea<cov?"سنستعمل جزءًا من اللتر فقط.":"كل مجموعة تحمل الرقم نفسه تمثّل لترًا واحدًا."}`;
        const nextLabel = done && state.onPaintComplete ? "التالي · توزيع التفاح" : done ? "<svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCw></use></svg> أعد الطلاء" : remArea<cov ? "التالي · أكمل الطلاء" : "التالي · استعمل لترًا";
        state.onPaint?.({question,reason,nextLabel,current:state.litersUsed,limit:paintLimit,done});
        let paintedCursor = 0;
        const sqs = Array.from({ length: grossArea }, (_, i) => {
          if (winIdxSet.has(i)) return `<span class="mw-sq window" title="نافذة"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#PanelsTopLeft></use></svg></span>`;
          const isPainted = paintedCursor < paintedNow;
          const second = paintedCursor + netSingle < paintedNow;
          const index = paintedCursor + (second ? netSingle : 0);
          const fresh = isPainted && index >= previous && animate;
          const group = Math.floor(index/cov) + 1;
          const shade = second ? ["#205688","#60438e"] : ["#19694f","#2875a2"];
          paintedCursor++;
          return `<span class="mw-sq${isPainted ? " painted" : ""}${second?" twice":""}${fresh?" swipe":""}" style="--coat:${shade[(group-1)%2]};animation-delay:${Math.max(0,index-previous)*38}ms">${isPainted ? group : "1م²"}</span>`;
        }).join("");

        container.innerHTML = `
          <div class="mw-card" dir="rtl">
            <div class="mw-toolbar">
              <div class="mw-tabs">
                ${state.allowModeSwitch ? `<button type="button" class="mw-tab" data-mw-mode="build"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#BrickWall></use></svg> بناء الجدار</button>` : ""}
                <button type="button" class="mw-tab active" data-mw-mode="paint"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#PaintRoller></use></svg> طلاء الجدار (المساحة)</button>
              </div>
              <span class="mm-badge">${w} × ${h} = ${grossArea} م²</span>
            </div>

            <div class="mw-math">
              <strong dir="ltr">${totalArea} ÷ ${cov} = ${answer}</strong>
              <span>${question}</span>
              <b dir="ltr">${done ? "("+measure+") × "+cov+" = "+totalArea : totalArea+" − "+paintedNow+" = "+remArea}</b>
              <span>${reason}</span>
            </div>
            <div class="mw-paint-layout">
              <div class="mw-paint-grid" style="grid-template-columns:repeat(${w}, minmax(0,1fr));width:min(100%,${w*42+20}px)">${sqs}</div>
              <div class="mw-bucket-box">
                ${paintBucketSVG(fillPct)}
                <small style="font-weight:700;color:var(--mm-muted)">الباقي في الدلاء: ${+available.toFixed(3)} / ${bucketsNeeded} ل</small>
                <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-mw-paint-step>
                  ${nextLabel}
                </button>
                <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-mw-paint-prev ${!state.litersUsed?"disabled":""}>السابق</button>
              </div>
            </div>

            ${done && fraction ? '<a class="mm-btn mm-btn-soft-blue" href="/lessons/fractions/#parts">كيف نمثّل جزءًا من اللتر بكسر؟</a>' : ""}
            <small style="text-align:center">كل مربع يمثّل 1 م². الرقم داخل المربع يبيّن أيّ لتر استعملنا.${coats===2?" اللون البنفسجي أو الأزرق الداكن للطبقة الثانية.":""}</small>
            <div class="mw-stats">
              <div class="mw-stat"><small>المساحة المطلوب طلاؤها</small><b>${totalArea} م²</b></div>
              <div class="mw-stat"><small>المطليّ الآن</small><b class="c-quo">${paintedNow} م²</b></div>
              <div class="mw-stat"><small>المتبقي</small><b class="c-rem">${remArea} م²</b></div>
              <div class="mw-stat"><small>الطلاء المستعمل</small><b class="c-dvs"><bdi dir="ltr">${done?measure:state.litersUsed}</bdi> لتر</b></div>
              <div class="mw-stat"><small>التكلفة (${state.bucketPriceDzd} دج/ل)</small><b>${done?bucketsNeeded * state.bucketPriceDzd:"؟"} دج</b></div>
            </div>

            <div class="mw-sliders">
              <label class="mw-slider-field">عرض الجدار: <span class="mm-num">${w} م</span>
                <input type="range" min="2" max="10" value="${w}" data-mw-range="wallW">
              </label>
              <label class="mw-slider-field">ارتفاع الجدار: <span class="mm-num">${h} م</span>
                <input type="range" min="2" max="7" value="${h}" data-mw-range="wallH">
              </label>
              <label class="mw-slider-field">تغطية اللتر: <span class="mm-num">${cov} م²</span>
                <input type="range" min="2" max="16" value="${cov}" data-mw-range="coverage">
              </label>
              <label class="mw-slider-field" style="flex-direction:row;align-items:center;gap:6px">
                <input type="checkbox" ${state.hasWindow ? "checked" : ""} data-mw-toggle="hasWindow">
                طرح نافذة (2 م²)
              </label>
              <label class="mw-slider-field" style="flex-direction:row;align-items:center;gap:6px">
                <input type="checkbox" ${coats === 2 ? "checked" : ""} data-mw-toggle="coats">
                طبقتان من الطلاء (2×)
              </label>
            </div>

            <div class="mw-orchard-fb ok" style="font-size:12.5px">
              <b>حساب المساحة:</b> <bdi dir="ltr">${w} × ${h} = ${grossArea}</bdi> م²
              ${winArea || coats===2 ? ` · <bdi dir="ltr">${area} = ${totalArea}</bdi> م²` : ""}
              ${done ? ` · التحقّق: <bdi dir="ltr">(${measure}) × ${cov} = ${totalArea}</bdi> م²` : ""}
            </div>
          </div>`;
        return;
      }

      container.innerHTML = `
        <div class="mw-card" dir="rtl">
          <div class="mw-toolbar">
            <div class="mw-tabs">
              ${Object.entries(VIEW_PRESETS).map(([key,v])=>`<button type="button" class="mw-tab ${state.view===key?'active':''}" data-mw-view="${key}">${v.label}</button>`).join("")}
              <button type="button" class="mw-tab" data-mw-mode="paint"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#PaintRoller></use></svg> طلاء الجدار</button>
            </div>
          </div>
          <div class="mw-math">
            <div><strong data-operation dir="ltr"></strong> <strong data-remainder></strong></div>
            <span>لدينا ${a} طوبة. كم صفًّا كاملًا من ${b} طوبة نستطيع بناءه؟</span>
            <b data-live dir="ltr"></b>
            <span data-reason></span>
          </div>
          <div class="mw-board">
            <canvas aria-label="جدار من ${shownRows} صفوف، في كل صف ${b} طوبة"></canvas>
            <small>${state.view==="front"?"عدّ الطوب من اليسار إلى اليمين":"اسحب الجدار لتدويره"}</small>
          </div>
          <div class="mw-tabs" style="justify-content:center">
            <button class="mm-btn mm-btn-primary" data-wall-next>${shownRows===fullRows?"تابع الشرح ←":"ابنِ صفًّا من "+b+" طوبة"}</button>
            ${shownRows < fullRows-1 ? '<button class="mm-btn mm-btn-soft-blue" data-wall-finish>أكمل كل الصفوف</button>' : ""}
            ${shownRows?'<button class="mm-btn mm-btn-secondary" data-wall-replay><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCw></use></svg> أعد الحركة</button>':""}
          </div>
          <div class="mw-sliders">
            <label class="mw-slider-field">تدوير الجدار: <span data-angle class="mm-num">${Math.round(state.rotY)}°</span>
              <input type="range" min="-75" max="75" ${state.view==="front"?"disabled":""} value="${state.rotY}" data-mw-range="rotY">
            </label>
            <label class="mw-slider-field">التقريب / التكبير: <span data-zoom class="mm-num">${Math.round(state.zoom * 100)}%</span>
              <input type="range" min="0.7" max="1.25" step="0.05" value="${state.zoom}" data-mw-range="zoom">
            </label>
          </div>

          <div class="mw-stats">
            <div class="mw-stat"><small>الطوب الكلي</small><b class="c-div">${a}</b></div>
            <div class="mw-stat"><small>المستعمل الآن</small><b data-count class="c-quo">${usedBricks}</b></div>
            <div class="mw-stat"><small>المتبقي</small><b data-left class="c-rem">${leftBricks}</b></div>
            <div class="mw-stat"><small>الصفوف الكاملة</small><b data-complete class="c-quo">${shownRows}</b></div>
            <div class="mw-stat"><small>في كل صف</small><b class="c-dvs">${b}</b></div>
            ${rem > 0 && state.showRemainder ? `<div class="mw-stat"><small>لإكمال الصف</small><b class="c-over">+${missing}</b></div>` : ""}
          </div>
        </div>`;
      scene=drawWall(container.querySelector("canvas"),state,animate);
    }

    function onClick(e) {
      if(e.target.closest("[data-wall-finish]")) return state.onFinish();
      if(e.target.closest("[data-wall-next]")) return state.onNext();
      if(e.target.closest("[data-wall-replay]")) return render(true);
      const modeBtn = e.target.closest("[data-mw-mode]");
      if (modeBtn) {
        if (modeBtn.dataset.mwMode === "build" && state.onBuild) return state.onBuild();
        state.mode = modeBtn.dataset.mwMode;
        render();
        return;
      }
      const viewBtn = e.target.closest("[data-mw-view]");
      if (viewBtn) {
        const key = viewBtn.dataset.mwView;
        if (VIEW_PRESETS[key]) {
          state.view = key;
          state.rotX = VIEW_PRESETS[key].rotX;
          state.rotY = VIEW_PRESETS[key].rotY;
          render();
        }
        return;
      }
      if (e.target.closest("[data-mw-paint-step]")) navigatePaint("next");
      if (e.target.closest("[data-mw-paint-prev]")) navigatePaint("prev");
    }

    function onChange(e) {
      if (["wallW","wallH","coverage"].includes(e.target.dataset.mwRange)) render();
    }

    function onInput(e) {
      const r = e.target.closest("[data-mw-range]");
      if (r) {
        const key = r.dataset.mwRange;
        state[key] = Number(r.value);
        if(key==="rotY" || key==="zoom"){
          container.querySelector("[data-angle]").textContent=Math.round(state.rotY)+"°";
          container.querySelector("[data-zoom]").textContent=Math.round(state.zoom*100)+"%";
          scene.draw();
          return;
        }
        if (key === "wallW" || key === "wallH" || key === "coverage") {
          state.litersUsed = 0;
          r.previousElementSibling.textContent = r.value + (key==="coverage"?" م²":" م");
          return;
        }
        render();
        return;
      }
      const t = e.target.closest("[data-mw-toggle]");
      if (t) {
        const key = t.dataset.mwToggle;
        if (key === "coats") state.coats = t.checked ? 2 : 1;
        else state[key] = t.checked;
        state.litersUsed = 0;
        render();
      }
    }

    container.addEventListener("click", onClick);
    container.addEventListener("input", onInput);
    container.addEventListener("change", onChange);
    render(true);

    return {
      navigatePaint,
      update(patch = {}) {
        Object.assign(state, patch);
        render();
      },
      getState: () => ({ ...state }),
      destroy() {
        scene?.stop();
        container.removeEventListener("click", onClick);
        container.removeEventListener("input", onInput);
        container.removeEventListener("change", onChange);
      },
    };
  }

  function mountOrchard(container, initialOpts = {}) {
    const total = Math.max(1, Math.floor(initialOpts.total || 47));
    const baskets = Math.max(2, Math.min(12, Math.floor(initialOpts.baskets || 6)));
    const state = {
      total,
      baskets,
      counts: Array(baskets).fill(initialOpts.rounds ?? 0),
      feedback: null, // { kind: 'ok'|'warn'|'err', msg, overIdx, underIdx }
    };

    const placed = () => state.counts.reduce((s, n) => s + n, 0);
    const remaining = () => Math.max(0, state.total - placed());

    function checkDistribution() {
      const min = Math.min(...state.counts);
      const max = Math.max(...state.counts);
      const rem = remaining();
      const targetQ = Math.floor(state.total / state.baskets);
      const targetR = state.total % state.baskets;

      if (max !== min) {
        const overIdx = state.counts.indexOf(max);
        const underIdx = state.counts.indexOf(min);
        const diff = max - min;
        state.feedback = {
          kind: "err",
          overIdx,
          underIdx,
          msg: `انظر! السلة #${overIdx + 1} تحتوي على ${diff} ${diff === 1 ? "تفاحة أكثر" : "تفاحات أكثر"} من السلة #${underIdx + 1}. خذ تفاحة من #${overIdx + 1} وضعها في #${underIdx + 1} ليصبح التوزيع متساوياً!`,
        };
      } else if (rem >= state.baskets) {
        state.feedback = {
          kind: "warn",
          overIdx: -1,
          underIdx: -1,
          msg: `رائع! كل السلال متساوية الآن (${min} لكل سلة)، لكن ما زال لدينا ${rem} تفاحات تكفي لإضافة تفاحة واحدة لكل سلة!`,
        };
      } else if (min === targetQ && rem === targetR) {
        state.feedback = {
          kind: "ok",
          overIdx: -1,
          underIdx: -1,
          msg: `أحسنت! توزيع عادل ومتساوٍ: ${state.baskets} سلال × ${targetQ} تفاحات${targetR > 0 ? ` + باقي ${targetR}` : ""} = ${state.total}.`,
        };
      }
      render();
    }

    function render() {
      const rem = remaining();
      const fb = state.feedback;
      const cards = state.counts
        .map((cnt, idx) => {
          const cls =
            fb?.kind === "ok"
              ? "is-balanced"
              : fb?.overIdx === idx
                ? "is-over"
                : fb?.underIdx === idx
                  ? "is-under"
                  : "";
          const dots = Array.from(
            { length: Math.min(cnt, 20) },
            () => `<span aria-hidden="true"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#Apple></use></svg></span>`,
          ).join("");
          return `
            <div class="mw-obasket ${cls}" data-ob-add="${idx}" role="button" tabindex="0" aria-label="أضف تفاحة للسلة ${idx + 1} (الحالي ${cnt})">
              <div class="mw-obasket-head"><span>#${idx + 1}</span><span class="c-quo">${cnt}</span></div>
              <div class="mw-obasket-dots">${dots || `<small style="color:var(--mm-muted)">فارغة</small>`}</div>
              <button type="button" class="mw-obasket-minus" data-ob-rem="${idx}" ${cnt === 0 ? "disabled" : ""}>− 1 إعادة</button>
            </div>`;
        })
        .join("");

      container.innerHTML = `
        <div class="mw-card" dir="rtl">
          <div class="mw-toolbar">
            <span class="mm-badge"><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#TreeDeciduous></use></svg> البستان: التوزيع بالتساوي (${state.total} ÷ ${state.baskets})</span>
            <span class="mm-badge mm-badge-warm">المتبقي بالصندوق: <b class="mm-num">${rem}</b></span>
          </div>

          <p style="margin:0;font-size:12.5px;color:var(--mm-ink-soft)">اضغط على أي سلة لإضافة تفاحة فيها، أو استخدم زر «جولة متساوية» لإعطاء كل سلة تفاحة واحدة.</p>

          <div class="mw-orchard-baskets">${cards}</div>

          <div class="mw-toolbar" style="justify-content:center">
            <button type="button" class="mm-btn mm-btn-soft-blue mm-btn-sm" data-ob-round ${rem < state.baskets ? "disabled" : ""}>+1 لكل سلة (جولة متساوية)</button>
            <button type="button" class="mm-btn mm-btn-primary mm-btn-sm" data-ob-check>تحقّق من التوزيع</button>
            <button type="button" class="mm-btn mm-btn-secondary mm-btn-sm" data-ob-reset><svg class=mm-glyph aria-hidden=true><use href=/assets/lucide.svg#RotateCcw></use></svg> تفريغ السلال</button>
          </div>

          ${fb ? `<div class="mw-orchard-fb ${fb.kind}" role="status">${fb.msg}</div>` : ""}
        </div>`;
    }

    function fly(indices) {
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      const origin=container.querySelector(".mm-badge-warm").getBoundingClientRect();
      indices.forEach((idx,i)=>{
        const apple=container.querySelector(`[data-ob-add="${idx}"] .mw-obasket-dots span:last-child`);
        if(!apple)return;
        const dest=apple.getBoundingClientRect();
        apple.style.display="inline-block";
        apple.animate([{transform:`translate(${origin.x+origin.width/2-dest.x}px,${origin.y-dest.y}px) scale(1.6)`,opacity:0},{opacity:1,offset:.2},{transform:"translate(0,0)"}],{delay:i*130,duration:650,fill:"backwards",easing:"ease-in-out"});
      });
    }

    function onClick(e) {
      const remBtn = e.target.closest("[data-ob-rem]");
      if (remBtn) {
        e.stopPropagation();
        const idx = Number(remBtn.dataset.obRem);
        if (state.counts[idx] > 0) {
          state.counts[idx] -= 1;
          state.feedback = null;
          render();
        }
        return;
      }
      const addCard = e.target.closest("[data-ob-add]");
      if (addCard) {
        const idx = Number(addCard.dataset.obAdd);
        if (remaining() > 0) {
          state.counts[idx] += 1;
          state.feedback = null;
          render(); fly([idx]);
        }
        return;
      }
      if (e.target.closest("[data-ob-round]")) {
        if (remaining() >= state.baskets) {
          state.counts = state.counts.map((c) => c + 1);
          state.feedback = null;
          render(); fly(state.counts.map((_,i)=>i));
        }
        return;
      }
      if (e.target.closest("[data-ob-check]")) {
        checkDistribution();
        return;
      }
      if (e.target.closest("[data-ob-reset]")) {
        state.counts = Array(state.baskets).fill(0);
        state.feedback = null;
        render();
      }
    }

    if (initialOpts.rounds !== undefined) {
      render();
      container.querySelectorAll("button, p").forEach(el=>el.remove());
      container.querySelectorAll("[data-ob-add]").forEach(el=>{
        el.removeAttribute("tabindex");
        el.setAttribute("role","img");
        el.setAttribute("aria-label","عدد التفاحات في السلة: "+initialOpts.rounds);
        el.style.cursor="default";
      });
      if (initialOpts.rounds) fly(state.counts.map((_,i)=>i));
      return {destroy() { container.getAnimations({subtree:true}).forEach(a=>a.cancel()); }};
    }

    container.addEventListener("click", onClick);
    render();

    return {
      destroy() {
        container.removeEventListener("click", onClick);
      },
    };
  }

  window.MerselWorld = { mountBrickWall, mountOrchard };
})();
