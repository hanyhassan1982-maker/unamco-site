<?php
declare(strict_types=1);
/* مكتبة مشتركة بين الموقع ولوحة التحكم: تخزين المحتوى، الصور، الأمان */
const ROOT = __DIR__;
@ini_set('memory_limit', '256M');

function e($v): string { return htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/* ---------- تخزين: ملفات PHP تُرجع مصفوفة (لا يمكن قراءتها كنص من المتصفح) مع نسخة احتياطية قبل كل حفظ ---------- */
function dpath(string $n): string { return ROOT . '/data/' . $n . '.php'; }
function load_data(string $n, array $default = []): array {
    $f = dpath($n);
    if (!is_file($f)) return $default;
    $v = include $f;
    return is_array($v) ? $v : $default;
}
function save_data(string $n, array $v, bool $backup = true): void {
    $dir = ROOT . '/data/backups';
    if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $f = dpath($n);
    if ($backup && is_file($f)) {
        copy($f, $dir . '/' . $n . '-' . date('Ymd-His') . '.php');
        $all = glob($dir . '/' . $n . '-*.php') ?: [];
        sort($all);
        foreach (array_slice($all, 0, max(0, count($all) - 40)) as $old) @unlink($old);
    }
    $tmp = $f . '.' . bin2hex(random_bytes(3)) . '.tmp';
    file_put_contents($tmp, '<?php return ' . var_export($v, true) . ';', LOCK_EX);
    rename($tmp, $f);
    if (function_exists('opcache_invalidate')) @opcache_invalidate($f, true);
}

/* ---------- المحتوى النصي ---------- */
function default_content(): array {
    return [
        'site' => ['title' => 'UNAMCO | مؤسسة أماكن المتحدة للمقاولات العامة', 'description' => 'UNAMCO - مؤسسة أماكن المتحدة للمقاولات العامة | الإنشاءات والأعمال الكهروميكانيكية والسلامة', 'indexable' => '0'],
        'hero' => ['title' => "نبني بثقة.\nوننجز بإتقان.", 'text' => 'حلول متكاملة للإنشاءات والأعمال الكهروميكانيكية وأنظمة السلامة، من أول فكرة المشروع حتى التسليم.', 'btn1' => 'استكشف مشاريعنا', 'btn2' => 'تعرّف على خدماتنا', 'project' => '7'],
        'stats' => [
            ['value' => '10', 'label' => 'عام من الخبرة'], ['value' => '200', 'label' => 'المشاريع المنجزة'],
            ['value' => '15', 'label' => 'الموظفين والخبراء'], ['value' => '14', 'label' => 'المشاريع الحالية'],
        ],
        'about' => ['title' => 'خبرة تُبنى عليها الإنجازات.', 'lead' => 'مؤسسة أماكن المتحدة للمقاولات العامة تعمل بروح مهنية عالية، متخصصة في تنفيذ المشاريع العمرانية بمختلف أنواعها.', 'text' => 'نقدم خدمات مقاولات شاملة من التصميم إلى التنفيذ والتسليم، مع فريق متخصص يمتلك خبرة واسعة في تنفيذ المشاريع بدقة وجودة عالية.', 'btn' => 'تواصل مع فريقنا', 'project' => '3'],
        'services' => ['title' => "كل ما يحتاجه مشروعك،\nفي مكان واحد.", 'text' => 'حلول إنشائية متخصصة تغطي مختلف مراحل المشاريع، من الأعمال الأساسية حتى التسليم.', 'items' => [
            ['name' => 'أعمال البنية التحتية وتسوية المواقع', 'en' => 'Infrastructure'], ['name' => 'إدارة وتنظيم مواقع المشاريع', 'en' => 'Project management'],
            ['name' => 'أعمال الهيكل الإنشائي والخرسانة', 'en' => 'Structure'], ['name' => 'إنشاء المباني السكنية والتجارية', 'en' => 'Construction'],
            ['name' => 'الصيانة والترميم والتأهيل', 'en' => 'Restoration'], ['name' => 'أعمال الإلكتروميكانيكال', 'en' => 'Electro-mechanical'],
            ['name' => 'أعمال أنظمة السلامة', 'en' => 'Safety'],
        ]],
        'projects' => ['title' => "مشاريع تتحدث\nعن جودة عملنا.", 'notice' => 'اضغط على أي مشروع لعرض صور التنفيذ.'],
        'cats' => [['key' => 'towers', 'label' => 'أبراج وفنادق'], ['key' => 'public', 'label' => 'مبانٍ عامة ومؤسسية'], ['key' => 'industrial', 'label' => 'مصانع ومطابخ']],
        'values' => ['title' => 'معاييرنا تصنع الفرق.', 'text' => 'نضع الجودة والثقة والخبرة في قلب كل مشروع نقوم بتنفيذه.', 'items' => [
            ['title' => 'حلول متكاملة', 'text' => 'نقدم خدمات مقاولات شاملة من التصميم إلى التنفيذ والتسليم.'],
            ['title' => 'خبرة موثوقة', 'text' => 'فريق متخصص يمتلك خبرة واسعة في تنفيذ المشاريع بدقة وجودة عالية.'],
            ['title' => 'دعم فني متخصص', 'text' => 'فريق خبرائنا جاهز لتقديم الحلول والنصائح الفنية لجميع احتياجاتك الإنشائية.'],
        ]],
        'partners' => ['title' => 'شركاء في النجاح.', 'text' => 'نعتز بشراكاتنا ونسعى دائمًا لبناء علاقات عمل مستدامة.'],
        'contact' => ['title' => "عندك مشروع؟\nخلّينا نبنيه سوا.", 'text' => 'يسعدنا التواصل معك ومناقشة احتياجات مشروعك.', 'btn' => 'راسلنا الآن', 'email' => 'unamco@gmail.com', 'phone1' => '+966 11 445 0211', 'phone2' => '+966 53 217 5302', 'city' => 'الرياض', 'postal' => '13211 - 7673', 'country' => 'المملكة العربية السعودية', 'map' => 'مكتب أماكن للاستشارات الهندسية'],
        'footer' => ['text' => 'UNAMCO | مؤسسة أماكن المتحدة للمقاولات العامة. جميع الحقوق محفوظة.', 'legal' => 'United Amakin Contracting Est. | C.R. 1010174589 | C.M 119877'],
    ];
}
function merge_content(array $base, array $over): array {
    foreach ($over as $k => $v) {
        if (is_array($v) && isset($base[$k]) && is_array($base[$k]) && array_keys($v) !== range(0, count($v) - 1) ) $base[$k] = merge_content($base[$k], $v);
        else $base[$k] = $v;
    }
    return $base;
}
function content(): array { return merge_content(default_content(), load_data('content')); }
function pget(array $a, string $path, $d = '') { foreach (explode('.', $path) as $k) { if (!is_array($a) || !array_key_exists($k, $a)) return $d; $a = $a[$k]; } return $a; }
function pset(array &$a, string $path, $v): void { $ref =& $a; foreach (explode('.', $path) as $k) { if (!isset($ref[$k]) || !is_array($ref[$k])) $ref[$k] = $ref[$k] ?? []; $ref =& $ref[$k]; } $ref = $v; }

/* ---------- بنية نماذج النصوص في اللوحة: [المسار => [النوع, الوصف]] ---------- */
function content_schema(): array {
    $stats = []; for ($i = 0; $i < 4; $i++) { $n = $i + 1; $stats["stats.$i.value"] = ['text', "الإحصائية $n: الرقم"]; $stats["stats.$i.label"] = ['text', "الإحصائية $n: الوصف"]; }
    $svc = []; for ($i = 0; $i < 7; $i++) { $n = $i + 1; $svc["services.items.$i.name"] = ['text', "الخدمة $n: الاسم"]; $svc["services.items.$i.en"] = ['text', "الخدمة $n: الاسم بالإنجليزي"]; }
    $val = []; for ($i = 0; $i < 3; $i++) { $n = $i + 1; $val["values.items.$i.title"] = ['text', "المعيار $n: العنوان"]; $val["values.items.$i.text"] = ['area', "المعيار $n: النص"]; }
    return [
        'hero' => ['الصفحة الرئيسية', [
            'hero.title' => ['area', 'العنوان الرئيسي (كل سطر في سطر منفصل)'], 'hero.text' => ['area', 'النص تحت العنوان'],
            'hero.btn1' => ['text', 'زر 1'], 'hero.btn2' => ['text', 'زر 2'], 'hero.project' => ['project', 'صورة الواجهة (تؤخذ من أول صورة في المشروع)'],
        ] + $stats],
        'about' => ['من نحن', ['about.title' => ['text', 'العنوان'], 'about.lead' => ['area', 'الفقرة الأولى'], 'about.text' => ['area', 'الفقرة الثانية'], 'about.btn' => ['text', 'نص الزر'], 'about.project' => ['project', 'الصورة داخل المبنى (من مشروع)']]],
        'services' => ['الخدمات', ['services.title' => ['area', 'العنوان'], 'services.text' => ['area', 'النص تحت العنوان']] + $svc],
        'projects' => ['قسم المشاريع', ['projects.title' => ['area', 'العنوان'], 'projects.notice' => ['text', 'التنبيه تحت المشاريع']]],
        'values' => ['المعايير', ['values.title' => ['text', 'العنوان'], 'values.text' => ['area', 'النص']] + $val],
        'partners' => ['عناوين الشركاء', ['partners.title' => ['text', 'العنوان'], 'partners.text' => ['area', 'النص']]],
        'contact' => ['التواصل', [
            'contact.title' => ['area', 'العنوان'], 'contact.text' => ['area', 'النص'], 'contact.btn' => ['text', 'نص الزر'],
            'contact.email' => ['email', 'البريد الإلكتروني'], 'contact.phone1' => ['text', 'الهاتف 1'], 'contact.phone2' => ['text', 'الهاتف 2 (اختياري)'],
            'contact.city' => ['text', 'المدينة'], 'contact.postal' => ['text', 'الرمز البريدي / الرقم الإضافي'], 'contact.country' => ['text', 'الدولة'], 'contact.map' => ['text', 'نص البحث في خرائط جوجل (اسم المكتب أو العنوان)'],
        ]],
        'footer' => ['التذييل', ['footer.text' => ['text', 'سطر حقوق النشر'], 'footer.legal' => ['text', 'السجل التجاري وأرقام التراخيص']]],
        'site' => ['إعدادات الموقع', ['site.title' => ['text', 'عنوان الموقع (في تبويب المتصفح)'], 'site.description' => ['area', 'وصف الموقع لمحركات البحث'], 'site.indexable' => ['bool', 'السماح لجوجل بفهرسة الموقع (فعّله عند الإطلاق الرسمي)']]],
    ];
}

/* ---------- المشاريع والشركاء ---------- */
function projects(): array { return load_data('projects'); }
function partners(): array { return load_data('partners'); }
function find_project(array $list, int $id): ?int { foreach ($list as $i => $p) if ((int)$p['id'] === $id) return $i; return null; }
function proj_dir(int $id): string { return ROOT . '/uploads/projects/' . $id; }
function proj_url(array $p, string $k, string $prefix = ''): string { return 'uploads/projects/' . (int)$p['id'] . '/' . $prefix . $k . '.jpg?v=' . (int)($p['rev'] ?? 0); }
function site_data(): array { // ما يحتاجه سكربت الموقع
    $out = [];
    foreach (projects() as $p) {
        if (empty($p['imgs'])) continue;
        $out[] = ['id' => (int)$p['id'], 'cat' => $p['cat'], 'name' => $p['name'], 'client' => $p['client'], 'place' => $p['place'], 'imgs' => array_values($p['imgs']), 'rev' => (int)($p['rev'] ?? 0)];
    }
    return $out;
}

/* ---------- الصور (GD): إعادة ترميز كاملة فلا يمر أي كود مخفي داخل الملف ---------- */
function img_load(string $path) {
    $info = @getimagesize($path);
    if (!$info) return null;
    $im = match ($info['mime']) {
        'image/jpeg' => @imagecreatefromjpeg($path), 'image/png' => @imagecreatefrompng($path),
        'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($path) : false, default => false,
    };
    if (!$im) return null;
    if ($info['mime'] === 'image/jpeg' && function_exists('exif_read_data')) {
        $ex = @exif_read_data($path); $o = (int)($ex['Orientation'] ?? 1);
        $r = match ($o) { 3 => imagerotate($im, 180, 0), 6 => imagerotate($im, -90, 0), 8 => imagerotate($im, 90, 0), default => $im };
        if ($r) $im = $r;
    }
    return $im;
}
function img_fit($im, int $max) {
    $w = imagesx($im); $h = imagesy($im); $s = min(1, $max / max($w, $h));
    if ($s >= 1) return $im;
    $n = imagecreatetruecolor((int)round($w * $s), (int)round($h * $s)); imagealphablending($n, false); imagesavealpha($n, true);
    imagecopyresampled($n, $im, 0, 0, 0, 0, imagesx($n), imagesy($n), $w, $h);
    return $n;
}
function img_crop($im, int $tw, int $th) { // قص من المنتصف بنسبة الهدف ثم تصغير
    $w = imagesx($im); $h = imagesy($im); $r = $tw / $th;
    if ($w / $h > $r) { $cw = (int)round($h * $r); $ch = $h; $x = (int)(($w - $cw) / 2); $y = 0; }
    else { $cw = $w; $ch = (int)round($w / $r); $x = 0; $y = (int)(($h - $ch) * .3); }
    $n = imagecreatetruecolor($tw, $th);
    imagecopyresampled($n, $im, 0, 0, $x, $y, $tw, $th, $cw, $ch);
    return $n;
}
function img_flat($im) { // يضع خلفية بيضاء قبل الحفظ كـ JPG
    $n = imagecreatetruecolor(imagesx($im), imagesy($im)); imagefill($n, 0, 0, imagecolorallocate($n, 255, 255, 255));
    imagecopy($n, $im, 0, 0, 0, 0, imagesx($im), imagesy($im));
    return $n;
}
function proj_add_image(array &$p, string $tmp): ?string {
    $im = img_load($tmp); if (!$im) return null;
    $im = img_flat($im);
    $dir = proj_dir((int)$p['id']); if (!is_dir($dir)) mkdir($dir, 0755, true);
    $k = bin2hex(random_bytes(4));
    imagejpeg(img_fit($im, 1800), "$dir/$k.jpg", 84);
    imagejpeg(img_crop($im, 960, 720), "$dir/c_$k.jpg", 82);
    imagejpeg(img_crop($im, 240, 240), "$dir/t_$k.jpg", 80);
    $p['imgs'][] = $k; $p['rev'] = time();
    return $k;
}
function proj_del_image(array &$p, string $k): void {
    $dir = proj_dir((int)$p['id']);
    foreach (['', 'c_', 't_'] as $pre) @unlink("$dir/$pre$k.jpg");
    $p['imgs'] = array_values(array_diff($p['imgs'] ?? [], [$k])); $p['rev'] = time();
}
function rrmdir(string $d): void { if (!is_dir($d)) return; foreach (scandir($d) as $f) { if ($f === '.' || $f === '..') continue; is_dir("$d/$f") ? rrmdir("$d/$f") : @unlink("$d/$f"); } @rmdir($d); }
function save_logo(string $tmp, int $id): ?string { // شعارات الشركاء: نحتفظ بالشفافية (PNG)
    $im = img_load($tmp); if (!$im) return null;
    $w = imagesx($im); $h = imagesy($im); $s = min(1, 360 / $h);
    $n = imagecreatetruecolor((int)round($w * $s), (int)round($h * $s)); imagealphablending($n, false); imagesavealpha($n, true);
    imagefill($n, 0, 0, imagecolorallocatealpha($n, 255, 255, 255, 127));
    imagecopyresampled($n, $im, 0, 0, 0, 0, imagesx($n), imagesy($n), $w, $h);
    $name = 'l' . $id . '-' . bin2hex(random_bytes(3)) . '.png';
    imagepng($n, ROOT . '/uploads/partners/' . $name, 6);
    return $name;
}

/* ---------- الدخول والأمان ---------- */
function config(): array { return load_data('config'); }
function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    session_name('unamco_admin');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}
function csrf(): string { start_session(); if (empty($_SESSION['t'])) $_SESSION['t'] = bin2hex(random_bytes(16)); return $_SESSION['t']; }
function csrf_ok(): bool { start_session(); $t = $_POST['_t'] ?? ($_SERVER['HTTP_X_CSRF'] ?? ''); return is_string($t) && !empty($_SESSION['t']) && hash_equals($_SESSION['t'], $t); }
function rl_key(): string { return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|unamco'); }
function rl_blocked(): bool { $d = load_data('rl'); $r = $d[rl_key()] ?? null; return $r && $r['n'] >= 6 && time() - $r['t'] < 900; }
function rl_fail(): void { $d = load_data('rl'); $k = rl_key(); $r = $d[$k] ?? ['n' => 0, 't' => time()]; if (time() - $r['t'] > 900) $r = ['n' => 0, 't' => time()]; $r['n']++; $r['t'] = time(); $d[$k] = $r; save_data('rl', $d, false); }
function rl_clear(): void { $d = load_data('rl'); unset($d[rl_key()]); save_data('rl', $d, false); }
