<?php
if (!defined('ABSPATH')) exit;
/* محوّل البيانات: يعيد نفس البنية التي يستخدمها القالب وسكربت الموقع */
function content(): array {
    static $c = null; if ($c !== null) return $c;
    $saved = get_option('unamco_content', []);
    $c = merge_content(default_content(), is_array($saved) ? $saved : []);
    $terms = get_terms(['taxonomy' => 'unamco_cat', 'hide_empty' => false, 'orderby' => 'term_id']);
    if (!is_wp_error($terms) && $terms) { $c['cats'] = array_map(fn($t) => ['key' => $t->slug, 'label' => $t->name], $terms); }
    return $c;
}
function img_urls(int $att): array {
    return ['c' => (string)wp_get_attachment_image_url($att, 'u-card'), 't' => (string)wp_get_attachment_image_url($att, 'u-thumb'), 'f' => (string)wp_get_attachment_image_url($att, 'u-full')];
}
function projects(): array {
    $out = [];
    $q = get_posts(['post_type' => 'unamco_project', 'numberposts' => 200, 'post_status' => 'publish', 'orderby' => ['menu_order' => 'ASC', 'date' => 'DESC']]);
    foreach ($q as $p) {
        $ids = array_values(array_filter(array_map('intval', explode(',', (string)get_post_meta($p->ID, '_u_gallery', true))), fn($i) => $i && wp_attachment_is_image($i)));
        $terms = get_the_terms($p->ID, 'unamco_cat');
        $out[] = ['id' => $p->ID, 'name' => $p->post_title, 'client' => (string)get_post_meta($p->ID, '_u_client', true), 'place' => (string)get_post_meta($p->ID, '_u_place', true),
            'cat' => ($terms && !is_wp_error($terms)) ? $terms[0]->slug : '', 'imgs' => $ids];
    }
    return $out;
}
function partners(): array {
    $out = [];
    foreach (get_posts(['post_type' => 'unamco_partner', 'numberposts' => 100, 'post_status' => 'publish', 'orderby' => ['menu_order' => 'ASC', 'date' => 'ASC']]) as $p) {
        $logo = get_the_post_thumbnail_url($p->ID, 'medium'); if (!$logo) continue;
        $out[] = ['id' => $p->ID, 'name' => $p->post_title, 'logo' => $logo];
    }
    return $out;
}
function site_data(): array {
    $out = [];
    foreach (projects() as $p) {
        if (!$p['imgs']) continue;
        $out[] = ['id' => $p['id'], 'cat' => $p['cat'], 'name' => $p['name'], 'client' => $p['client'], 'place' => $p['place'], 'imgs' => array_map('img_urls', $p['imgs']), 'rev' => 0];
    }
    return $out;
}
function hero_src(array $c, string $path): string {
    $id = (int)pget($c, $path, 0); $ps = projects();
    foreach ($ps as $p) if ($p['id'] === $id && $p['imgs']) return img_urls($p['imgs'][0])['f'];
    foreach ($ps as $p) if ($p['imgs']) return img_urls($p['imgs'][0])['f'];
    return '';
}
