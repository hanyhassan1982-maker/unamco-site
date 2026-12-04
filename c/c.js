(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.body.classList.add('intro-finished');

  /* ---- القصة: التمرير = زمن البناء (داخل إطار) ---- */
  const story = $('#home'), frame = $('#cframe'), bg = $('#cbg'), hud = $('#hud'), hudT = $('#hudT'), hudBar = $('#hudBar');
  const steps = $$('.c-step', story);
  const stepP = steps.map(s => parseFloat(s.style.getPropertyValue('--p')) || 0);
  const names = [[0, '00 · START'], [.07, '01 · SITE'], [.2, '02 · STRUCTURE'], [.46, '03 · FACADE'], [.62, '04 · ELECTRO-MECHANICAL'], [.76, '05 · SAFETY'], [.88, '06 · HANDOVER']];
  const sky = [[0, '#F3EFE6', '#D8E4F2'], [.45, '#EEF2F6', '#9DB8D8'], [.75, '#F29A5B', '#2A4F8A'], [.9, '#15294F', '#0B1B38'], [1, '#0B2D5B', '#050D1F']];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const skyAt = p => { let i = 0; while (i < sky.length - 2 && p > sky[i + 1][0]) i++; const [p0, a0, b0] = sky[i], [p1, a1, b1] = sky[i + 1], t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0))); return [mix(hex(a0), hex(a1), t), mix(hex(b0), hex(b1), t)]; };
  const reduce = reduceMotion;
  let sc = null;
  try { sc = UnamcoScene.createScene($('#gl')); } catch (e) { sc = null; }
  if (!sc) document.documentElement.classList.add('nogl'); else sc.state.dy = .02;
  let target = 0, cur = 0, lastIn = -1;
  const T = () => parseFloat(getComputedStyle(frame.parentElement).top) || 0;
  const measure = () => { const r = story.getBoundingClientRect(), max = r.height - frame.offsetHeight - 0; target = Math.min(1, Math.max(0, (T() - r.top) / max)); return r; };
  const gl = $('#gl'), size = () => { if (sc) sc.resize(gl.clientWidth, gl.clientHeight); };
  addEventListener('resize', size); size();
  const loop = t => {
    const r = measure();
    cur += (target - cur) * (reduce ? 1 : .1); if (Math.abs(target - cur) < .0005) cur = target;
    const visible = r.bottom > 0 && r.top < innerHeight;
    if (visible) {
      const [top, bot] = skyAt(cur);
      story.style.backgroundColor = mix(hex(top), hex('#E4ECF6'), .55 - Math.min(.5, cur * .5));
      if (cur > .72) story.style.backgroundColor = mix(hex(top), hex('#0B2D5B'), .35);
      let idx = -1;
      if (cur < .06) idx = 0; else { let bestD = 9; stepP.forEach((p, i) => { if (i && Math.abs(cur - p) < .085 && Math.abs(cur - p) < bestD) { bestD = Math.abs(cur - p); idx = i; } }); if (cur > .93) idx = steps.length - 1; }
      if (idx !== lastIn) { steps.forEach((s, i) => s.classList.toggle('in', i === idx)); lastIn = idx; }
      if (sc) { const fb = frame.getBoundingClientRect(); sc.state.fr = { l: fb.left, t: fb.top, w: fb.width, h: fb.height }; sc.state.p = cur; sc.frame(t); }
      const night = cur > .72; hud.classList.toggle('night', night);
      let nm = names[0][1]; names.forEach(([a, n]) => { if (cur >= a) nm = n; }); if (hudT.textContent !== nm) hudT.textContent = nm;
      hudBar.style.width = (cur * 100).toFixed(1) + '%';
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---- الهيدر يتلوّن حسب ما تحته + شريط التقدّم ---- */
  const header = $('.header'), rootStyle = document.documentElement.style;
  const parseRGB = c => (c.match(/[\d.]+/g) || [255, 255, 255, 1]).map(Number);
  let hdTick = false;
  const updHeader = () => {
    hdTick = false;
    const y = (header.offsetHeight || 76) + 2, els = document.elementsFromPoint(innerWidth / 2, y);
    let bgc = null;
    for (const el of els) { if (header.contains(el)) continue; const c = parseRGB(getComputedStyle(el).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > .2)) { bgc = c; break; } }
    if (!bgc) bgc = [255, 255, 255, 1];
    const lum = (.2126 * bgc[0] + .7152 * bgc[1] + .0722 * bgc[2]) / 255, dark = lum < .45;
    const col = `rgba(${bgc[0]},${bgc[1]},${bgc[2]},.94)`;
    rootStyle.setProperty('--hd-bg', col);
    rootStyle.setProperty('--hd-fg', dark ? '#fff' : '#0B2D5B');
    rootStyle.setProperty('--hd-mute', dark ? 'rgba(255,255,255,.7)' : '#5A6B84');
    rootStyle.setProperty('--hd-line', dark ? 'rgba(255,255,255,.2)' : 'rgba(11,45,91,.14)');
    header.classList.toggle('is-dark', dark);
    const mx = document.documentElement.scrollHeight - innerHeight;
    rootStyle.setProperty('--c-pg', mx > 0 ? Math.min(1, scrollY / mx).toFixed(4) : 0);
  };
  const reqHd = () => { if (!hdTick) { hdTick = true; requestAnimationFrame(updHeader); } };
  addEventListener('scroll', reqHd, { passive: true }); addEventListener('resize', reqHd); setInterval(updHeader, 400); updHeader();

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
  const IMG = '../assets/img/projects/';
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
  const floors = [['home', 'الرئيسية'], ['about', 'من نحن'], ['projects', 'مشاريعنا'], ['values', 'معاييرنا'], ['partners', 'شركاؤنا'], ['contact', 'تواصل معنا']];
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
