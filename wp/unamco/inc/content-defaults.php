<?php
/* النصوص الافتراضية ومخطط إعدادات الموقع */
if (!defined('ABSPATH')) exit;
function e($v): string { return htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function pget(array $a, string $path, $d = '') { foreach (explode('.', $path) as $k) { if (!is_array($a) || !array_key_exists($k, $a)) return $d; $a = $a[$k]; } return $a; }
function pset(array &$a, string $path, $v): void { $ref =& $a; foreach (explode('.', $path) as $k) { if (!isset($ref[$k]) || !is_array($ref[$k])) $ref[$k] = $ref[$k] ?? []; $ref =& $ref[$k]; } $ref = $v; }
function merge_content(array $base, array $over): array {
    foreach ($over as $k => $v) {
        if (is_array($v) && isset($base[$k]) && is_array($base[$k]) && array_keys($v) !== range(0, count($v) - 1) ) $base[$k] = merge_content($base[$k], $v);
        else $base[$k] = $v;
    }
    return $base;
}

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
