jQuery(function ($) {
  const $in = $('#u_gallery'), $gal = $('#u_gal'); if (!$in.length) return;
  const thumb = id => (window.wp.media.attachment(id).get('sizes') || {}).thumbnail;
  function render(ids) {
    $gal.empty();
    ids.forEach((id, n) => {
      const a = wp.media.attachment(id); const add = () => {
        const s = a.get('sizes') || {}; const url = (s.thumbnail || s.full || {url: a.get('url')}).url;
        $gal.find('[data-id=' + id + ']').find('img').attr('src', url);
      };
      $('<div class="it" data-id="' + id + '"><img src="" alt="">' + (n === 0 ? '<b>الغلاف</b>' : '') + '<button type="button" title="حذف">✕</button></div>').appendTo($gal);
      a.fetch().then(add); add();
    });
  }
  const read = () => $in.val().split(',').map(Number).filter(Boolean);
  const write = ids => { $in.val(ids.join(',')); render(ids); };
  render(read());
  $gal.sortable({ placeholder: 'it ph', update() { write($gal.children('.it').map((i, e) => +$(e).data('id')).get()); } });
  $gal.on('click', 'button', function () { const id = +$(this).closest('.it').data('id'); write(read().filter(x => x !== id)); });
  let frame;
  $('#u_add').on('click', function () {
    frame = frame || wp.media({ title: 'اختر صور المشروع', button: { text: 'إضافة' }, multiple: true, library: { type: 'image' } });
    frame.off('select').on('select', function () {
      const cur = read(); frame.state().get('selection').each(a => { if (!cur.includes(a.id)) cur.push(a.id); }); write(cur);
    });
    frame.open();
  });
});
