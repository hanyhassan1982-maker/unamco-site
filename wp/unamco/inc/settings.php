<?php
if (!defined('ABSPATH')) exit;
add_action('admin_menu', function () {
    add_menu_page('نصوص الموقع', 'نصوص الموقع', 'manage_options', 'unamco-content', 'unamco_settings_page', 'dashicons-edit', 4);
});
add_action('admin_enqueue_scripts', function ($h) { if ($h === 'toplevel_page_unamco-content') wp_enqueue_style('u-admin', get_theme_file_uri('assets/admin.css'), [], UNAMCO_VER); });
function unamco_settings_page() {
    if (!current_user_can('manage_options')) return;
    $schema = content_schema(); $sec = isset($_GET['s']) && isset($schema[$_GET['s']]) ? sanitize_key($_GET['s']) : 'hero';
    $c = content(); $msg = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && check_admin_referer('unamco_save_' . $sec)) {
        $saved = get_option('unamco_content', []); if (!is_array($saved)) $saved = [];
        foreach ($schema[$sec][1] as $path => [$type]) {
            $v = isset($_POST['f'][$path]) && is_string($_POST['f'][$path]) ? trim(str_replace("\r", '', wp_unslash($_POST['f'][$path]))) : '';
            if ($type === 'bool') $v = $v === '1' ? '1' : '0';
            elseif ($type === 'project') $v = (string)(int)$v;
            elseif ($type === 'email') $v = is_email($v) ? $v : '';
            else $v = mb_substr(sanitize_textarea_field($v), 0, $type === 'area' ? 1500 : 300);
            pset($saved, $path, $v);
        }
        update_option('unamco_content', $saved, false); $msg = 'تم الحفظ. التغيير ظاهر على الموقع الآن.';
        $GLOBALS['unamco_reload'] = true; $c = merge_content(default_content(), $saved);
    }
    echo '<div class="wrap" dir="rtl"><h1>نصوص الموقع</h1>' . ($msg ? '<div class="notice notice-success"><p>' . esc_html($msg) . '</p></div>' : '') . '<p class="u-tabs">';
    foreach ($schema as $k => [$lab]) echo '<a class="button' . ($k === $sec ? ' button-primary' : '') . '" href="' . esc_url(admin_url('admin.php?page=unamco-content&s=' . $k)) . '">' . esc_html($lab) . '</a>';
    echo '</p><form method="post" class="u-f">'; wp_nonce_field('unamco_save_' . $sec);
    $projs = projects();
    foreach ($schema[$sec][1] as $path => [$type, $label]) {
        $val = (string)pget($c, $path, ''); $n = 'f[' . esc_attr($path) . ']';
        echo '<label><span>' . esc_html($label) . '</span>';
        if ($type === 'area') echo '<textarea name="' . $n . '" rows="3" class="large-text">' . esc_textarea($val) . '</textarea>';
        elseif ($type === 'bool') echo '<select name="' . $n . '"><option value="0"' . selected($val, '0', false) . '>لا</option><option value="1"' . selected($val, '1', false) . '>نعم</option></select>';
        elseif ($type === 'project') { echo '<select name="' . $n . '"><option value="0">— أول مشروع تلقائيًا —</option>'; foreach ($projs as $p) if ($p['imgs']) echo '<option value="' . (int)$p['id'] . '"' . selected((int)$val, $p['id'], false) . '>' . esc_html($p['name']) . '</option>'; echo '</select>'; }
        else echo '<input type="' . ($type === 'email' ? 'email' : 'text') . '" name="' . $n . '" value="' . esc_attr($val) . '" class="large-text">';
        echo '</label>';
    }
    submit_button('حفظ'); echo '</form></div>';
}

/* ---------- استيراد المشاريع الأولية من مجلد wp-content/unamco-seed ---------- */
add_action('admin_menu', function () {
    add_submenu_page('unamco-content', 'استيراد المشاريع', 'استيراد المشاريع', 'manage_options', 'unamco-import', 'unamco_import_page');
});
function unamco_import_page() {
    if (!current_user_can('manage_options')) return;
    $dir = WP_CONTENT_DIR . '/unamco-seed'; $file = $dir . '/projects.json';
    echo '<div class="wrap" dir="rtl"><h1>استيراد المشاريع الأولية</h1>';
    if (!is_file($file)) { echo '<p>ارفع مجلد <code>unamco-seed</code> إلى <code>wp-content/</code> (يحتوي <code>projects.json</code> ومجلد الصور) ثم أعد فتح هذه الصفحة.</p></div>'; return; }
    $data = json_decode((string)file_get_contents($file), true) ?: [];
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && check_admin_referer('unamco_import')) echo '<div class="notice notice-success"><p>تم استيراد ' . (int)unamco_import_seed($dir) . ' مشروع.</p></div>';
    echo '<p>عدد المشاريع في ملف الاستيراد: <b>' . count($data['projects'] ?? []) . '</b>. المشاريع الموجودة بنفس الاسم تُتخطّى. قد يستغرق الاستيراد دقائق.</p><form method="post">'; wp_nonce_field('unamco_import'); submit_button('ابدأ الاستيراد'); echo '</form></div>';
}
