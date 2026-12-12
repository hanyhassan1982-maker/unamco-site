<?php
declare(strict_types=1);
require __DIR__ . '/../lib.php';
start_session();
header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

function flash(?string $m = null, string $t = 'ok') { if ($m !== null) { $_SESSION['flash'] = [$m, $t]; return null; } $f = $_SESSION['flash'] ?? null; unset($_SESSION['flash']); return $f; }
function go(string $q = ''): never { header('Location: index.php' . ($q ? '?' . $q : '')); exit; }
function post_only(): void { if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !csrf_ok()) { http_response_code(400); exit('طلب غير صالح. حدّث الصفحة وحاول مرة أخرى.'); } }
function logged(): bool { return !empty($_SESSION['u']); }
function field(string $name, string $label, string $val, string $type = 'text', string $extra = ''): string {
    $l = '<label class="f"><span>' . e($label) . '</span>';
    if ($type === 'area') return $l . '<textarea name="' . e($name) . '" rows="3" ' . $extra . '>' . e($val) . '</textarea></label>';
    return $l . '<input type="' . e($type) . '" name="' . e($name) . '" value="' . e($val) . '" ' . $extra . '></label>';
}
function layout(string $title, string $body, string $active = ''): void {
    $f = flash();
    $nav = ['dash' => 'الرئيسية', 'projects' => 'المشاريع', 'content' => 'النصوص', 'partners' => 'الشركاء', 'cats' => 'تصنيفات المشاريع', 'account' => 'الحساب', 'backups' => 'النسخ الاحتياطية'];
    echo '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' . e($title) . ' · لوحة التحكم</title><link rel="stylesheet" href="admin.css?v=1"></head><body>';
    if (logged()) {
        echo '<header class="top"><b>UNAMCO · لوحة التحكم</b><nav>';
        foreach ($nav as $k => $v) echo '<a href="index.php?a=' . $k . '"' . ($active === $k ? ' class="on"' : '') . '>' . e($v) . '</a>';
        echo '<a href="../" target="_blank" rel="noopener">عرض الموقع ↗</a><form method="post" action="index.php?a=logout" class="inl"><input type="hidden" name="_t" value="' . e(csrf()) . '"><button class="lnk">خروج</button></form></nav></header>';
    }
    echo '<main>' . ($f ? '<div class="flash ' . e($f[1]) . '">' . e($f[0]) . '</div>' : '') . $body . '</main><script src="admin.js?v=1"></script></body></html>';
    exit;
}
function hidden(): string { return '<input type="hidden" name="_t" value="' . e(csrf()) . '">'; }

$a = $_GET['a'] ?? 'dash';
$cfg = config();

/* ---------- أول تشغيل: إنشاء حساب المدير ---------- */
if (empty($cfg['hash'])) {
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_ok()) {
        $u = trim((string)($_POST['user'] ?? '')); $p = (string)($_POST['pass'] ?? '');
        if (strlen($u) < 3) flash('اسم المستخدم 3 أحرف على الأقل', 'err');
        elseif (strlen($p) < 8) flash('كلمة السر 8 أحرف على الأقل', 'err');
        elseif ($p !== (string)($_POST['pass2'] ?? '')) flash('كلمتا السر غير متطابقتين', 'err');
        else { save_data('config', ['user' => $u, 'hash' => password_hash($p, PASSWORD_DEFAULT)], false); session_regenerate_id(true); $_SESSION['u'] = $u; flash('تم إنشاء الحساب. مرحبًا بك!'); go(); }
        go();
    }
    layout('إنشاء الحساب', '<div class="card narrow"><h1>إنشاء حساب المدير</h1><p class="muted">هذه الخطوة تتم مرة واحدة فقط. اختر اسم مستخدم وكلمة سر قوية.</p><form method="post">' . hidden() . field('user', 'اسم المستخدم', '', 'text', 'required autocomplete="username"') . field('pass', 'كلمة السر (8 أحرف على الأقل)', '', 'password', 'required autocomplete="new-password"') . field('pass2', 'أعد كتابة كلمة السر', '', 'password', 'required autocomplete="new-password"') . '<button class="btn">إنشاء الحساب</button></form></div>');
}

