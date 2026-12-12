<?php
require __DIR__ . '/lib.php';
$c = content();
function hero_src(array $c, string $path): string {
    $id = (int)pget($c, $path, 0); $ps = projects(); $i = find_project($ps, $id);
    if ($i === null || empty($ps[$i]['imgs'])) { foreach ($ps as $p) if (!empty($p['imgs'])) return proj_url($p, $p['imgs'][0]); return ''; }
    return proj_url($ps[$i], $ps[$i]['imgs'][0]);
}
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<?php if (!pget($c, 'site.indexable')): ?><meta name="robots" content="noindex"><?php endif; ?>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="<?= e(pget($c,'site.description')) ?>">
<meta name="theme-color" content="#0B2D5B">
<title><?= e(pget($c,'site.title')) ?></title>
<link rel="icon" type="image/svg+xml" href="assets/img/unamco-symbol.svg">
<link rel="stylesheet" href="assets/css/site.css?v=11">
</head>
<body class="intro-playing">

<a class="skip-link" href="#main">تخطي إلى المحتوى</a>

<!-- مقدمة العلامة -->
<div id="brand-intro" class="intro" role="status" aria-label="مقدمة علامة يونامكو">
  <div class="intro-grid" aria-hidden="true"></div>
  <div class="intro-stage">
    <div class="intro-kicker" dir="ltr">FROM BLUEPRINT TO REALITY <span>/</span> <span class="intro-kicker-ar" dir="rtl">من المخطط إلى الواقع</span></div>
    <svg class="intro-logo" viewBox="0 0 370 195" role="img" aria-label="UNAMCO logo">
      <path class="intro-facet intro-facet-navy" d="M75 122 L143 19 L165 51 L119 122 Z" fill="#0B2D5B" stroke="#d3edff" stroke-width="1.35" pathLength="100"/>
      <path class="intro-facet intro-facet-gray" d="M141 122 L175 70 L196 104 L183 122 Z" fill="#A7A9AC" stroke="#f1f2f3" stroke-width="1.35" pathLength="100"/>
      <path class="intro-facet intro-facet-blue" d="M153 19 L198 19 L264 122 L218 122 Z" fill="#0078D4" stroke="#65c3ff" stroke-width="1.35" pathLength="100"/>
    </svg>
    <img class="intro-wordmark" src="assets/img/unamco-wordmark-vector.svg" alt="UNAMCO" width="420" height="62">
    <div class="intro-line" aria-hidden="true"></div>
    <div class="intro-subtitle" dir="ltr">UNITED AMAKIN CONTRACTING EST.</div>
  </div>
  <button class="intro-skip" type="button" aria-label="تخطي المقدمة">تخطي المقدمة</button>
</div>

<header class="header">
  <div class="wrap header-row">
    <a href="#home" class="logo">
      <img src="assets/img/unamco-logo.svg" alt="شعار أماكن المتحدة" width="104" height="55">
      <span class="logo-name">أماكن المتحدة<small>للمقاولات العامة</small></span>
    </a>

    <nav id="nav" aria-label="القائمة الرئيسية">
      <a href="#home">الرئيسية</a>
      <a href="#about">من نحن</a>
      <a href="#services">خدماتنا</a>
      <a href="#projects">مشاريعنا</a>
      <a href="#partners">شركاؤنا</a>
      <a class="nav-contact" href="#contact">تواصل معنا</a>
      <div class="nav-foot" dir="ltr">UNAMCO — BUILDING STRONGER TOGETHER</div>
    </nav>

    <div class="header-actions">
      <a class="btn btn-solid btn-sm header-cta" href="#contact">تواصل معنا</a>
      <button type="button" class="lang-switch" id="langSwitch" aria-label="English version coming soon" title="النسخة الإنجليزية قريبًا">EN</button>
      <button class="menu-toggle" id="menuToggle" aria-label="فتح القائمة" aria-controls="nav" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>

