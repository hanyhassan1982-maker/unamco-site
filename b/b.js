(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = '../assets/img/projects/', p2 = n => String(n).padStart(2, '0');
  $('#year').textContent = new Date().getFullYear();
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

  const hd = $('#hd'), menu = $('#menuBtn');
  menu.onclick = () => { const o = hd.classList.toggle('open'); menu.setAttribute('aria-expanded', o); };
  $$('#nav a').forEach(a => a.addEventListener('click', () => { hd.classList.remove('open'); menu.setAttribute('aria-expanded', false); }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count; if (reduce) return;
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));
  const big = $('#bigText');
  big.innerHTML = big.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', big);
  const lit = () => { const r = big.getBoundingClientRect(), vh = innerHeight; const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(prog * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); };
  if (reduce) words.forEach(w => w.classList.add('on')); else { addEventListener('scroll', lit, { passive: true }); lit(); }

  /* ---- القصة: التمرير = زمن البناء ---- */
  const story = $('#story'), bg = $('#bg'), hud = $('#hud'), hudT = $('#hudT'), hudBar = $('#hudBar');
  const steps = $$('.step', story);
  const sio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting && e.intersectionRatio > .35 || e.target.classList.contains('hero') && e.isIntersecting)), { threshold: [0, .35, .6] });
  steps.forEach(s => sio.observe(s));
  const names = [[0, '00 · START'], [.07, '01 · SITE'], [.2, '02 · STRUCTURE'], [.46, '03 · FACADE'], [.62, '04 · ELECTRO-MECHANICAL'], [.76, '05 · SAFETY'], [.88, '06 · HANDOVER']];
  const sky = [[0, '#F3EFE6', '#D8E4F2'], [.45, '#EEF2F6', '#9DB8D8'], [.75, '#F29A5B', '#2A4F8A'], [.9, '#15294F', '#0B1B38'], [1, '#0B2D5B', '#050D1F']];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const skyAt = p => { let i = 0; while (i < sky.length - 2 && p > sky[i + 1][0]) i++; const [p0, a0, b0] = sky[i], [p1, a1, b1] = sky[i + 1], t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0))); return [mix(hex(a0), hex(a1), t), mix(hex(b0), hex(b1), t)]; };

  let sc = null;
  try { const cv = $('#gl'); sc = UnamcoScene.createScene(cv); } catch (e) { sc = null; }
  if (!sc) document.documentElement.classList.add('nogl');
  let target = 0, cur = 0;
  const measure = () => { const r = story.getBoundingClientRect(), max = r.height - innerHeight; target = Math.min(1, Math.max(0, -r.top / max)); return r; };
  const size = () => { if (sc) sc.resize(innerWidth, innerHeight); };
  addEventListener('resize', size); size();
  let last = '';
  const loop = t => {
    const r = measure();
    cur += (target - cur) * (reduce ? 1 : .08); if (Math.abs(target - cur) < .0005) cur = target;
    const visible = r.bottom > 0 && r.top < innerHeight;
    if (visible && sc) {
      sc.state.p = cur; sc.frame(t);
      const [top, bot] = skyAt(cur); const g = `linear-gradient(to top,${bot},${top})`; if (g !== last) { bg.style.background = `linear-gradient(to bottom,${top},${bot})`; last = g; }
      const night = cur > .72; hd.classList.toggle('night', night); hud.classList.toggle('night', night);
      let nm = names[0][1]; names.forEach(([a, n]) => { if (cur >= a) nm = n; }); if (hudT.textContent !== nm) hudT.textContent = nm;
      hudBar.style.width = (cur * 100).toFixed(1) + '%';
    }
    hud.classList.toggle('off', !visible || !sc);
    hd.classList.toggle('solid', !visible || r.top < -40 && cur >= 1);
    if (!visible) hd.classList.remove('night');
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---- فهرس المشاريع ---- */
  const plist = $('#track'), fl = { classList: { remove() {} } };
  const render = arr => {
    plist.innerHTML = arr.map((p, i) => `<li><button type="button" class="pc" data-open="${projects.indexOf(p)}" aria-label="عرض صور ${p.name}">
      <img src="${IMG}p${p2(p.id)}/cover.jpg" alt="" loading="lazy"><span class="pn">${p2(i + 1)}</span>
      <span class="pi"><b>${p.name}</b><i>${p.client} · ${p.place}</i><em>${p.count > 1 ? p.count + ' PHOTOS' : '1 PHOTO'}</em></span></button></li>`).join('');
    plist.scrollLeft = 0; upd();
  };
  const upd = () => { const c = [...plist.children]; if (!c.length) return; const mid = plist.getBoundingClientRect().left + plist.clientWidth / 2; let k = 0, d = 1e9;
    c.forEach((el, i) => { const r = el.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - mid); if (x < d) { d = x; k = i; } });
    $('#rPos').textContent = `${p2(k + 1)} / ${p2(c.length)}`; };
  plist.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  const step = dir => plist.scrollBy({ left: dir * Math.min(plist.clientWidth * .6, 520), behavior: 'smooth' });
  $('#rPrev').onclick = () => step(1); $('#rNext').onclick = () => step(-1);
  plist.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } });
  { let down = false, sx = 0, sl = 0, moved = 0;
    plist.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = plist.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); plist.classList.add('drag'); plist.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { down = false; plist.classList.remove('drag'); });
    plist.addEventListener('click', e => { if (moved > 6) { e.stopImmediatePropagation(); e.preventDefault(); moved = 0; } }, true); }
  render(projects);
  $$('#tabs button').forEach(b => b.addEventListener('click', () => {
    $$('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render(b.dataset.cat === 'all' ? projects : projects.filter(p => p.cat === b.dataset.cat));
  }));

  const std = $('#values'), sn = $('#stdNum'), st = $$('#stdTxt .a'), tk = $$('.std-ticks i');
  let si = -1;
  const stdLoop = () => { const r = std.getBoundingClientRect(), mx = r.height - innerHeight; if (r.bottom > 0 && r.top < innerHeight) {
    const p = Math.min(.999, Math.max(0, -r.top / mx)), k = Math.min(2, Math.floor(p * 3));
    if (k !== si) { si = k; sn.textContent = '0' + (k + 1); sn.classList.remove('sw'); void sn.offsetWidth; sn.classList.add('sw');
      st.forEach((el, i) => el.classList.toggle('on', i >> 1 === k)); tk.forEach((t, i) => t.classList.toggle('on', i <= k)); } } };
  addEventListener('scroll', stdLoop, { passive: true }); stdLoop();

  { const r = $('#ring'); if (r) { const t = [...r.dataset.t]; r.innerHTML = t.map((ch, i) => `<i style="transform:rotate(${(i * 360 / t.length).toFixed(2)}deg)">${ch === ' ' ? '&nbsp;' : ch}</i>`).join(''); } }

  /* معرض الصور */
  const dlg = $('#imageDialog'), bigImg = $('#largeImage'), thumbs = $('#galleryThumbs');
  let gp = null, gi = 0;
  const show = i => {
    gi = (i + gp.count) % gp.count;
    bigImg.src = `${IMG}p${p2(gp.id)}/${p2(gi + 1)}.jpg`; bigImg.alt = `${gp.name} – صورة ${gi + 1}`;
    $('#galleryPos').textContent = `${p2(gi + 1)} / ${p2(gp.count)}`;
    [...thumbs.children].forEach((t, k) => t.setAttribute('aria-current', k === gi));
    thumbs.children[gi]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  const openFrom = e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    gp = projects[+b.dataset.open]; fl.classList.remove('on');
    $('#galleryTitle').textContent = `${gp.name} — ${gp.place}`;
    dlg.classList.toggle('single', gp.count < 2);
    thumbs.innerHTML = Array.from({ length: gp.count }, (_, k) => `<button type="button" aria-label="الصورة ${k + 1}"><img src="${IMG}p${p2(gp.id)}/t${p2(k + 1)}.jpg" alt="" loading="lazy"></button>`).join('');
    dlg.showModal(); show(0);
  };
  plist.addEventListener('click', openFrom);
  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show([...thumbs.children].indexOf(b)); });
  $('#galleryPrev').onclick = () => show(gi - 1); $('#galleryNext').onclick = () => show(gi + 1);
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(gi + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show(gi - 1); }
  });
  $('#closeDialog').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