/* ---------- تسجيل الدخول ---------- */
if ($a === 'login') {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!csrf_ok()) { flash('انتهت الجلسة، حاول مرة أخرى', 'err'); go('a=login'); }
        if (rl_blocked()) { flash('محاولات كثيرة خاطئة. انتظر 15 دقيقة ثم حاول مرة أخرى.', 'err'); go('a=login'); }
        $ok = hash_equals((string)$cfg['user'], trim((string)($_POST['user'] ?? ''))) & password_verify((string)($_POST['pass'] ?? ''), (string)$cfg['hash']);
        if ($ok) { rl_clear(); session_regenerate_id(true); $_SESSION['u'] = $cfg['user']; go(); }
        rl_fail(); flash('اسم المستخدم أو كلمة السر غير صحيحة', 'err'); go('a=login');
    }
    layout('تسجيل الدخول', '<div class="card narrow"><h1>تسجيل الدخول</h1><form method="post">' . hidden() . field('user', 'اسم المستخدم', '', 'text', 'required autocomplete="username" autofocus') . field('pass', 'كلمة السر', '', 'password', 'required autocomplete="current-password"') . '<button class="btn">دخول</button></form></div>');
}
if (!logged()) go('a=login');
if ($a === 'logout') { post_only(); session_destroy(); header('Location: index.php?a=login'); exit; }

$content = content();
$cats = $content['cats'];
$catLabel = function (string $k) use ($cats) { foreach ($cats as $c) if ($c['key'] === $k) return $c['label']; return '—'; };

