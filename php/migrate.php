<?php
/* تشغيل مرة واحدة من سطر الأوامر: php migrate.php ../assets/img/projects
   ينقل صور المشاريع الحالية ويبني ملفات البيانات الأولية. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit('CLI only');
require __DIR__ . '/lib.php';
$src = rtrim($argv[1] ?? '', '/');
if (!is_dir($src)) exit("usage: php migrate.php <projects-dir>\n");
$meta = [
 [7,'towers','فندق هيلتون الرياض','الشركة اللطيفية','حي غرناطة، الرياض'],[3,'towers','المركز المالي كافد – برج 310','شركة موبكو','حي الصحافة، الرياض'],
 [6,'towers','فندق سوفتيل','شركة موبكو','طريق العروبة، الرياض'],[10,'public','مستشفى SMC 1','المركز الطبي المتخصص','طريق الملك فهد، الرياض'],
 [8,'public','مبنى المحطة الشرقية','سابتكو','حي القادسية، الرياض'],[2,'public','المقر الرئيسي – السعودية للطاقة','شركة سعودي ايركون','حي العارض، الرياض'],
 [16,'public','مكتب إداري – بورو هابولد','بورو هابولد','العليا، الرياض'],[9,'public','مدارس دلتا','شركة مينا','حي المروج، الرياض'],
 [4,'public','جامع سعدون متلع العتيبي','مشروع خيري','حي البيان، الرياض'],[13,'industrial','مصنع شواحن السيارات الكهربائية','سعودي كنترول','منطقة سدير'],
 [11,'industrial','مصنع SVW للكلادنق والفينير','SVW','منطقة سدير'],[12,'industrial','مصنع خرسانة','شركة الشرق','ملحم الصناعية'],
 [14,'industrial','مطبخ مركزي للإعاشة','شركة كعكات','الصناعية 2، الرياض'],[15,'industrial','مطبخ ملكي','شركة فيسكو','روضة خريم'],
 [1,'towers','أجنحة فندقية – 22 شقة','مشروع سكني فندقي','حي الخليج، الرياض'],[5,'public','عمارة 12 شقة و4 محلات','الأستاذة عواطف باطرفي','حي الرمال، الرياض'],
];
$list = [];
foreach ($meta as [$id, $cat, $name, $client, $place]) {
    $p = ['id' => $id, 'cat' => $cat, 'name' => $name, 'client' => $client, 'place' => $place, 'imgs' => [], 'rev' => time()];
    $dir = sprintf('%s/p%02d', $src, $id);
    $files = glob($dir . '/[0-9][0-9].jpg') ?: []; sort($files);
    foreach ($files as $f) { if (proj_add_image($p, $f) === null) fwrite(STDERR, "skip $f\n"); }
    $list[] = $p; echo "$id: " . count($p['imgs']) . " images\n";
}
save_data('projects', $list, false);
$logos = [['MOBCO Construction','IMG_3341.jpg'],['SMC Hospitals','IMG_3342.png'],['الشرق للخرسانة الجاهزة','IMG_3343.png'],['Saudi Controls Limited','IMG_3344.jpg'],['Buro Happold','IMG_3345.png']];
$pl = []; foreach ($logos as $i => [$n, $f]) $pl[] = ['id' => $i + 1, 'name' => $n, 'logo' => 'https://hasien.com/wp-content/uploads/2025/12/' . $f];
save_data('partners', $pl, false);
echo "done\n";