<main id="main">

  <!-- الرئيسية: الصورة تبدأ كمخطط هندسي، وفاصل بأوجه الشعار الثلاثة يحوّلها إلى واقع -->
  <section class="hero" id="home" aria-label="مؤسسة أماكن المتحدة للمقاولات العامة">
    <svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <!-- يحوّل أي صورة إلى رسم خطوط (كشف حواف) بلون المخطط الأزرق -->
        <filter id="bpEdges" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0"/>
          <feGaussianBlur stdDeviation="1.1"/>
          <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" bias="0" edgeMode="duplicate" preserveAlpha="true"/>
          <feComponentTransfer><feFuncR type="linear" slope="5"/></feComponentTransfer>
          <feColorMatrix type="matrix" values="0 0 0 0 .62  0 0 0 0 .83  0 0 0 0 .97  1 0 0 0 0"/>
        </filter>
      </defs>
    </svg>

    <div class="hero-blueprint" aria-hidden="true"></div>

    <div class="hero-stage hint" id="heroStage">
      <div class="stage-bp" aria-hidden="true">
        <img class="bp-img" src="<?= e(hero_src($c,'hero.project')) ?>" alt="">
        <div class="bp-marks">
          <span class="dim dim-top"><em>من المخطط إلى الواقع</em></span>
          <span class="dim dim-side"></span>
          <i class="cross cross-a"></i><i class="cross cross-b"></i>
        </div>
      </div>
      <div class="stage-real" aria-hidden="true"><img src="<?= e(hero_src($c,'hero.project')) ?>" alt="" fetchpriority="high"></div>
      <div class="seam" aria-hidden="true"><i></i><i></i><i></i></div>
      <button type="button" class="seam-handle" id="seamHandle" role="slider" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="58" aria-label="حرّك الفاصل لتحويل المخطط إلى واقع">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M8 7 3 12l5 5M16 7l5 5-5 5M3 12h18"/></svg>
      </button>
      <span class="stage-tag tag-real" aria-hidden="true">الواقع</span>
      <span class="stage-tag tag-bp" aria-hidden="true">المخطط</span>
    </div>

    <div class="wrap hero-body">
      <div class="hero-copy">
        <div class="hero-brand" dir="ltr" aria-hidden="true">
          <img class="hero-wordmark" src="assets/img/unamco-wordmark-vector.svg" alt="" width="220" height="33">
          <small>BUILDING STRONGER TOGETHER</small>
        </div>
        <h1><?= nl2br(e(pget($c,'hero.title')), false) ?></h1>
        <p><?= e(pget($c,'hero.text')) ?></p>
        <div class="hero-actions">
          <a class="btn btn-solid" href="#projects"><?= e(pget($c,'hero.btn1')) ?></a>
          <a class="btn btn-text" href="#services"><?= e(pget($c,'hero.btn2')) ?></a>
        </div>
      </div>
    </div>

    <div class="wrap">
      <dl class="stats" id="stats">
        <?php foreach (pget($c,'stats',[]) as $s): ?><div><dt><?= e($s['label']) ?></dt><dd data-count="<?= (int)preg_replace('/\D/','',(string)$s['value']) ?>"><?= e($s['value']) ?></dd></div>
        <?php endforeach; ?>
      </dl>
    </div>
  </section>

  <!-- من نحن -->
  <section class="section about" id="about">
    <div class="wrap about-grid">
      <div class="about-copy">
        <h2><?= e(pget($c,'about.title')) ?></h2>
        <p class="lead"><?= e(pget($c,'about.lead')) ?></p>
        <p class="about-text"><?= e(pget($c,'about.text')) ?></p>
        <a class="btn btn-text on-light" href="#contact"><?= e(pget($c,'about.btn')) ?></a>
      </div>
      <!-- ثلاثة ألواح بميل الشعار تتدرج في الارتفاع كأنها مبنى يرتفع -->
      <figure class="about-media" id="aboutMedia">
        <svg class="about-art" viewBox="0 0 620 560" role="img" aria-label="مبنى حديث - صورة توضيحية">
          <defs><clipPath id="ab-a"><path d="M110 0 H400 L330 560 H40 Z"/></clipPath></defs>
          <g class="slab slab-c"><path d="M527 300 H597 L564 560 H494 Z" fill="#0078D4"/></g>
          <g class="slab slab-b">
            <path d="M409 150 H517 L466 560 H358 Z" fill="#0B2D5B"/>
            <text transform="translate(419 542) rotate(-83)" direction="ltr" style="direction:ltr;unicode-bidi:bidi-override" fill="#9FD3F7" font-family="Montserrat,Cairo,sans-serif" font-size="9.5" font-weight="600" letter-spacing="2.4">UNITED AMAKIN CONTRACTING EST.</text>
          </g>
          <g class="slab slab-a">
            <g clip-path="url(#ab-a)"><image href="<?= e(hero_src($c,'about.project')) ?>" x="40" y="0" width="380" height="560" preserveAspectRatio="xMidYMid slice"/></g>
            <path d="M110 0 H400 L330 560 H40 Z" fill="none" stroke="#0B2D5B" stroke-opacity=".25" stroke-width="1"/>
          </g>
        </svg>
        <figcaption>UNAMCO <b>EST. RIYADH</b></figcaption>
      </figure>
    </div>
  </section>

  <!-- خدماتنا -->
  <section class="section services" id="services">
    <div class="wrap">
      <div class="section-top">
        <h2><?= nl2br(e(pget($c,'services.title')), false) ?></h2>
        <p><?= e(pget($c,'services.text')) ?></p>
      </div>
      <div id="servicesBoard" class="svc-board"></div>
    </div>
  </section>

  <!-- مشاريعنا -->
  <section class="section projects" id="projects">
    <div class="wrap">
      <div class="section-top">
        <h2><?= nl2br(e(pget($c,'projects.title')), false) ?></h2>
        <div class="slide-controls">
          <span id="slideCounter" dir="ltr" aria-live="polite">01 – 03 / 06</span>
          <button id="prev" type="button" aria-label="السابق">→</button>
          <button id="next" type="button" aria-label="التالي">←</button>
        </div>
      </div>
      <div class="project-filters" id="projectFilters" role="group" aria-label="تصفية المشاريع">
        <button type="button" data-cat="all" aria-pressed="true">الكل</button>
        <?php foreach (pget($c,'cats',[]) as $cat): ?><button type="button" data-cat="<?= e($cat['key']) ?>" aria-pressed="false"><?= e($cat['label']) ?></button>
        <?php endforeach; ?>
      </div>
      <div class="project-track" id="projectTrack" aria-label="سلايدر المشاريع" tabindex="0"></div>
      <p class="notice"><?= e(pget($c,'projects.notice')) ?></p>
    </div>
  </section>

  <!-- لماذا أماكن -->
  <section class="values" id="values" aria-labelledby="valuesTitle">
    <img class="values-symbol" src="assets/img/unamco-symbol.svg" alt="" aria-hidden="true">
    <div class="wrap values-grid">
      <div class="values-heading">
        <h2 id="valuesTitle"><?= e(pget($c,'values.title')) ?></h2>
        <p><?= e(pget($c,'values.text')) ?></p>
      </div>
      <div class="values-list">
        <?php foreach (pget($c,'values.items',[]) as $v): ?><article><h3><?= e($v['title']) ?></h3><p><?= e($v['text']) ?></p></article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- شركاؤنا -->
  <section class="section partners" id="partners">
    <div class="wrap">
      <div class="section-top">
        <h2><?= e(pget($c,'partners.title')) ?></h2>
        <p><?= e(pget($c,'partners.text')) ?></p>
      </div>
    </div>
    <div class="partners-viewport" aria-label="شعارات الشركاء">
      <div class="partners-marquee" id="partnersMarquee">
        <?php foreach (partners() as $pt): $src = preg_match('#^https?://#', (string)$pt['logo']) ? $pt['logo'] : 'uploads/partners/' . $pt['logo']; ?><div class="partner-card"><img src="<?= e($src) ?>" alt="<?= e($pt['name']) ?>" referrerpolicy="no-referrer" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'pc-alt',textContent:this.alt}))"></div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- تواصل معنا -->
  <section class="contact" id="contact">
    <div class="wrap contact-layout">
      <div class="contact-copy">
        <h2><?= nl2br(e(pget($c,'contact.title')), false) ?></h2>
        <p><?= e(pget($c,'contact.text')) ?></p>
        <a class="btn btn-light" href="mailto:<?= e(pget($c,'contact.email')) ?>"><?= e(pget($c,'contact.btn')) ?></a>
      </div>
      <dl class="contact-details">
        <div><dt>البريد الإلكتروني</dt><dd class="latin"><a href="mailto:<?= e(pget($c,'contact.email')) ?>"><?= e(pget($c,'contact.email')) ?></a></dd></div>
        <div><dt>الهاتف</dt><dd class="latin"><?php $i = 0; foreach (array_filter([pget($c,'contact.phone1'), pget($c,'contact.phone2')]) as $ph): if ($i++) echo '<span class="sep"></span>'; ?><a href="tel:<?= e(preg_replace('/[^+\d]/','',$ph)) ?>" dir="ltr"><?= e($ph) ?></a><?php endforeach; ?></dd></div>
        <div><dt>الموقع</dt><dd><span class="addr"><?= e(pget($c,'contact.city')) ?> <bdi dir="ltr"><?= e(pget($c,'contact.postal')) ?></bdi>، <?= e(pget($c,'contact.country')) ?></span><a class="map-link" href="https://www.google.com/maps/search/?api=1&amp;query=<?= rawurlencode(pget($c,'contact.map')) ?>" target="_blank" rel="noopener">عرض على الخريطة</a></dd></div>
      </dl>
    </div>
  </section>
