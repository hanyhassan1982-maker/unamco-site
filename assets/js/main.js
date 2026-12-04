(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- المقدمة ---------- */
  const intro = $('#brand-intro');
  if (intro) {
    let done = false, timer;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      intro.classList.add('is-leaving');
      document.body.classList.remove('intro-playing');
      document.body.classList.add('intro-finished');
      document.dispatchEvent(new Event('intro-done'));
      setTimeout(() => intro.remove(), reduceMotion ? 0 : 650);
    };
    $('.intro-skip', intro).addEventListener('click', finish);
    timer = setTimeout(finish, reduceMotion ? 180 : 2450);
    addEventListener('pageshow', e => { if (e.persisted) finish(); });
  } else {
    document.body.classList.remove('intro-playing');
    document.body.classList.add('intro-finished');
  }

  /* ---------- الهيرو: المخطط ⇄ الواقع ---------- */
  const stage = $('#heroStage'), handle = $('#seamHandle');
  if (stage && handle) {
    const REST = 0.5;                       // موضع الفاصل عند الراحة (نسبة من العرض)
    let w = 0, h = 0, k = 0, cur = 0, target = 0, lerp = 0.14, raf = 0, drag = false, leaveTimer = 0;
    const measure = () => {
      const was = w ? cur / w : null;
      w = stage.clientWidth; h = stage.clientHeight; k = h * 0.16;      // ميل الفاصل = ميل أوجه الشعار
      stage.style.setProperty('--k', k + 'px');
      if (was !== null) { cur = was * w; target = Math.min(Math.max(target, 0), w); paint(); }
    };
    const paint = () => {
      stage.style.setProperty('--x', cur.toFixed(1) + 'px');
      handle.setAttribute('aria-valuenow', Math.round(Math.max(0, Math.min(100, cur / w * 100))));
    };
    const tick = () => {
      cur += (target - cur) * lerp;
      if (Math.abs(target - cur) < 0.4) { cur = target; raf = 0; } else raf = requestAnimationFrame(tick);
      paint();
    };
    const go = x => { target = Math.max(w * 0.05, Math.min(w * 0.95, x)); if (!raf) raf = requestAnimationFrame(tick); };
    const stopHint = () => stage.classList.remove('hint');
    const xOf = e => e.clientX - stage.getBoundingClientRect().left;

    measure();
    cur = target = -(k + 90);                // البداية: الكل مخطط
    paint();

    stage.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' || drag) { clearTimeout(leaveTimer); lerp = 0.16; go(xOf(e)); stopHint(); }
    });
    stage.addEventListener('pointerdown', e => { drag = true; stopHint(); stage.setPointerCapture?.(e.pointerId); go(xOf(e)); });
    const end = () => { drag = false; };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => { lerp = 0.06; go(w * REST); }, 900);   // يعود لوضع الراحة بهدوء
    });
    handle.addEventListener('keydown', e => {
      const step = { ArrowLeft: -0.06, ArrowRight: 0.06, ArrowDown: -0.06, ArrowUp: 0.06 }[e.key];
      if (step) { e.preventDefault(); stopHint(); lerp = 0.2; go(target + step * w); }
      if (e.key === 'Home') { e.preventDefault(); go(0); }
      if (e.key === 'End') { e.preventDefault(); go(w); }
    });
    addEventListener('resize', measure);

    // حركة الاكتساح الأولى: من مخطط كامل إلى الوضع الأساسي بعد انتهاء المقدمة
    const sweep = () => {
      if (reduceMotion) { cur = target = w * REST; paint(); return; }
      lerp = 0.035; go(w * REST);
      setTimeout(() => { lerp = 0.14; }, 2200);
    };
    if (document.body.classList.contains('intro-finished')) sweep();
    else document.addEventListener('intro-done', sweep, { once: true });
  }

  /* ---------- الخدمات ---------- */
  // الترتيب هو ترتيب مراحل البناء في هيرو النسخة ب: الموقع ← الهيكل ← الواجهات ← الإلكتروميكانيكال ← السلامة
  // [الاسم، English، رقم أيقونة المشهد، تقدّم البناء p في المشهد ثلاثي الأبعاد]
  const services = [
    ['أعمال البنية التحتية وتسوية المواقع', 'Infrastructure', 3, .13],
    ['إدارة وتنظيم مواقع المشاريع', 'Project management', 4, .19],
    ['أعمال الهيكل الإنشائي والخرسانة', 'Structure', 2, .33],
    ['إنشاء المباني السكنية والتجارية', 'Construction', 0, .47],
    ['الصيانة والترميم والتأهيل', 'Restoration', 1, .58],
    ['أعمال الإلكتروميكانيكال', 'Electro-mechanical', 6, .71],
    ['أعمال أنظمة السلامة', 'Safety', 5, 1]
  ];
  /* ---- أيقونات أيزومترية بنفس لغة هيرو النسخة ب: خرسانة، زجاج، رافعة صفراء، مسارات كهروميكانيكا ---- */
  const S = 9, OY = 80;
  const iso = (x, y, z) => [(100 + (x - y) * .866 * S).toFixed(1), (OY + (x + y) * .5 * S - z * S).toFixed(1)];
  const pts = a => a.map(p => iso(...p).join(',')).join(' ');
  const C = { concrete: ['#D5DBE4', '#A8B1BF', '#7F8999'], glass: ['#9CC4EE', '#5D93D0', '#3B6DB1'], dark: ['#52627B', '#3B4A63', '#2D3A52'] };
  let n = 0, st = 55;
  const poly = (a, fill, stroke = 'rgba(255,255,255,.55)') => `<polygon class="s-p" style="--d:${(n++ * st)}ms" points="${pts(a)}" fill="${fill}" stroke="${stroke}" stroke-width=".7" stroke-linejoin="round"/>`;
  const line = (a, color, w = 1.3, dash = '') => `<polyline class="s-l" pathLength="1" style="--d:${(n++ * st)}ms" points="${pts(a)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const box = (x, y, z, w, d, h, c = C.concrete) => poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c[1]) +
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c[2]) +
    poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c[0]);
  const wins = (x, y, z, w, d, h, rows, cols) => {            // خطوط نوافذ على الوجهين المرئيين
    let s = '';
    for (let r = 1; r < rows; r++) { const zz = z + h * r / rows; s += line([[x, y + d, zz], [x + w, y + d, zz], [x + w, y, zz]], 'rgba(255,255,255,.35)', .6); }
    for (let c = 1; c < cols; c++) { const xx = x + w * c / cols; s += line([[xx, y + d, z], [xx, y + d, z + h]], 'rgba(255,255,255,.3)', .6); }
    return s;
  };
  const ground = (g = 9) => poly([[0, 0, 0], [g, 0, 0], [g, g, 0], [0, g, 0]], 'rgba(111,192,245,.10)', 'rgba(111,192,245,.45)') +
    [3, 6].map(k => line([[k, 0, 0], [k, g, 0]], 'rgba(111,192,245,.25)', .5) + line([[0, k, 0], [g, k, 0]], 'rgba(111,192,245,.25)', .5)).join('');
  const crane = (x, y, h) => line([[x, y, 0], [x, y, h]], '#FFC95C', 1.5) + line([[x + 1.6, y, h], [x - 5.5, y, h]], '#FFC95C', 1.5) +
    line([[x - 4.2, y, h], [x - 4.2, y, h - 2.2]], '#FFC95C', .9) + line([[x, y, h], [x - 1.2, y, h + 1.2], [x - 3, y, h]], '#FFC95C', .8);
  const ring = (cx, cy, r, color) => { const [px, py] = iso(cx, cy, 0.05); return `<ellipse class="s-p" style="--d:${(n++ * st)}ms" cx="${px}" cy="${py}" rx="${(r * 1.1 * S).toFixed(1)}" ry="${(r * .64 * S).toFixed(1)}" fill="none" stroke="${color}" stroke-width="1.1"/>`; };
  const dot = (x, y, z, color) => { const [px, py] = iso(x, y, z); return `<circle class="s-p" style="--d:${(n++ * st)}ms" cx="${px}" cy="${py}" r="1.7" fill="${color}"/>`; };
  const scenes = [
    () => ground() + box(1, 1, 0, 2.8, 2.8, 8, C.glass) + wins(1, 1, 0, 2.8, 2.8, 8, 8, 4) + box(5.2, 4.8, 0, 2.6, 2.6, 4.6, C.concrete) + wins(5.2, 4.8, 0, 2.6, 2.6, 4.6, 4, 3),
    () => ground() + box(1.6, 1.6, 0, 4.2, 4.2, 5.6, C.concrete) + wins(1.6, 1.6, 0, 4.2, 4.2, 5.6, 5, 4) +
      [0, 1, 2, 3, 4].map(k => line([[1.2, 6.4, k * 1.3], [6.4, 6.4, k * 1.3], [6.4, 1.2, k * 1.3]], '#FFC95C', .9)).join('') +
      [1.2, 2.9, 4.7, 6.4].map(k => line([[k, 6.4, 0], [k, 6.4, 5.2]], '#FFC95C', .9)).join('') + line([[6.4, 6.4, 0], [6.4, 6.4, 5.2]], '#FFC95C', .9),
    () => ground() + crane(8.6, .4, 9.5) + [0, 1, 2].map(f => [0, 1, 2].map(i => [0, 1, 2].map(k => box(1.2 + i * 2.2, 1.2 + k * 2.2, f * 2.4 + .25, .35, .35, 2.15, C.concrete)).join('')).join('') +
      box(1, 1, f * 2.4 + 2.4, 5, 5, .25, C.concrete)).join(''),
    () => ground() + [1.5, 3, 4.5, 6, 7.5].map(k => line([[k, 0, 0], [k, 9, 0]], 'rgba(255,201,92,.0)', .1)).join('') +
      line([[2.2, 2.2, 0], [7, 2.2, 0], [7, 7, 0], [2.2, 7, 0], [2.2, 2.2, 0]], '#FFC95C', 1.2, '.05 .03') + box(3, 3, 0, 3.2, 3.2, .6, C.concrete) +
      line([[0, 4.5, .3], [3, 4.5, .3], [3, 4.5, .3]], '#3DD6FF', 1.6) + line([[6.2, 4.5, .3], [9, 4.5, .3]], '#3DD6FF', 1.6) + line([[4.6, 0, .3], [4.6, 3, .3]], '#FF6A5C', 1.4) + line([[4.6, 6.2, .3], [4.6, 9, .3]], '#FF6A5C', 1.4) + crane(8.2, 1, 6),
    () => ground() + crane(8.6, .4, 7.5) + box(.8, 5.6, 0, 2.2, 2.2, 5, C.glass) + box(4.6, 1.2, 0, 2.2, 2.2, 3, C.concrete) + box(5.4, 5.4, 0, 2.2, 2.2, 7, C.glass) +
      line([[1.9, 4.6, .1], [5.7, 4.6, .1], [5.7, 3.6, .1]], '#FFC95C', 1, '.04 .03') + line([[2, 4.6, .1], [2, 3, .1]], '#FFC95C', 1, '.04 .03') + line([[6.5, 4.6, .1], [6.5, 5.4, .1]], '#FFC95C', 1, '.04 .03'),
    () => ground() + ring(4, 4, 3.8, '#4FC3FF') + ring(4, 4, 2.4, '#4FC3FF') + box(2.6, 2.6, 0, 2.8, 2.8, 6.2, C.glass) + wins(2.6, 2.6, 0, 2.8, 2.8, 6.2, 6, 3) +
      [[3.2, 5.4, 4.8], [4.6, 5.4, 2.6], [5.4, 3.6, 5.2], [5.4, 4.8, 1.6], [3.8, 5.4, 6.2], [5, 4.2, 6.2]].map(p => dot(...p, '#FF4F4F')).join(''),
    () => ground() + [0, 1, 2, 3, 4].map(f => box(1.6, 1.6, f * 1.6, 5, 5, .22, C.concrete)).join('') +
      [0, 1, 2, 3].map(f => line([[2.2, 2.2, f * 1.6 + 1.4], [6, 2.2, f * 1.6 + 1.4], [6, 6, f * 1.6 + 1.4], [2.2, 6, f * 1.6 + 1.4], [2.2, 2.2, f * 1.6 + 1.4]], f % 2 ? '#FFC95C' : '#3DD6FF', 1.3) +
        line([[3, 3, f * 1.6 + 1.2], [5.2, 3, f * 1.6 + 1.2], [5.2, 5.2, f * 1.6 + 1.2]], '#FF6A5C', 1.1)).join('') +
      line([[2.2, 6, 0], [2.2, 6, 6.8]], '#3DD6FF', 1.4) + line([[6, 6, 0], [6, 6, 6.8]], '#FFC95C', 1.4)
  ];
  const board = $('#servicesBoard');
  const iconSvg = (i, cls) => { n = 0; st = 0; scenes[i](); st = Math.min(55, 1000 / n); n = 0; return `<svg class="${cls}" viewBox="0 0 200 170" aria-hidden="true">${scenes[i]()}</svg>`; };
  const bigIcon = i => iconSvg(i, 'svc-big');
  board.innerHTML = `
    <div class="svc-list" role="tablist" aria-orientation="vertical" aria-label="خدمات أماكن المتحدة">
      ${services.map(([name, en], i) => `
        <button type="button" class="svc-row" role="tab" id="svc-tab-${i}" aria-selected="${i === 0}" aria-controls="svc-panel" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">
          ${iconSvg(services[i][2], 'svc-ico')}
          <span class="svc-name">${name}</span>
          <span class="svc-en" dir="ltr">${en}</span>
        </button>`).join('')}
    </div>
    <div class="svc-sheet" id="svc-panel" role="tabpanel" aria-labelledby="svc-tab-0">
      <div class="svc-art">
        <div class="svc-draw" id="svcDraw"><canvas id="svcGl" aria-hidden="true"></canvas></div>
        <div class="svc-dim" aria-hidden="true"></div>
      </div>
      <div class="svc-title-block">
        <div class="svc-tb-name"><strong id="svcName">${services[0][0]}</strong><span id="svcEn" dir="ltr">${services[0][1]}</span></div>
        <svg class="svc-tb-mark" viewBox="60 8 220 125" aria-hidden="true"><path d="M75 122 L143 19 L165 51 L119 122 Z" fill="#F4FAFF"/><path d="M141 122 L175 70 L196 104 L183 122 Z" fill="#A7A9AC"/><path d="M153 19 L198 19 L264 122 L218 122 Z" fill="#0078D4"/></svg>
      </div>
    </div>`;

  const rows = [...board.querySelectorAll('.svc-row')];
  const panel = $('#svc-panel'), draw = $('#svcDraw');
  const reduceSvc = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* مشهد البناء ثلاثي الأبعاد (نفس مشهد هيرو النسخة ب): اختيار الخدمة يقدّم مرحلة البناء */
  let scn = null, tp = services[0][3], cp = 0, vis = false, raf = 0, auto = null, touched = false, cur = 0;
  try { if (window.UnamcoScene) { scn = UnamcoScene.createScene($('#svcGl')); scn.state.center = true; } } catch (e) { scn = null; }
  if (!scn) draw.innerHTML = iconSvg(services[0][2], 'svc-big');
  const fit = () => { if (scn && draw.clientWidth) scn.resize(draw.clientWidth, draw.clientHeight); };
  if (scn) { if ('ResizeObserver' in window) new ResizeObserver(fit).observe(draw); addEventListener('resize', fit); fit(); }
  const tick = t => {
    cp += (tp - cp) * (reduceSvc ? 1 : .055); if (Math.abs(tp - cp) < .0006) cp = tp;
    scn.state.p = cp; scn.frame(t); raf = vis ? requestAnimationFrame(tick) : 0;
  };
  const select = (i, focus = false, user = true) => {
    if (user) { touched = true; clearInterval(auto); }
    cur = i;
    rows.forEach((r, k) => { r.setAttribute('aria-selected', String(k === i)); r.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', `svc-tab-${i}`);
    $('#svcName').textContent = services[i][0];
    $('#svcEn').textContent = services[i][1];
    tp = services[i][3];
    if (!scn) draw.innerHTML = iconSvg(services[i][2], 'svc-big');
    if (focus) rows[i].focus();
  };
  if (scn) {
    const startAuto = () => {
      if (touched || reduceSvc || auto) return;
      auto = setInterval(() => { if (touched || !vis) return; if (cur >= services.length - 1) { clearInterval(auto); return; } select(cur + 1, false, false); }, 3400);
    };
    new IntersectionObserver(es => {
      vis = es[0].isIntersecting;
      if (vis) { fit(); if (!raf) raf = requestAnimationFrame(tick); startAuto(); }
    }, { threshold: .25 }).observe($('#services'));
  }
  rows.forEach((r, i) => {
    r.addEventListener('click', () => select(i));
    r.addEventListener('focus', () => { if (r.getAttribute('aria-selected') !== 'true') select(i); });
    if (matchMedia('(hover:hover) and (min-width:901px)').matches) r.addEventListener('pointermove', () => { if (r.getAttribute('aria-selected') !== 'true') select(i); });
    r.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); select((i + k + rows.length) % rows.length, true); }
    });
  });

  /* ---------- المشاريع (صور العميل الحقيقية) ---------- */
  // id = رقم المجلد داخل assets/img/projects ، count = عدد صور المعرض
  const projects = [
    { id: 7,  cat: 'towers', name: 'فندق هيلتون الرياض', client: 'الشركة اللطيفية', place: 'حي غرناطة، الرياض', count: 1 },
    { id: 3,  cat: 'towers', name: 'المركز المالي كافد – برج 310', client: 'شركة موبكو', place: 'حي الصحافة، الرياض', count: 1 },
    { id: 6,  cat: 'towers', name: 'فندق سوفتيل', client: 'شركة موبكو', place: 'طريق العروبة، الرياض', count: 21 },
    { id: 10, cat: 'public', name: 'مستشفى SMC 1', client: 'المركز الطبي المتخصص', place: 'طريق الملك فهد، الرياض', count: 6 },
    { id: 8,  cat: 'public', name: 'مبنى المحطة الشرقية', client: 'سابتكو', place: 'حي القادسية، الرياض', count: 22 },
    { id: 2,  cat: 'public', name: 'المقر الرئيسي – السعودية للطاقة', client: 'شركة سعودي ايركون', place: 'حي العارض، الرياض', count: 1 },
    { id: 16, cat: 'public', name: 'مكتب إداري – بورو هابولد', client: 'بورو هابولد', place: 'العليا، الرياض', count: 12 },
    { id: 9,  cat: 'public', name: 'مدارس دلتا', client: 'شركة مينا', place: 'حي المروج، الرياض', count: 1 },
    { id: 4,  cat: 'public', name: 'جامع سعدون متلع العتيبي', client: 'مشروع خيري', place: 'حي البيان، الرياض', count: 9 },
    { id: 13, cat: 'industrial', name: 'مصنع شواحن السيارات الكهربائية', client: 'سعودي كنترول', place: 'منطقة سدير', count: 12 },
    { id: 11, cat: 'industrial', name: 'مصنع SVW للكلادنق والفينير', client: 'SVW', place: 'منطقة سدير', count: 12 },
    { id: 12, cat: 'industrial', name: 'مصنع خرسانة', client: 'شركة الشرق', place: 'ملحم الصناعية', count: 1 },
    { id: 14, cat: 'industrial', name: 'مطبخ مركزي للإعاشة', client: 'شركة كعكات', place: 'الصناعية 2، الرياض', count: 8 },
    { id: 15, cat: 'industrial', name: 'مطبخ ملكي', client: 'شركة فيسكو', place: 'روضة خريم', count: 8 },
    { id: 1,  cat: 'towers', name: 'أجنحة فندقية – 22 شقة', client: 'مشروع سكني فندقي', place: 'حي الخليج، الرياض', count: 6 },
    { id: 5,  cat: 'public', name: 'عمارة 12 شقة و4 محلات', client: 'الأستاذة عواطف باطرفي', place: 'حي الرمال، الرياض', count: 5 }
  ];
  const IMG = '/assets/img/projects/'.slice(1);
  const pdir = p => `${IMG}p${pad2(p.id)}/`;
  function pad2(n) { return String(n).padStart(2, '0'); }
  const pad = pad2;
  const track = $('#projectTrack');
  let slides = [], current = projects;
  const counter = $('#slideCounter'), prevBtn = $('#prev'), nextBtn = $('#next');
  const render = list => {
    current = list;
    track.innerHTML = list.map((p, i) => `
      <button type="button" class="project-card" data-open="${projects.indexOf(p)}" aria-label="عرض صور مشروع ${p.name}">
        <img src="${pdir(p)}cover.jpg" loading="${i < 3 ? 'eager' : 'lazy'}" alt="${p.name} – ${p.place}">
        ${p.count > 1 ? `<span class="project-count" dir="ltr">${p.count} ▣</span>` : ''}
        <span class="project-info"><small>${p.client} · ${p.place}</small><strong>${p.name}</strong></span>
      </button>`).join('');
    slides = [...track.children];
    track.scrollTo({ left: 0 });
    update();
  };
  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = () => slides[0].getBoundingClientRect().width + gap();
  const perView = () => Math.max(1, Math.round((track.clientWidth + gap()) / step()));
  // RTL: scrollLeft سالب، والقيمة المطلقة هي مقدار التمرير من البداية
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const offset = () => Math.abs(track.scrollLeft);
  function update() {
    if (!slides.length) return;
    const n = slides.length, v = perView();
    let first = Math.round(offset() / step());
    if (offset() >= maxScroll() - 2) first = Math.max(0, n - v);
    first = Math.max(0, Math.min(n - v, first));
    const last = Math.min(n, first + v);
    counter.textContent = v === 1 ? `${pad(first + 1)} / ${pad(n)}` : `${pad(first + 1)} – ${pad(last)} / ${pad(n)}`;
    prevBtn.disabled = offset() <= 2; nextBtn.disabled = offset() >= maxScroll() - 2;
  }
  const go = dir => track.scrollBy({ left: -dir * step() * perView(), behavior: reduceMotion ? 'auto' : 'smooth' });
  prevBtn.onclick = () => go(-1);
  nextBtn.onclick = () => go(1);
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(-1); }
  });

  // فلتر النوع
  const filters = $$('#projectFilters button');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const c = btn.dataset.cat;
    render(c === 'all' ? projects : projects.filter(p => p.cat === c));
  }));
  render(projects);

  // معرض الصور
  const dlg = $('#imageDialog'), big = $('#largeImage'), thumbs = $('#galleryThumbs');
  const gTitle = $('#galleryTitle'), gPos = $('#galleryPos');
  let gp = null, gi = 0;
  const show = i => {
    gi = (i + gp.count) % gp.count;
    big.src = `${pdir(gp)}${pad2(gi + 1)}.jpg`;
    big.alt = `${gp.name} – صورة ${gi + 1}`;
    gPos.textContent = `${pad2(gi + 1)} / ${pad2(gp.count)}`;
    [...thumbs.children].forEach((t, k) => t.setAttribute('aria-current', String(k === gi)));
    thumbs.children[gi]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  const openGallery = idx => {
    gp = projects[idx];
    gTitle.textContent = `${gp.name} — ${gp.place}`;
    dlg.classList.toggle('single', gp.count < 2);
    thumbs.innerHTML = Array.from({ length: gp.count }, (_, k) =>
      `<button type="button" aria-label="الصورة ${k + 1}"><img src="${pdir(gp)}t${pad2(k + 1)}.jpg" alt="" loading="lazy"></button>`).join('');
    dlg.showModal(); show(0);
  };
  track.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) openGallery(+b.dataset.open);
  });
  thumbs.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) show([...thumbs.children].indexOf(b));
  });
  $('#galleryPrev').onclick = () => show(gi - 1);   // RTL: السهم الأيمن = السابق
  $('#galleryNext').onclick = () => show(gi + 1);
  dlg.addEventListener('keydown', e => {
    if (!gp) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(gi + 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(gi - 1); }
  });
  $('#closeDialog').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ---------- شريط الشركاء: بطاقات كاملة دائمًا، تنزلق بطاقة بطاقة داخل الكونتينر ---------- */
  const marquee = $('#partnersMarquee');
  if (marquee) {
    const originals = [...marquee.children], vp = marquee.parentElement, gap = 16;
    let idx = 0, timer = 0, paused = false, step = 0;
    const slide = () => {
      if (paused || document.hidden) return;
      idx++; marquee.style.transition = 'transform .8s cubic-bezier(.6,0,.2,1)'; marquee.style.transform = `translateX(${idx * step}px)`;
      if (idx === originals.length) setTimeout(() => { marquee.style.transition = 'none'; marquee.style.transform = 'none'; idx = 0; }, 850);
    };
    const build = () => {
      clearInterval(timer);
      [...marquee.children].slice(originals.length).forEach(n => n.remove());
      marquee.style.transition = 'none'; marquee.style.transform = 'none'; idx = 0;
      const W = vp.clientWidth, k = Math.max(2, Math.floor((W + gap) / (200 + gap))), cw = (W - (k - 1) * gap) / k;
      marquee.style.setProperty('--cw', cw + 'px'); marquee.style.setProperty('--gap', gap + 'px');
      step = cw + gap;
      if (reduceMotion) return;
      // نكرر البطاقات حتى يكون هناك دائمًا بطاقات كاملة قادمة، فيستمر الانزلاق مهما كان العدد
      for (let c = 0; marquee.children.length < originals.length + k; c++) { const cl = originals[c % originals.length].cloneNode(true); cl.setAttribute('aria-hidden', 'true'); const im = cl.querySelector('img'); if (im) im.alt = ''; marquee.appendChild(cl); }
      timer = setInterval(slide, 3000);
    };
    vp.addEventListener('pointerenter', () => { paused = true; }); vp.addEventListener('pointerleave', () => { paused = false; });
    build();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 250); });
  }

  /* ---------- القائمة (جوال) + تبديل اللغة ---------- */
  const toggle = $('#menuToggle'), nav = $('#nav');
  const setOpen = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    document.body.classList.toggle('menu-open', open && matchMedia('(max-width:900px)').matches);
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 900) setOpen(false); });

  const lang = $('#langSwitch');
  lang.addEventListener('click', () => {
    lang.textContent = 'EN قريبًا';
    setTimeout(() => { lang.textContent = 'EN'; }, 2500);
  });

  /* ---------- من نحن: ارتفاع الألواح عند الوصول ---------- */
  const aboutMedia = $('#aboutMedia');
  if (aboutMedia && 'IntersectionObserver' in window && !reduceMotion) {
    aboutMedia.classList.add('pre');
    const io2 = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io2.disconnect();
      requestAnimationFrame(() => aboutMedia.classList.remove('pre'));
    }, { threshold: .3 });
    io2.observe(aboutMedia);
  }

  /* ---------- برج التنقل: مبنى يرتفع مع التمرير (كل دور = قسم) ---------- */
  const floors = [['home', 'الرئيسية'], ['about', 'من نحن'], ['services', 'خدماتنا'], ['projects', 'مشاريعنا'], ['values', 'معاييرنا'], ['partners', 'شركاؤنا'], ['contact', 'تواصل معنا']];
  const tower = document.createElement('nav');
  tower.className = 'tower';
  tower.setAttribute('aria-label', 'أقسام الصفحة');
  tower.innerHTML = `
    <svg class="tower-roof" viewBox="0 0 34 18" aria-hidden="true"><path d="M2 18 12 2l5 6-6 10Z" fill="currentColor" class="r-navy"/><path d="M12 18l6-9 4 6-3 3Z" fill="currentColor" class="r-gray"/><path d="M14 2h7l11 16h-8Z" fill="currentColor" class="r-blue"/></svg>
    ${floors.map(([id, label]) => `<a class="floor" href="#${id}" data-id="${id}"><span class="floor-label">${label}</span></a>`).join('')}`;
  document.body.appendChild(tower);
  const floorEls = [...tower.querySelectorAll('.floor')];
  const floorSecs = floors.map(([id]) => document.getElementById(id));
  let ticking = false;
  const updateTower = () => {
    ticking = false;
    const probe = innerHeight * 0.4;
    let now = 0;
    floorSecs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= probe) now = i; });
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) now = floors.length - 1;
    floorEls.forEach((el, i) => {
      el.classList.toggle('is-reached', i <= now);
      el.classList.toggle('is-current', i === now);
      if (i === now) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    tower.classList.toggle('is-complete', now === floors.length - 1);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateTower); } }, { passive: true });
  addEventListener('resize', updateTower);
  updateTower();

  /* ---------- أرقام الإحصائيات + السنة ---------- */
  $('#year').textContent = new Date().getFullYear();
  const stats = $('#stats');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      stats.querySelectorAll('[data-count]').forEach(el => {
        const goal = Number(el.dataset.count), start = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - start) / 1100);
          el.textContent = Math.round(goal * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: .4 });
    io.observe(stats);
  }
})();
