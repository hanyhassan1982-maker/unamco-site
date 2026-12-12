<?php
if (!defined('ABSPATH')) exit;
define('UNAMCO_VER', '1.0.0');
require __DIR__ . '/inc/content-defaults.php';
require __DIR__ . '/inc/data.php';
require __DIR__ . '/inc/cpt.php';
require __DIR__ . '/inc/import.php';
if (is_admin()) require __DIR__ . '/inc/settings.php';

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_image_size('u-card', 960, 720, true);   // بطاقة المشروع
    add_image_size('u-thumb', 240, 240, true);  // مصغّرة المعرض
    add_image_size('u-full', 1800, 1800, false); // الصورة الكبيرة
});
// لا نحتاج صفحات/تدوينات القالب الافتراضية: الموقع صفحة واحدة
add_filter('big_image_size_threshold', fn() => 2400);
add_filter('jpeg_quality', fn() => 86);
add_action('template_redirect', function () {
    if (!is_front_page() && !is_404() && !is_robots() && !is_feed() && !is_search() && !is_singular(['unamco_project', 'unamco_partner'])) { /* اترك ووردبريس يعمل */ }
    if (is_singular(['unamco_project', 'unamco_partner']) || is_post_type_archive(['unamco_project', 'unamco_partner']) || is_tax('unamco_cat')) { wp_safe_redirect(home_url('/'), 301); exit; }
});
// إخفاء نوع المحتوى الافتراضي «تدوينات» و«صفحات» من القائمة للتبسيط
add_action('admin_menu', function () { remove_menu_page('edit.php'); remove_menu_page('edit-comments.php'); });
add_filter('wp_robots', function ($r) { if (!pget(content(), 'site.indexable')) $r['noindex'] = true; return $r; });
