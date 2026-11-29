(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = '../assets/img/projects/', p2 = n => String(n).padStart(2, '0');
  const NS = 'http://www.w3.org/2000/svg';
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  $('#year').textContent = new Date().getFullYear();

  /* ---- بيانات المشاريع ---- */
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

  const byId = id => projects.findIndex(p => p.id === id);

  /* ---- السماء: شروق ← غروب ← ليل ---- */
  const stars = $('#stars');
  for (let i = 0; i < 110; i++) { const s = document.createElement('i'); s.style.cssText = `left:${rnd() * 100}%;top:${rnd() * 100}%;animation-delay:${rnd() * 3.5}s;opacity:${.4 + rnd() * .6};transform:scale(${.6 + rnd() * 1.2})`; stars.append(s); }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const sky = () => {
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    document.documentElement.style.setProperty('--n', ss(0.05, 0.62, p).toFixed(3));
  };
  addEventListener('scroll', sky, { passive: true }); addEventListener('resize', sky); sky();

  /* ---- الهيدر والقائمة ---- */
  const hd = $('#hd');
  const onScroll = () => hd.classList.toggle('solid', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#menuBtn').onclick = e => { const o = hd.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
  $$('#nav a').forEach(a => a.addEventListener('click', () => { hd.classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); }));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count; if (reduce) return;
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---- الجملة التي تضيء كلمة كلمة ---- */
  const big = $('#bigText');
  big.innerHTML = big.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', big);
  const lit = () => {
    const r = big.getBoundingClientRect(), vh = innerHeight;
    const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(prog * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
  if (reduce) words.forEach(w => w.classList.add('on')); else { addEventListener('scroll', lit, { passive: true }); lit(); }

  /* ---- مدينة المشاريع: كل مبنى مشروع، ومظهره من نوع المشروع ---- */
  const G = 560;                       // خط الأرض
  const kinds = {
    tower:  (x, w, h) => `M${x} ${G}V${G - h + 34}L${x + w} ${G - h}V${G}Z`,                       // قمة مائلة بميل الشعار
    kafd:   (x, w, h) => `M${x} ${G}V${G - h + 46}L${x + w / 2} ${G - h}L${x + w} ${G - h + 46}V${G}Z`,
    stepped:(x, w, h) => `M${x} ${G}V${G - h * .72}H${x + w * .14}V${G - h}H${x + w * .86}V${G - h * .72}H${x + w}V${G}Z`,
    block:  (x, w, h) => `M${x} ${G}V${G - h}H${x + w * .3}V${G - h - 16}H${x + w * .62}V${G - h}H${x + w}V${G}Z`,
    low:    (x, w, h) => `M${x} ${G}V${G - h}H${x + w * .7}V${G - h - 22}H${x + w}V${G}Z`,
    saw:    (x, w, h) => { const t = 3, s = w / t; let d = `M${x} ${G}V${G - h}`; for (let i = 0; i < t; i++) d += `L${x + s * i + s * .55} ${G - h - 26}L${x + s * (i + 1)} ${G - h}`; return d + `V${G}Z`; },
    silo:   (x, w, h) => { const r = w / 2; return `M${x} ${G}V${G - h + r}A${r} ${r} 0 0 1 ${x + w} ${G - h + r}V${G}Z`; },
    mosque: (x, w, h) => { const bh = h * .46, r = w * .3, cx = x + w * .4, mx = x + w * .8, mw = w * .13;
      return `M${x} ${G}V${G - bh}H${x + w * .72}V${G}Z M${cx - r} ${G - bh}A${r} ${r} 0 0 1 ${cx + r} ${G - bh}Z M${mx} ${G}V${G - h + 22}L${mx + mw / 2} ${G - h}L${mx + mw} ${G - h + 22}V${G}Z`; }
  };
  const city = [
    [9, 'low', 118, 190], [7, 'stepped', 108, 430], [3, 'kafd', 92, 520], [10, 'block', 102, 320], [6, 'tower', 92, 480],
    [2, 'low', 128, 240], [8, 'block', 128, 270], [16, 'tower', 96, 370], [4, 'mosque', 124, 310], [13, 'saw', 112, 200],
    [11, 'saw', 120, 226], [12, 'silo', 66, 300], [14, 'low', 104, 180], [15, 'block', 100, 236], [1, 'stepped', 92, 350], [5, 'block', 92, 280]
  ];
  const svg = $('#skyline'); const GAP = 6;
  const totalW = city.reduce((s, c) => s + c[2] + GAP, 0) + 20;
  svg.setAttribute('viewBox', `0 0 ${totalW} ${G + 24}`);
  let defs = '', body = '', x = 14;
  city.forEach(([id, kind, w, h], i) => {
    const pi = byId(id), pr = projects[pi], d = kinds[kind](x, w, h), top = G - h - 30;
    let win = '';
    for (let yy = G - 26; yy > top + 24; yy -= 24) for (let xx = x + 9; xx < x + w - 14; xx += 16) if (rnd() < .62) win += `M${xx.toFixed(0)} ${yy}h7v11h-7z`;
    defs += `<clipPath id="cp${i}"><path d="${d}"/></clipPath>`;
    body += `<g class="bld" style="--i:${i}" tabindex="0" role="button" data-open="${pi}" data-name="${pr.name}" data-sub="${pr.client} · ${pr.place}" aria-label="${pr.name} – ${pr.place}">
      <g clip-path="url(#cp${i})"><image href="${IMG}p${p2(id)}/cover.jpg" x="${x}" y="${top}" width="${w}" height="${G - top}" preserveAspectRatio="xMidYMid slice"/>
        <rect class="dim" x="${x}" y="${top}" width="${w}" height="${G - top}"/><path class="win" d="${win}"/></g>
      <path class="shape" d="${d}" fill="none"/></g>`;
    x += w + GAP;
  });
  svg.innerHTML = `<defs>${defs}</defs>${body}<rect class="ground" x="0" y="${G}" width="${totalW}" height="24"/>`;
  const cap = $('#cap'), capN = $('#capN'), capDefault = cap.innerHTML;
  const setCap = el => { if (el) { cap.innerHTML = `<b>${el.dataset.name}</b> — ${el.dataset.sub}`; capN.textContent = 'CLICK TO OPEN'; } else { cap.innerHTML = capDefault; capN.textContent = '16 PROJECTS'; } };
  svg.addEventListener('pointerover', e => setCap(e.target.closest('.bld')));
  svg.addEventListener('pointerleave', () => setCap(null));
  svg.addEventListener('focusin', e => setCap(e.target.closest('.bld')));
  svg.addEventListener('focusout', () => setCap(null));

  /* ---- الخدمات: برج كل طابق فيه خدمة ---- */
  const services = [
    ['إنشاء المباني السكنية والتجارية', 'Construction'], ['الصيانة والترميم والتأهيل', 'Restoration'],
    ['أعمال الهيكل الإنشائي والخرسانة', 'Structure'], ['أعمال البنية التحتية وتسوية المواقع', 'Infrastructure'],
    ['إدارة وتنظيم مواقع المشاريع', 'Project management'], ['أعمال أنظمة السلامة', 'Safety'], ['أعمال الإلكتروميكانيكال', 'Electro-mechanical']
  ];
  const list = $('#svcList'), tower = $('#tower');
  list.innerHTML = services.map(([n, en], i) => `<li class="svc${i === 0 ? ' on' : ''}" data-i="${i}"><span class="n">${p2(i + 1)}</span><h3>${n}</h3><span class="en">${en}</span></li>`).join('');
  let t = `<path d="M150 6L240 30H60Z" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.5)"/><path d="M150 -14V6" stroke="#fff" opacity=".6"/><circle cx="150" cy="-16" r="3" fill="#FF5A4F"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>`;
  services.forEach((s, i) => {
    const y = 34 + i * 74;
    t += `<g class="floor" data-i="${i}"><rect class="fl${i === 0 ? ' on' : ''}" x="60" y="${y}" width="180" height="68"/>`;
    for (let c = 0; c < 5; c++) t += `<rect class="wd${i === 0 ? ' on' : ''}" x="${72 + c * 34}" y="${y + 16}" width="20" height="30"/>`;
    t += `</g>`;
  });
  t += `<rect x="30" y="552" width="240" height="6" fill="#A7A9AC"/>`;
  tower.innerHTML = t;
  const setSvc = i => {
    $$('.svc', list).forEach((l, k) => l.classList.toggle('on', k === i));
    $$('.floor', tower).forEach((f, k) => { $('.fl', f).classList.toggle('on', k === i); $$('.wd', f).forEach(w => w.classList.toggle('on', k === i)); });
  };
  list.addEventListener('pointerover', e => { const l = e.target.closest('.svc'); if (l) setSvc(+l.dataset.i); });
  tower.addEventListener('pointerover', e => { const f = e.target.closest('.floor'); if (f) setSvc(+f.dataset.i); });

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
  plist.addEventListener('click', openFrom); svg.addEventListener('click', openFrom);
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFrom(e); } });
  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show([...thumbs.children].indexOf(b)); });
  $('#galleryPrev').onclick = () => show(gi - 1); $('#galleryNext').onclick = () => show(gi + 1);
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(gi + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show(gi - 1); }
  });
  $('#closeDialog').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