/* ---------- المشاريع ---------- */
if ($a === 'project_save') {
    post_only();
    $list = projects(); $id = (int)($_POST['id'] ?? 0);
    $name = trim((string)($_POST['name'] ?? ''));
    if ($name === '') { flash('اكتب اسم المشروع', 'err'); go($id ? 'a=project&id=' . $id : 'a=project'); }
    $vals = ['name' => mb_substr($name, 0, 120), 'client' => mb_substr(trim((string)($_POST['client'] ?? '')), 0, 120), 'place' => mb_substr(trim((string)($_POST['place'] ?? '')), 0, 120), 'cat' => (string)($_POST['cat'] ?? '')];
    if (!in_array($vals['cat'], array_column($cats, 'key'), true)) $vals['cat'] = $cats[0]['key'] ?? '';
    $i = $id ? find_project($list, $id) : null;
    if ($i === null) { $id = 1 + (int)max(array_merge([0], array_column($list, 'id'))); $list[] = ['id' => $id, 'imgs' => [], 'rev' => time()] + $vals; $msg = 'تمت إضافة المشروع. أضف صوره الآن.'; }
    else { $list[$i] = $vals + $list[$i]; $msg = 'تم حفظ التعديلات'; }
    save_data('projects', $list); flash($msg); go('a=project&id=' . $id);
}
if ($a === 'project_delete') {
    post_only(); $list = projects(); $id = (int)($_POST['id'] ?? 0); $i = find_project($list, $id);
    if ($i !== null) { rrmdir(proj_dir($id)); array_splice($list, $i, 1); save_data('projects', $list); flash('تم حذف المشروع وصوره'); }
    go('a=projects');
}
if ($a === 'project_move') {
    post_only(); $list = projects(); $i = find_project($list, (int)($_POST['id'] ?? 0)); $d = ($_POST['d'] ?? '') === 'up' ? -1 : 1;
    if ($i !== null && isset($list[$i + $d])) { [$list[$i], $list[$i + $d]] = [$list[$i + $d], $list[$i]]; save_data('projects', $list); }
    go('a=projects');
}
if ($a === 'img') {
    post_only(); $list = projects(); $id = (int)($_POST['id'] ?? 0); $i = find_project($list, $id); $k = (string)($_POST['k'] ?? ''); $op = (string)($_POST['op'] ?? '');
    if ($i !== null && preg_match('/^[a-f0-9]{8}$/', $k) && in_array($k, $list[$i]['imgs'], true)) {
        $p =& $list[$i]; $pos = array_search($k, $p['imgs'], true);
        if ($op === 'del') proj_del_image($p, $k);
        elseif ($op === 'first') { array_splice($p['imgs'], (int)$pos, 1); array_unshift($p['imgs'], $k); }
        elseif ($op === 'left' && $pos > 0) { [$p['imgs'][$pos], $p['imgs'][$pos - 1]] = [$p['imgs'][$pos - 1], $p['imgs'][$pos]]; }
        elseif ($op === 'right' && $pos < count($p['imgs']) - 1) { [$p['imgs'][$pos], $p['imgs'][$pos + 1]] = [$p['imgs'][$pos + 1], $p['imgs'][$pos]]; }
        $p['rev'] = time(); unset($p); save_data('projects', $list);
    }
    go('a=project&id=' . $id);
}
if ($a === 'upload') { // رفع صورة واحدة (AJAX)
    header('Content-Type: application/json; charset=utf-8');
    $out = fn($ok, $m = '') => exit(json_encode(['ok' => $ok, 'msg' => $m], JSON_UNESCAPED_UNICODE));
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !csrf_ok()) $out(false, 'انتهت الجلسة، حدّث الصفحة');
    $list = projects(); $i = find_project($list, (int)($_POST['id'] ?? 0));
    if ($i === null) $out(false, 'المشروع غير موجود');
    $f = $_FILES['file'] ?? null;
    if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK) $out(false, ($f['error'] ?? 0) === UPLOAD_ERR_INI_SIZE ? 'الصورة أكبر من الحد المسموح في الاستضافة' : 'فشل رفع الملف');
    if ($f['size'] > 25 * 1024 * 1024) $out(false, 'الصورة كبيرة جدًا');
    if (count($list[$i]['imgs']) >= 60) $out(false, 'وصلت للحد الأقصى (60 صورة) لهذا المشروع');
    if (proj_add_image($list[$i], $f['tmp_name']) === null) $out(false, 'الملف ليس صورة مدعومة (JPG أو PNG أو WebP)');
    save_data('projects', $list, false); $out(true);
}
if ($a === 'projects') {
    $rows = '';
    foreach (projects() as $p) {
        $th = $p['imgs'] ? '<img src="../' . e(proj_url($p, $p['imgs'][0], 'c_')) . '" alt="">' : '<span class="noimg">بلا صور</span>';
        $mv = fn($d, $s) => '<form method="post" action="index.php?a=project_move" class="inl">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '"><input type="hidden" name="d" value="' . $d . '"><button class="ic" title="' . ($d === 'up' ? 'تقديم' : 'تأخير') . '">' . $s . '</button></form>';
        $rows .= '<tr><td class="th">' . $th . '</td><td><b>' . e($p['name']) . '</b><br><small class="muted">' . e($p['client']) . ' · ' . e($p['place']) . '</small></td><td>' . e($catLabel($p['cat'])) . '</td><td>' . count($p['imgs']) . '</td><td class="act">' . $mv('up', '↑') . $mv('down', '↓') . '<a class="btn sm" href="index.php?a=project&id=' . (int)$p['id'] . '">تعديل</a></td></tr>';
    }
    layout('المشاريع', '<div class="bar"><h1>المشاريع</h1><a class="btn" href="index.php?a=project">+ مشروع جديد</a></div><p class="muted">الترتيب هنا هو نفس ترتيب ظهور المشاريع في الموقع. أول صورة في كل مشروع هي صورة الغلاف.</p><div class="card tw"><table><thead><tr><th></th><th>المشروع</th><th>التصنيف</th><th>الصور</th><th></th></tr></thead><tbody>' . ($rows ?: '<tr><td colspan="5" class="muted">لا توجد مشاريع بعد.</td></tr>') . '</tbody></table></div>', 'projects');
}
if ($a === 'project') {
    $list = projects(); $id = (int)($_GET['id'] ?? 0); $i = $id ? find_project($list, $id) : null; $p = $i !== null ? $list[$i] : ['id' => 0, 'name' => '', 'client' => '', 'place' => '', 'cat' => $cats[0]['key'] ?? '', 'imgs' => []];
    $opts = ''; foreach ($cats as $c) $opts .= '<option value="' . e($c['key']) . '"' . ($c['key'] === $p['cat'] ? ' selected' : '') . '>' . e($c['label']) . '</option>';
    $body = '<div class="bar"><h1>' . ($p['id'] ? 'تعديل مشروع' : 'مشروع جديد') . '</h1><a class="btn ghost" href="index.php?a=projects">← كل المشاريع</a></div><form method="post" action="index.php?a=project_save" class="card">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '">'
        . field('name', 'اسم المشروع', $p['name'], 'text', 'required maxlength="120"') . '<div class="g2">' . field('client', 'العميل / المالك', $p['client'], 'text', 'maxlength="120"') . field('place', 'الموقع', $p['place'], 'text', 'maxlength="120"') . '</div>'
        . '<label class="f"><span>التصنيف</span><select name="cat">' . $opts . '</select></label><button class="btn">' . ($p['id'] ? 'حفظ' : 'حفظ ثم إضافة الصور') . '</button></form>';
    if ($p['id']) {
        $g = '';
        foreach ($p['imgs'] as $n => $k) {
            $b = fn($op, $s, $t) => '<form method="post" action="index.php?a=img" class="inl">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '"><input type="hidden" name="k" value="' . e($k) . '"><input type="hidden" name="op" value="' . $op . '"><button class="ic" title="' . $t . '"' . ($op === 'del' ? ' data-confirm="حذف هذه الصورة؟"' : '') . '>' . $s . '</button></form>';
            $g .= '<figure class="im' . ($n === 0 ? ' cover' : '') . '"><img src="../' . e(proj_url($p, $k, 't_')) . '" alt="">' . ($n === 0 ? '<em>الغلاف</em>' : '') . '<div>' . $b('right', '→', 'تقديم') . $b('left', '←', 'تأخير') . ($n ? $b('first', '★', 'اجعلها الغلاف') : '') . $b('del', '🗑', 'حذف') . '</div></figure>';
        }
        $body .= '<div class="card"><h2>صور المشروع (' . count($p['imgs']) . ')</h2><p class="muted">اختر صورًا من جهازك (يمكن اختيار أكثر من صورة). تُصغَّر تلقائيًا قبل الرفع. أول صورة هي الغلاف، ويمكنك تغيير الترتيب بالأسهم.</p>'
            . '<label class="drop" id="drop"><input type="file" id="up" accept="image/*" multiple hidden data-id="' . (int)$p['id'] . '" data-t="' . e(csrf()) . '"><b>+ اختر الصور</b><span id="upmsg"></span></label><div class="grid">' . $g . '</div></div>'
            . '<form method="post" action="index.php?a=project_delete" class="card danger">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '"><button class="btn red" data-confirm="حذف المشروع وكل صوره نهائيًا؟">حذف هذا المشروع</button></form>';
    }
    layout($p['id'] ? 'تعديل مشروع' : 'مشروع جديد', $body, 'projects');
}

