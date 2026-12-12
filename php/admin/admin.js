/* تأكيد الحذف + رفع الصور مع تصغيرها داخل المتصفح قبل الإرسال */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-confirm]');
  if (b && !confirm(b.dataset.confirm)) e.preventDefault();
});
const up = document.getElementById('up');
if (up) {
  const msg = document.getElementById('upmsg');
  const shrink = async (file, max = 1800) => {
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, 'image/jpeg', .86)) || file;
    } catch (_) { return file; }
  };
  up.addEventListener('change', async () => {
    const files = [...up.files]; let ok = 0; const errs = [];
    for (let i = 0; i < files.length; i++) {
      msg.textContent = `جارٍ رفع الصورة ${i + 1} من ${files.length}…`;
      const fd = new FormData(); fd.append('id', up.dataset.id); fd.append('file', await shrink(files[i]), 'photo.jpg');
      try {
        const r = await fetch('index.php?a=upload', { method: 'POST', body: fd, headers: { 'X-CSRF': up.dataset.t } });
        const j = await r.json(); if (j.ok) ok++; else errs.push(`${files[i].name}: ${j.msg}`);
      } catch (_) { errs.push(`${files[i].name}: تعذّر الاتصال`); }
    }
    msg.textContent = `تم رفع ${ok} من ${files.length}` + (errs.length ? ' — ' + errs.join(' | ') : '');
    if (ok) setTimeout(() => location.reload(), errs.length ? 3500 : 400);
  });
}