</main>

<footer>
  <div class="wrap footer-row">
    <span>© <span id="year"></span> <?= e(pget($c,'footer.text')) ?></span>
    <a href="#home">العودة للأعلى</a>
  </div>
  <div class="wrap footer-legal" dir="ltr"><?= e(pget($c,'footer.legal')) ?></div>
  <div class="brand-bar" aria-hidden="true"></div>
</footer>

<dialog id="imageDialog" aria-labelledby="galleryTitle">
  <button id="closeDialog" type="button" aria-label="إغلاق">×</button>
  <div class="gallery-head"><strong id="galleryTitle"></strong><span id="galleryPos" dir="ltr"></span></div>
  <div class="gallery-stage">
    <button id="galleryPrev" class="g-arrow" type="button" aria-label="السابقة">→</button>
    <img id="largeImage" alt="">
    <button id="galleryNext" class="g-arrow" type="button" aria-label="التالية">←</button>
  </div>
  <div class="gallery-thumbs" id="galleryThumbs"></div>
</dialog>

<script>window.SITE = <?= json_encode(['projects' => site_data(), 'services' => array_map(fn($s) => [$s['name'], $s['en']], pget($c, 'services.items', [])), 'base' => 'uploads/projects/'], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
<script src="assets/js/scene.js?v=16"></script>
<script src="assets/js/main.js?v=1"></script>
</body>
</html>