/* ---------- النصوص ---------- */
if ($a === 'content' || $a === 'content_save') {
    $schema = content_schema(); $sec = (string)($_REQUEST['s'] ?? 'hero'); if (!isset($schema[$sec])) $sec = 'hero';
    if ($a === 'content_save') {
        post_only(); $c = $content; $bad = false; $plist = projects();
        foreach ($schema[$sec][1] as $path => [$type]) {
            $v = $_POST['f'][$path] ?? '';
            if (!is_string($v)) continue;
            $v = trim(str_replace("\r", '', $v));
            if ($type === 'bool') $v = $v === '1' ? '1' : '0';
            elseif ($type === 'project') $v = (string)(int)$v;
            elseif ($type === 'email' && $v !== '' && !filter_var($v, FILTER_VALIDATE_EMAIL)) { flash('البريد الإلكتروني غير صحيح', 'err'); $bad = true; continue; }
            else $v = mb_substr($v, 0, $type === 'area' ? 1500 : 300);
            pset($c, $path, $v);
        }
        if (!$bad) { save_data('content', $c); flash('تم الحفظ. التغيير ظاهر على الموقع الآن.'); }
        go('a=content&s=' . $sec);
    }
    $tabs = ''; foreach ($schema as $k => [$lab]) $tabs .= '<a href="index.php?a=content&s=' . $k . '"' . ($k === $sec ? ' class="on"' : '') . '>' . e($lab) . '</a>';
    $form = '<form method="post" action="index.php?a=content_save" class="card">' . hidden() . '<input type="hidden" name="s" value="' . e($sec) . '">';
    foreach ($schema[$sec][1] as $path => [$type, $label]) {
        $val = (string)pget($content, $path, '');
        if ($type === 'area') $form .= field("f[$path]", $label, $val, 'area', 'maxlength="1500"');
        elseif ($type === 'bool') $form .= '<label class="f"><span>' . e($label) . '</span><select name="f[' . e($path) . ']"><option value="0"' . ($val !== '1' ? ' selected' : '') . '>لا</option><option value="1"' . ($val === '1' ? ' selected' : '') . '>نعم</option></select></label>';
        elseif ($type === 'project') { $o = '<option value="0">— الأول تلقائيًا —</option>'; foreach (projects() as $p) if ($p['imgs']) $o .= '<option value="' . (int)$p['id'] . '"' . ((int)$val === (int)$p['id'] ? ' selected' : '') . '>' . e($p['name']) . '</option>'; $form .= '<label class="f"><span>' . e($label) . '</span><select name="f[' . e($path) . ']">' . $o . '</select></label>'; }
        else $form .= field("f[$path]", $label, $val, $type === 'email' ? 'email' : 'text', 'maxlength="300"');
    }
    layout('النصوص', '<div class="bar"><h1>النصوص</h1></div><div class="tabs">' . $tabs . '</div>' . $form . '<button class="btn">حفظ</button></form>', 'content');
}

