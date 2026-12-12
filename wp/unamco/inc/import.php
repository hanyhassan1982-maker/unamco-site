<?php
if (!defined('ABSPATH')) exit;
/* استيراد المشاريع من مجلد يحتوي projects.json وصورًا. يعيد عدد المشاريع المستوردة. */
function unamco_import_seed(string $dir): int {
    $file = $dir . '/projects.json'; if (!is_file($file)) return 0;
    $data = json_decode((string)file_get_contents($file), true) ?: [];
    require_once ABSPATH . 'wp-admin/includes/file.php'; require_once ABSPATH . 'wp-admin/includes/media.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
    @set_time_limit(0); $n = 0;
    foreach ($data['projects'] ?? [] as $i => $p) {
        if (get_posts(['post_type' => 'unamco_project', 'title' => $p['name'], 'numberposts' => 1, 'post_status' => 'any'])) continue;
        $pid = wp_insert_post(['post_type' => 'unamco_project', 'post_status' => 'publish', 'post_title' => $p['name'], 'menu_order' => $i]);
        update_post_meta($pid, '_u_client', $p['client'] ?? ''); update_post_meta($pid, '_u_place', $p['place'] ?? '');
        if (!empty($p['cat'])) { $t = term_exists($p['cat'], 'unamco_cat'); if ($t) wp_set_object_terms($pid, [(int)$t['term_id']], 'unamco_cat'); }
        $ids = [];
        foreach ($p['images'] ?? [] as $img) {
            $src = $dir . '/' . $img; if (!is_file($src)) continue;
            $tmp = wp_tempnam($img); copy($src, $tmp);
            $aid = media_handle_sideload(['name' => basename($img), 'tmp_name' => $tmp], $pid, $p['name']);
            if (!is_wp_error($aid)) $ids[] = $aid; else @unlink($tmp);
        }
        update_post_meta($pid, '_u_gallery', implode(',', $ids)); $n++;
    }
    return $n;
}
