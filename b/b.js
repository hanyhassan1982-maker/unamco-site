(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = '../assets/img/projects/', p2 = n => String(n).padStart(2, '0');
  $('#year').textContent = new Date().getFullYear();

  /* هيدر */
  const hd = $('#hd');
  const onScroll = () => hd.classList.toggle('solid', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#menuBtn').onclick = e => { const o = hd.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
  $$('#nav a').forEach(a => a.addEventListener('click', () => { hd.classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); }));

  /* ظهور تدريجي */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  /* عدّاد الأرقام */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count; if (reduce) return;
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* جملة تُضيء كلمة كلمة مع التمرير */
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

  /* الخدمات + صورة تتبدل */
  const services = [
    ['إنشاء المباني السكنية والتجارية', 'Construction', 5], ['الصيانة والترميم والتأهيل', 'Restoration', 9],
    ['أعمال الهيكل الإنشائي والخرسانة', 'Structure', 12], ['أعمال البنية التحتية وتسوية المواقع', 'Infrastructure', 4],
    ['إدارة وتنظيم مواقع المشاريع', 'Project management', 8], ['أعمال أنظمة السلامة', 'Safety', 10],
    ['أعمال الإلكتروميكانيكال', 'Electro-mechanical', 13]
  ];
  const list = $('#svcList'), pic = $('#svcPic');
  list.innerHTML = services.map(([n, en], i) => `<li class="svc${i === 0 ? ' on' : ''}" data-i="${i}"><span class="n">${p2(i + 1)}</span><h3>${n}</h3><span class="en">${en}</span></li>`).join('');
  pic.innerHTML = services.map(([, , id], i) => `<img src="${IMG}p${p2(id)}/cover.jpg" alt="" loading="lazy" class="${i === 0 ? 'on' : ''}">`).join('');
  const setSvc = i => { $$('.svc', list).forEach((l, k) => l.classList.toggle('on', k === i)); $$('img', pic).forEach((m, k) => m.classList.toggle('on', k === i)); };
  list.addEventListener('pointerover', e => { const l = e.target.closest('.svc'); if (l) setSvc(+l.dataset.i); });

  /* المشاريع */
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
  // صورة تتبع المؤشر (للشاشات التي بها ماوس فقط)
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
  plist.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    gp = projects[+b.dataset.open]; fl.classList.remove('on');
    $('#galleryTitle').textContent = `${gp.name} — ${gp.place}`;
    dlg.classList.toggle('single', gp.count < 2);
    thumbs.innerHTML = Array.from({ length: gp.count }, (_, k) => `<button type="button" aria-label="الصورة ${k + 1}"><img src="${IMG}p${p2(gp.id)}/t${p2(k + 1)}.jpg" alt="" loading="lazy"></button>`).join('');
    dlg.showModal(); show(0);
  });
  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show([...thumbs.children].indexOf(b)); });
  $('#galleryPrev').onclick = () => show(gi - 1); $('#galleryNext').onclick = () => show(gi + 1);
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(gi + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show(gi - 1); }
  });
  $('#closeDialog').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