/* ---------- تصنيفات المشاريع ---------- */
if ($a === 'cats_save') {
    post_only(); $new = []; $used = array_column(projects(), 'cat'); $keys = (array)($_POST['key'] ?? []); $labs = (array)($_POST['label'] ?? []); $del = (array)($_POST['del'] ?? []);
    foreach ($keys as $n => $k) {
        $lab = trim((string)($labs[$n] ?? '')); $k = (string)$k;
        if ($k !== '' && !preg_match('/^[a-z0-9]{1,20}$/', $k)) continue;
        if ($lab === '') continue;
        if ($k !== '' && in_array($k, $del, true) && !in_array($k, $used, true)) continue;
        $new[] = ['key' => $k !== '' ? $k : 'c' . substr(bin2hex(random_bytes(4)), 0, 6), 'label' => mb_substr($lab, 0, 60)];
    }
    if (!$new) { flash('لا بد من وجود تصنيف واحد على الأقل', 'err'); go('a=cats'); }
    $c = $content; $c['cats'] = $new; save_data('content', $c); flash('تم حفظ التصنيفات'); go('a=cats');
}
if ($a === 'cats') {
    $used = array_count_values(array_column(projects(), 'cat')); $rows = '';
    foreach ($cats as $c) { $n = $used[$c['key']] ?? 0; $rows .= '<div class="row"><input type="hidden" name="key[]" value="' . e($c['key']) . '"><input name="label[]" value="' . e($c['label']) . '" maxlength="60" required><span class="muted">' . $n . ' مشروع</span>' . ($n ? '<span class="muted">مستخدم</span>' : '<label class="chk"><input type="checkbox" name="del[]" value="' . e($c['key']) . '"> حذف</label>') . '</div>'; }
    layout('تصنيفات المشاريع', '<div class="bar"><h1>تصنيفات المشاريع</h1></div><form method="post" action="index.php?a=cats_save" class="card">' . hidden() . '<p class="muted">هذه أزرار التصفية فوق المشاريع في الموقع. لا يمكن حذف تصنيف عليه مشاريع.</p>' . $rows . '<div class="row"><input type="hidden" name="key[]" value=""><input name="label[]" placeholder="تصنيف جديد (اتركه فارغًا إن لم تحتجه)" maxlength="60"></div><button class="btn">حفظ</button></form>', 'cats');
}

