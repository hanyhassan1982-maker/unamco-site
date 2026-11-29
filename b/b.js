(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = '../assets/img/projects/', p2 = n => String(n).padStart(2, '0');
  const NS = 'http://www.w3.org/2000/svg';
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

  /* الجملة تضيء كلمة كلمة */
  const big = $('#bigText');
  big.innerHTML = big.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', big);
  const lit = () => { const r = big.getBoundingClientRect(), vh = innerHeight; const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(prog * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); };
  if (reduce) words.forEach(w => w.classList.add('on')); else { addEventListener('scroll', lit, { passive: true }); lit(); }

  /* ---- رسم معماري لبرج يُرسم بالخطوط ---- */
  const draw = $('#draw'); let k = 0, out = '';
  const L = (d, cls = '', delay) => `<path class="ln ${cls}" pathLength="1" style="--d:${delay ?? (k += 14)}" d="${d}"/>`;
  const D = (d, delay) => `<path class="ln dash" style="--d:${delay}" d="${d}"/>`;
  const T = (x, y, s, delay, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" style="--d:${delay}">${s}</text>`;
  const G = 600, X0 = 130, X1 = 310;
  out += L(`M20 ${G}H420`, 'bold', 0);                                           // الأرض
  out += L(`M${X0} ${G}V150H${X1}V${G}`, 'bold', 150);                           // جسم البرج
  out += L(`M${X0 + 24} 150V96H${X1 - 24}V150`, 'bold', 520);                    // التاج
  out += L(`M${X0 + 48} 96L220 40L${X1 - 48} 96`, '', 700);                      // القمة المائلة
  out += L(`M220 40V8`, 'thin', 820);
  for (let y = 174, i = 0; y < G; y += 26, i++) out += L(`M${X0} ${y}H${X1}`, 'thin', 800 + i * 40);   // الأدوار
  for (let x = X0 + 30, i = 0; x < X1; x += 30, i++) out += L(`M${x} 150V${G}`, 'thin', 1100 + i * 60);   // الأعمدة
  out += L(`M30 ${G}V470H${X0}`, '', 1500) + L(`M${X1} 470H410V${G}`, '', 1500);   // البوديوم
  for (let x = 56; x < X0 - 8; x += 24) out += L(`M${x} 500V570`, 'thin', 1800);
  for (let x = X1 + 24; x < 404; x += 24) out += L(`M${x} 500V570`, 'thin', 1800);
  // محاور وأبعاد بالأزرق
  [X0, 220, X1].forEach((x, i) => { out += D(`M${x} 650V${G + 4}M${x} 30V-6`, 1900 + i * 150).replace('V-6', 'V-6'); });
  ['A', 'B', 'C'].forEach((c, i) => { const x = [X0, 220, X1][i]; out += `<circle class="bub" cx="${x}" cy="-18" r="11" style="--d:${2000 + i * 150}"/>` + T(x, -15, c, 2000 + i * 150, 'middle'); });
  out += D(`M60 ${G + 26}H${X0 - 0}M${X0} ${G + 20}V${G + 32}M60 ${G + 20}V${G + 32}`, 2300) + T(95, G + 42, '6.00', 2300, 'middle');
  out += D(`M${X0} ${G + 26}H220M220 ${G + 20}V${G + 32}`, 2400) + T(175, G + 42, '9.00', 2400, 'middle');
  out += D(`M220 ${G + 26}H${X1}M${X1} ${G + 20}V${G + 32}`, 2500) + T(265, G + 42, '9.00', 2500, 'middle');
  [[G, '±0.00'], [150, '+ 48.00'], [40, '+ 70.00']].forEach(([y, s], i) => { out += D(`M${X1 + 14} ${y}H432M${X1 + 14} ${y}l8 -5v10z`, 2600 + i * 120) + T(432, y - 6, s, 2600 + i * 120, 'end'); });
  draw.innerHTML = out;

  /* ---- الخدمات: جدول أعمال ---- */
  const icons = ['<path d="M3 21V9l9-6 9 6v12H3Z"/><path d="M9 21v-8h6v8M3 10h18"/>', '<path d="M4 20h16M6 17l5-5 3 3 5-7M17 8h2v2"/><path d="M4 4h16v16H4z"/>', '<path d="M3 21h18M6 21V7h12v14M4 7l8-4 8 4M9 11h6M9 15h6"/>', '<path d="M2 19h20M3 15l5-6 4 4 5-8 4 4M5 19v-4M12 19v-6M19 19v-7"/>', '<rect x="3" y="5" width="18" height="16"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M14 14h3M7 18h3"/>', '<path d="M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-4Z"/><path d="m9 12 2 2 4-4"/>', '<path d="M4 5h7v7H4zM13 12h7v7h-7zM11 8h4M8 12v4h5M17 4v5M14 6h6"/>'];
  const services = [['إنشاء المباني السكنية والتجارية', 'Construction'], ['الصيانة والترميم والتأهيل', 'Restoration'], ['أعمال الهيكل الإنشائي والخرسانة', 'Structure'], ['أعمال البنية التحتية وتسوية المواقع', 'Infrastructure'], ['إدارة وتنظيم مواقع المشاريع', 'Project management'], ['أعمال أنظمة السلامة', 'Safety'], ['أعمال الإلكتروميكانيكال', 'Electro-mechanical']];
  const sl = $('#svcList');
  sl.innerHTML = services.map(([n, en], i) => `<li class="svc"><span class="n">${p2(i + 1)}</span><svg viewBox="0 0 24 24" aria-hidden="true">${icons[i].replace(/<(path|rect) /g, '<$1 pathLength="1" ')}</svg><h3>${n}</h3><span class="en">${en}</span></li>`).join('');
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); sio.unobserve(e.target); } }), { threshold: .5 });
  $$('.svc', sl).forEach(el => sio.observe(el));

  /* ---- فهرس المشاريع ---- */
  const plist = $('#plist'), fl = $('#float'), flImg = $('img', fl);
  const render = arr => {
    plist.innerHTML = arr.map((p, i) => `<li><button type="button" class="prow" data-open="${projects.indexOf(p)}" aria-label="عرض صور ${p.name}">
      <span class="n">${p2(i + 1)}</span><img class="thumb" src="${IMG}p${p2(p.id)}/t01.jpg" alt="" loading="lazy">
      <span class="t">${p.name}</span><span class="c">${p.client}</span><span class="p">${p.place}</span><span class="k">${p.count > 1 ? p.count + ' PHOTOS' : '1 PHOTO'}</span></button></li>`).join('');
  };
  render(projects);
  $$('#tabs button').forEach(b => b.addEventListener('click', () => {
    $$('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render(b.dataset.cat === 'all' ? projects : projects.filter(p => p.cat === b.dataset.cat));
  }));
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (tx - cx) * .18; cy += (ty - cy) * .18; fl.style.left = cx + 'px'; fl.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    plist.addEventListener('pointermove', e => { tx = e.clientX - 40; ty = e.clientY; if (!raf) { cx = tx; cy = ty; loop(); } });
    plist.addEventListener('pointerover', e => { const b = e.target.closest('[data-open]'); if (!b) return; flImg.src = `${IMG}p${p2(projects[+b.dataset.open].id)}/cover.jpg`; fl.classList.add('on'); });
    plist.addEventListener('pointerleave', () => { fl.classList.remove('on'); cancelAnimationFrame(raf); raf = 0; });
  }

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
