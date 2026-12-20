(() => {
  const path = window.fractionPath;
  const year = document.querySelector("#year");
  const topic = document.querySelector("#topic");
  const practice = document.querySelector("#practice");
  const next = document.querySelector("#continue");
  const progress = window.MerselProgress;
  const years = [...new Set(path.map(l => l.year))];
  years.forEach(label => year.add(new Option(label, label)));
  let index = 0;
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join("");

  function diagram(row) {
    if (row.line != null) {
      const units = Math.max(2, Math.ceil(row.line / row.d));
      const ticks = units * row.d;
      return `<div class="axis" style="--point:${row.line/ticks*100}%" role="img" aria-label="${row.line} خطوات من الصفر، طول كل خطوة 1/${row.d}">
        ${repeat(ticks+1,i => `<i style="left:${i/ticks*100}%">${i%row.d ? "" : i/row.d}</i>`)}<b></b></div>`;
    }
    const [n,d,extra=0] = row.area ? [0,12] : row;
    const label = row.area ? (row.area===1 ? "ثلاثة أعمدة من أربعة" : "تقاطع صفين وثلاثة أعمدة من أصل 12 خانة") : `${n} من أجزاء الوحدة المقسمة إلى ${d}${extra ? "، وبلون آخر "+extra : ""}`;
    return `<div role="img" aria-label="${label}">${repeat(Math.ceil((n+extra)/d)||1, unit => {
      const cols = row.area ? 4 : d===100 ? 10 : d;
      return `<div class="strip ${d===100?"grid100":""}" style="--cols:${cols}">${repeat(d,i=>{
        const pos = unit*d+i;
        let shade = pos<n ? "green" : pos<n+extra ? "orange" : "";
        if (row.area) {
          const selected = i%4<3;
          shade = selected && i<8 && row.area>1 ? "green" : selected && row.area<3 ? "orange" : "";
        }
        return `<i class="${shade}" style="--delay:${i*0.45/d}s"></i>`;
      })}</div>`;
    })}</div>`;
  }

  function equation(value) {
    return value.replace(/(\d+)\/(\d+)/g, '<span class="ratio"><span>$1</span><span>$2</span></span>');
  }

  class Fractions extends window.MerselArtifactBase {
    computeModel() { return path[index]; }
    buildSteps(model) {
      return model.steps.map((step,i) => ({
        ...step, whyText:model.whyText, title:["نلاحظ","نجرّب","نستنتج"][i]
      }));
    }
    renderIcon() { return '<svg class="mm-glyph" aria-hidden="true"><use href="/assets/lucide.svg#ChartPie"></use></svg>'; }
    renderStage(model,step,i,full) {
      const frames = full ? model.steps : [step];
      return frames.map(f=>`<figure>${full ? "<p>"+f.description+"</p>" : ""}
        ${f.rows.map(diagram).join("")}
        <figcaption dir="ltr">${equation(f.expression)}</figcaption></figure>`).join("");
    }
    render() {
      const focus = this.contains(document.activeElement) ? document.activeElement.dataset.maAction : null;
      super.render();
      const stage = this.querySelector(".ma-stage-viewport");
      stage.setAttribute("aria-live","polite");
      this.querySelector(".ma-guide-tools")?.before(stage);
      practice.hidden = !this.showComplete && this.activeStep < this._stepCount-1;
      if (!practice.hidden) {
        const last = this.querySelector('[data-ma-action="next"]');
        if (last) {
          last.textContent = "جرّب بنفسك";
          last.onclick = event => {
            event.stopPropagation();
            practice.querySelector("button").focus();
            practice.scrollIntoView({block:"center"});
          };
        }
      }
      if (focus) this.querySelector(`[data-ma-action="${focus}"]`)?.focus({preventScroll:true});
    }
  }

  const viewer = document.querySelector("mersel-fractions");
  function select(i) {
    index = i;
    const lesson = path[i];
    year.value = lesson.year;
    topic.replaceChildren();
    path.forEach((l,j)=>{
      if (l.year === lesson.year) topic.add(new Option(l.defaultTitle,String(j)));
    });
    topic.value = String(i);
    viewer.setAttribute("kicker",lesson.year);
    viewer.setAttribute("initial-step","0");
    viewer.activeStep = 0;
    viewer.showComplete = false;
    viewer._openPanel = null;
    viewer._paused = false;
    if (viewer.render) viewer.render();
    const answer = practice.querySelector("[role=status]");
    answer.textContent = progress.hasCompleted("fractions",lesson.id) ? "أنجزت هذا الدرس. يمكنك التدريب مجدّدًا." : "";
    practice.querySelector("h2").innerHTML = lesson.question.replace(/[0-9/]+(?: [−+] [0-9/]+)?/g, '<bdi dir="ltr">$&</bdi>');
    const answers = practice.querySelector(".answers");
    answers.replaceChildren();
    lesson.choices.forEach((choice,j)=>{
      const button = document.createElement("button");
      button.className = "mm-btn mm-btn-secondary";
      button.dir = "ltr";
      button.textContent = choice;
      button.onclick = () => {
        if (j !== lesson.answer) {
          answer.textContent = "حاول مجدّدًا. "+lesson.feedback;
          return;
        }
        progress.markLessonComplete("fractions",lesson.id,"fractions-world");
        answer.textContent = "أحسنت! "+lesson.whyText;
        button.className = "mm-btn mm-btn-primary";
        answers.querySelectorAll("button").forEach(b=>b.disabled=true);
        next.focus({preventScroll:true});
      };
      answers.append(button);
    });
    next.textContent = i===path.length-1 ? "العودة إلى المواضيع" : "التالي · "+path[i+1].defaultTitle;
    try {localStorage.setItem("mm_fraction_topic",lesson.id);} catch {}
    history.replaceState(null,"","#"+lesson.id);
  }
  year.onchange = () => select(path.findIndex(l=>l.year===year.value));
  topic.onchange = () => select(Number(topic.value));
  next.onclick = () => {
    if (index===path.length-1) return location.assign("/#topics");
    select(index+1);
    window.scrollTo(0,0);
  };
  let id = location.hash.slice(1);
  try {id ||= localStorage.getItem("mm_fraction_topic");} catch {}
  select(Math.max(0,path.findIndex(l=>l.id===id)));
  customElements.define("mersel-fractions", Fractions);
  progress.setRecentModule("fractions-world");
})();