/* ---------- الشركاء ---------- */
if ($a === 'partner_save') {
    post_only(); $list = partners(); $id = (int)($_POST['id'] ?? 0); $name = mb_substr(trim((string)($_POST['name'] ?? '')), 0, 100);
    $f = $_FILES['logo'] ?? null; $has = $f && ($f['error'] ?? 4) === UPLOAD_ERR_OK;
    if ($name === '') { flash('اكتب اسم الشريك', 'err'); go('a=partners'); }
    $i = null; foreach ($list as $n => $p) if ((int)$p['id'] === $id) $i = $n;
    if ($i === null) { if (!$has) { flash('اختر صورة الشعار', 'err'); go('a=partners'); } $id = 1 + (int)max(array_merge([0], array_column($list, 'id'))); $list[] = ['id' => $id, 'name' => $name, 'logo' => '']; $i = count($list) - 1; }
    if ($has) {
        if ($f['size'] > 10 * 1024 * 1024) { flash('الشعار كبير جدًا', 'err'); go('a=partners'); }
        $file = save_logo($f['tmp_name'], $id); if (!$file) { flash('الملف ليس صورة مدعومة (JPG أو PNG أو WebP)', 'err'); go('a=partners'); }
        if ($list[$i]['logo'] && !preg_match('#^https?://#', $list[$i]['logo'])) @unlink(ROOT . '/uploads/partners/' . basename($list[$i]['logo']));
        $list[$i]['logo'] = $file;
    }
    $list[$i]['name'] = $name; save_data('partners', $list); flash('تم الحفظ'); go('a=partners');
}
if ($a === 'partner_delete' || $a === 'partner_move') {
    post_only(); $list = partners(); $id = (int)($_POST['id'] ?? 0); $i = null; foreach ($list as $n => $p) if ((int)$p['id'] === $id) $i = $n;
    if ($i !== null) {
        if ($a === 'partner_delete') { if ($list[$i]['logo'] && !preg_match('#^https?://#', $list[$i]['logo'])) @unlink(ROOT . '/uploads/partners/' . basename($list[$i]['logo'])); array_splice($list, $i, 1); flash('تم حذف الشريك'); }
        else { $d = ($_POST['d'] ?? '') === 'up' ? -1 : 1; if (isset($list[$i + $d])) [$list[$i], $list[$i + $d]] = [$list[$i + $d], $list[$i]]; }
        save_data('partners', $list);
    }
    go('a=partners');
}
if ($a === 'partners') {
    $rows = '';
    foreach (partners() as $p) {
        $src = preg_match('#^https?://#', (string)$p['logo']) ? $p['logo'] : '../uploads/partners/' . $p['logo'];
        $btn = fn($act, $d, $s) => '<form method="post" action="index.php?a=' . $act . '" class="inl">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '"><input type="hidden" name="d" value="' . $d . '"><button class="ic"' . ($act === 'partner_delete' ? ' data-confirm="حذف هذا الشريك؟"' : '') . '>' . $s . '</button></form>';
        $rows .= '<div class="row p"><img src="' . e($src) . '" alt="" referrerpolicy="no-referrer"><form method="post" action="index.php?a=partner_save" enctype="multipart/form-data" class="pf">' . hidden() . '<input type="hidden" name="id" value="' . (int)$p['id'] . '"><input name="name" value="' . e($p['name']) . '" maxlength="100" required><label class="btn sm ghost">تغيير الشعار<input type="file" name="logo" accept="image/*" hidden onchange="this.form.submit()"></label><button class="btn sm">حفظ الاسم</button></form><div class="act">' . $btn('partner_move', 'up', '↑') . $btn('partner_move', 'down', '↓') . $btn('partner_delete', '', '🗑') . '</div></div>';
    }
    layout('الشركاء', '<div class="bar"><h1>شركاء النجاح</h1></div><div class="card">' . ($rows ?: '<p class="muted">لا يوجد شركاء بعد.</p>') . '</div><form method="post" action="index.php?a=partner_save" enctype="multipart/form-data" class="card">' . hidden() . '<h2>إضافة شريك</h2><input type="hidden" name="id" value="0">' . field('name', 'اسم الشركة', '', 'text', 'required maxlength="100"') . '<label class="f"><span>الشعار (يفضّل PNG بخلفية شفافة)</span><input type="file" name="logo" accept="image/*" required></label><button class="btn">إضافة</button></form>', 'partners');
}

