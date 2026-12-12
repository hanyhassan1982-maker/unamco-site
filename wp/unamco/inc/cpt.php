<?php
if (!defined('ABSPATH')) exit;
add_action('init', function () {
    register_post_type('unamco_project', [
        'labels' => ['name' => 'المشاريع', 'singular_name' => 'مشروع', 'add_new' => 'إضافة مشروع', 'add_new_item' => 'إضافة مشروع جديد', 'edit_item' => 'تعديل المشروع', 'all_items' => 'كل المشاريع', 'menu_name' => 'المشاريع', 'search_items' => 'بحث في المشاريع', 'not_found' => 'لا توجد مشاريع'],
        'public' => false, 'show_ui' => true, 'show_in_rest' => false, 'menu_icon' => 'dashicons-building', 'menu_position' => 5,
        'supports' => ['title', 'page-attributes'], 'capability_type' => 'post',
    ]);
    register_post_type('unamco_partner', [
        'labels' => ['name' => 'الشركاء', 'singular_name' => 'شريك', 'add_new' => 'إضافة شريك', 'add_new_item' => 'إضافة شريك جديد', 'edit_item' => 'تعديل الشريك', 'all_items' => 'كل الشركاء', 'menu_name' => 'شركاء النجاح', 'not_found' => 'لا يوجد شركاء', 'featured_image' => 'شعار الشريك', 'set_featured_image' => 'اختر الشعار', 'remove_featured_image' => 'إزالة الشعار', 'use_featured_image' => 'استخدم كشعار'],
        'public' => false, 'show_ui' => true, 'show_in_rest' => false, 'menu_icon' => 'dashicons-groups', 'menu_position' => 6,
        'supports' => ['title', 'thumbnail', 'page-attributes'], 'capability_type' => 'post',
    ]);
    register_taxonomy('unamco_cat', 'unamco_project', [
        'labels' => ['name' => 'تصنيفات المشاريع', 'singular_name' => 'تصنيف', 'add_new_item' => 'إضافة تصنيف', 'menu_name' => 'التصنيفات', 'all_items' => 'كل التصنيفات', 'edit_item' => 'تعديل التصنيف'],
        'public' => false, 'show_ui' => true, 'hierarchical' => true, 'show_admin_column' => true, 'show_in_rest' => false, 'rewrite' => false,
    ]);
    if (!get_option('unamco_seeded')) { // تصنيفات البداية
        foreach (['towers' => 'أبراج وفنادق', 'public' => 'مبانٍ عامة ومؤسسية', 'industrial' => 'مصانع ومطابخ'] as $slug => $name) if (!term_exists($slug, 'unamco_cat')) wp_insert_term($name, 'unamco_cat', ['slug' => $slug]);
        update_option('unamco_seeded', 1);
    }
});
// تصنيف واحد فقط لكل مشروع
add_action('add_meta_boxes', function () {
    remove_meta_box('unamco_catdiv', 'unamco_project', 'side');
    add_meta_box('u_info', 'بيانات المشروع', function ($post) {
        wp_nonce_field('u_proj', 'u_nonce');
        $terms = get_terms(['taxonomy' => 'unamco_cat', 'hide_empty' => false]); $cur = get_the_terms($post->ID, 'unamco_cat'); $cur = ($cur && !is_wp_error($cur)) ? $cur[0]->term_id : 0;
        echo '<p><label><b>العميل / المالك</b><br><input type="text" name="u_client" class="widefat" value="' . esc_attr(get_post_meta($post->ID, '_u_client', true)) . '"></label></p>';
        echo '<p><label><b>الموقع</b><br><input type="text" name="u_place" class="widefat" value="' . esc_attr(get_post_meta($post->ID, '_u_place', true)) . '"></label></p>';
        echo '<p><label><b>التصنيف</b> (يمكن إضافة تصنيفات من قائمة «التصنيفات»)<br><select name="u_cat" class="widefat"><option value="0">—</option>';
        foreach ($terms as $t) echo '<option value="' . (int)$t->term_id . '"' . selected($cur, $t->term_id, false) . '>' . esc_html($t->name) . '</option>';
        echo '</select></label></p>';
    }, 'unamco_project', 'normal', 'high');
    add_meta_box('u_gallery_box', 'صور المشروع (أول صورة هي الغلاف)', function ($post) {
        $ids = (string)get_post_meta($post->ID, '_u_gallery', true);
        echo '<input type="hidden" id="u_gallery" name="u_gallery" value="' . esc_attr($ids) . '"><div id="u_gal" class="u-gal"></div><p><button type="button" class="button button-primary" id="u_add">+ إضافة صور</button> <span class="description">اسحب الصور لإعادة ترتيبها. اضغط ✕ للحذف من المشروع.</span></p>';
    }, 'unamco_project', 'normal', 'high');
});
add_action('save_post_unamco_project', function ($id) {
    if (!isset($_POST['u_nonce']) || !wp_verify_nonce($_POST['u_nonce'], 'u_proj') || (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('edit_post', $id)) return;
    update_post_meta($id, '_u_client', sanitize_text_field(wp_unslash($_POST['u_client'] ?? '')));
    update_post_meta($id, '_u_place', sanitize_text_field(wp_unslash($_POST['u_place'] ?? '')));
    $g = preg_replace('/[^0-9,]/', '', (string)($_POST['u_gallery'] ?? '')); update_post_meta($id, '_u_gallery', trim($g, ','));
    $cat = (int)($_POST['u_cat'] ?? 0); wp_set_object_terms($id, $cat ? [$cat] : [], 'unamco_cat');
});
add_action('admin_enqueue_scripts', function ($hook) {
    $s = get_current_screen(); if (!$s || $s->post_type !== 'unamco_project' || !in_array($hook, ['post.php', 'post-new.php'], true)) return;
    wp_enqueue_media(); wp_enqueue_script('jquery-ui-sortable');
    wp_enqueue_style('u-admin', get_theme_file_uri('assets/admin.css'), [], UNAMCO_VER); wp_enqueue_script('u-admin', get_theme_file_uri('assets/admin.js'), ['jquery', 'jquery-ui-sortable'], UNAMCO_VER, true);
});
// أعمدة مفيدة في قائمة المشاريع/الشركاء
add_filter('manage_unamco_project_posts_columns', fn($c) => ['cb' => $c['cb'], 'title' => 'المشروع', 'u_img' => 'الغلاف', 'u_n' => 'الصور', 'taxonomy-unamco_cat' => 'التصنيف', 'menu_order' => 'الترتيب'] );
add_action('manage_unamco_project_posts_custom_column', function ($col, $id) {
    $ids = array_filter(explode(',', (string)get_post_meta($id, '_u_gallery', true)));
    if ($col === 'u_img') echo $ids ? wp_get_attachment_image((int)$ids[0], [80, 60]) : '<em style="color:#b32d2e">بلا صور</em>';
    if ($col === 'u_n') echo count($ids);
    if ($col === 'menu_order') echo (int)get_post_field('menu_order', $id);
}, 10, 2);