/* ---------- الحساب ---------- */
if ($a === 'account_save') {
    post_only(); $u = trim((string)($_POST['user'] ?? '')); $old = (string)($_POST['old'] ?? ''); $p = (string)($_POST['pass'] ?? '');
    if (!password_verify($old, (string)$cfg['hash'])) { flash('كلمة السر الحالية غير صحيحة', 'err'); go('a=account'); }
    if (strlen($u) < 3) { flash('اسم المستخدم 3 أحرف على الأقل', 'err'); go('a=account'); }
    $n = ['user' => $u, 'hash' => $cfg['hash']];
    if ($p !== '') { if (strlen($p) < 8) { flash('كلمة السر الجديدة 8 أحرف على الأقل', 'err'); go('a=account'); } if ($p !== (string)($_POST['pass2'] ?? '')) { flash('كلمتا السر غير متطابقتين', 'err'); go('a=account'); } $n['hash'] = password_hash($p, PASSWORD_DEFAULT); }
    save_data('config', $n, false); $_SESSION['u'] = $u; flash('تم تحديث بيانات الدخول'); go('a=account');
}
if ($a === 'account') layout('الحساب', '<div class="bar"><h1>الحساب</h1></div><form method="post" action="index.php?a=account_save" class="card narrow">' . hidden() . field('user', 'اسم المستخدم', (string)$cfg['user'], 'text', 'required') . field('old', 'كلمة السر الحالية', '', 'password', 'required autocomplete="current-password"') . field('pass', 'كلمة سر جديدة (اتركها فارغة لو لا تريد التغيير)', '', 'password', 'autocomplete="new-password"') . field('pass2', 'أعد كتابة كلمة السر الجديدة', '', 'password', 'autocomplete="new-password"') . '<button class="btn">حفظ</button></form>', 'account');

/* ---------- النسخ الاحتياطية ---------- */
if ($a === 'restore') {
    post_only(); $f = basename((string)($_POST['f'] ?? '')); $m = [];
    if (preg_match('/^(content|projects|partners)-\d{8}-\d{6}\.php$/', $f, $m) && is_file(ROOT . '/data/backups/' . $f)) {
        $d = include ROOT . '/data/backups/' . $f;
        if (is_array($d)) { save_data($m[1], $d); flash('تم الاسترجاع'); }
    }
    go('a=backups');
}
if ($a === 'backups') {
    $names = ['content' => 'النصوص', 'projects' => 'المشاريع (البيانات فقط وليس الصور)', 'partners' => 'الشركاء']; $html = '';
    foreach ($names as $k => $lab) {
        $fs = glob(ROOT . '/data/backups/' . $k . '-*.php') ?: []; rsort($fs); $html .= '<div class="card"><h2>' . e($lab) . '</h2>';
        foreach (array_slice($fs, 0, 10) as $f) { $b = basename($f); preg_match('/-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})\.php$/', $b, $m); $html .= '<div class="row"><span>' . e("$m[1]-$m[2]-$m[3] $m[4]:$m[5]") . '</span><form method="post" action="index.php?a=restore" class="inl">' . hidden() . '<input type="hidden" name="f" value="' . e($b) . '"><button class="btn sm ghost" data-confirm="استرجاع هذه النسخة؟ سيتم حفظ الحالية قبل الاستبدال.">استرجاع</button></form></div>'; }
        $html .= (!$fs ? '<p class="muted">لا توجد نسخ بعد. تُحفظ نسخة تلقائيًا قبل كل تعديل.</p>' : '') . '</div>';
    }
    layout('النسخ الاحتياطية', '<div class="bar"><h1>النسخ الاحتياطية</h1></div><p class="muted">تُحفظ نسخة تلقائيًا قبل كل تعديل (آخر 40 نسخة لكل قسم). استرجاع المشاريع يعيد بيانات النصوص والترتيب فقط، أما الصور المحذوفة فلا تعود.</p>' . $html, 'backups');
}

/* ---------- الرئيسية ---------- */
$np = count(projects()); $ni = array_sum(array_map(fn($p) => count($p['imgs']), projects()));
layout('الرئيسية', '<div class="bar"><h1>أهلاً بك 👋</h1></div><div class="cards"><a class="tile" href="index.php?a=project"><b>+</b>إضافة مشروع جديد</a><a class="tile" href="index.php?a=projects"><b>' . $np . '</b>مشروع (' . $ni . ' صورة)</a><a class="tile" href="index.php?a=content"><b>✎</b>تعديل النصوص</a><a class="tile" href="index.php?a=partners"><b>' . count(partners()) . '</b>شركاء النجاح</a></div><div class="card"><h2>نصائح سريعة</h2><ul class="muted"><li>أضف مشروعًا جديدًا ثم ارفع صوره، وأول صورة هي الغلاف.</li><li>الصور تُصغَّر تلقائيًا، فلا داعي لتصغيرها بنفسك.</li><li>أي تعديل يظهر على الموقع فورًا، وتُحفظ نسخة احتياطية قبل كل تعديل.</li></ul></div>', 'dash');
