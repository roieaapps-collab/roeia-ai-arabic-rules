// Generated from rules/arabic-rtl.md — do not edit directly. Run: node build.mjs
window.RULES_DATA = [
  {
    "num": 1,
    "titleAr": "الاتجاه واللغة",
    "titleEn": "Direction & Language",
    "summary": "ضع dir=\"rtl\" وlang=\"ar\" على عنصر <html> في كل صفحة عربية. لا تعتمد على CSS وحده لضبط الاتجاه.",
    "rules": [
      "ضع dir=\"rtl\" وlang=\"ar\" على عنصر <html> في كل صفحة عربية. لا تعتمد على CSS وحده لضبط الاتجاه.",
      "استخدم lang=\"ar-SA\" للسعودية وlang=\"ar-EG\" لمصر عند الحاجة لتمييز اللهجة والتنسيقات المحلية.",
      "لا تستخدم direction: rtl على body كبديل عن خاصية dir — خاصية HTML تؤثر في قارئات الشاشة وترتيب التركيز وخوارزمية Bidi معاً.",
      "عند تبديل اللغة ديناميكياً (React/Vue)، حدّث document.documentElement.dir وlang معاً في نفس التحديث.",
      "اجعل اتجاه كل مكوّن موروثاً من الصفحة؛ لا تُعد ضبط dir على كل عنصر إلا عند عزل محتوى لاتيني (انظر القسم 3)."
    ],
    "code": "<!DOCTYPE html>\n<html lang=\"ar-SA\" dir=\"rtl\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>متجر رؤية</title>\n</head>\n<body>…</body>\n</html>",
    "codeLang": "html"
  },
  {
    "num": 2,
    "titleAr": "خصائص CSS المنطقية",
    "titleEn": "CSS Logical Properties",
    "summary": "ممنوع استخدام margin-left / margin-right / padding-left / padding-right / left / right / text-align: left|right لأغراض التخطيط. استخدم البدائل المنطقية دائماً.",
    "rules": [
      "ممنوع استخدام margin-left / margin-right / padding-left / padding-right / left / right / text-align: left|right لأغراض التخطيط. استخدم البدائل المنطقية دائماً.",
      "استخدم margin-inline-start بدل margin-left (في RTL تعني اليمين تلقائياً)، وinset-inline-end بدل right.",
      "في Flexbox وGrid لا تحتاج أي تعديل: justify-content: flex-start يبدأ من اليمين في RTL تلقائياً. لا تضف flex-direction: row-reverse لتصحيح الاتجاه.",
      "في Tailwind CSS استخدم ms-/me-/ps-/pe-/start-/end-/text-start/text-end بدل ml-/mr-/pl-/pr-/left-/right-/text-left/text-right.",
      "الاستثناء الوحيد المسموح للخصائص الفيزيائية: عناصر dir=\"ltr\" المعزولة (حقول الهاتف والبريد والكود) — داخلها left يعني اليسار فعلاً."
    ],
    "code": "/* ❌ فيزيائي — ينكسر عند عكس الاتجاه */\n.card { margin-left: 16px; padding-right: 20px; text-align: left; }\n.badge { position: absolute; right: 12px; }\n\n/* ✅ منطقي — يعمل في الاتجاهين */\n.card { margin-inline-start: 16px; padding-inline-end: 20px; text-align: start; }\n.badge { position: absolute; inset-inline-end: 12px; }",
    "codeLang": "css"
  },
  {
    "num": 3,
    "titleAr": "عزل الاتجاه الثنائي",
    "titleEn": "Bidi Isolation",
    "summary": "اعزل كل قيمة لاتينية داخل نص عربي: أرقام الهاتف، البريد الإلكتروني، الروابط، أكواد الطلبات، أسماء المنتجات الإنجليزية، والكود البرمجي.",
    "rules": [
      "اعزل كل قيمة لاتينية داخل نص عربي: أرقام الهاتف، البريد الإلكتروني، الروابط، أكواد الطلبات، أسماء المنتجات الإنجليزية، والكود البرمجي.",
      "استخدم <bdi> للنصوص القصيرة المختلطة، وdir=\"ltr\" مع unicode-bidi: isolate للقيم الكاملة (هاتف، بريد، كود).",
      "بدون العزل، علامات الترقيم والأقواس وعلامة + تقفز إلى أماكن خاطئة بصرياً — هذه أكثر أخطاء RTL شيوعاً.",
      "في الجمل المختلطة عربي/إنجليزي، لا تضع علامة ترقيم عربية ملاصقة لكلمة إنجليزية دون عزل؛ اعزل الكلمة الإنجليزية أولاً.",
      "أرقام الهاتف الدولية: اعرضها دائماً بصيغة LTR معزولة حتى لا ينعكس ترتيب +966 إلى الطرف الآخر."
    ],
    "code": "<!-- ❌ بدون عزل — الرقم وعلامة + يظهران في مكان خاطئ -->\n<p>اتصل بنا على +966 50 123 4567 الآن</p>\n\n<!-- ✅ معزول — يظهر الرقم كما كُتب تماماً -->\n<p>اتصل بنا على <bdi dir=\"ltr\">+966 50 123 4567</bdi> الآن</p>\n\n<!-- بريد وكود طلب -->\n<p>راسلنا: <bdi dir=\"ltr\">support@example.com</bdi></p>\n<p>رقم الطلب: <bdi dir=\"ltr\">ORD-2026-8841</bdi></p>\n\n<!-- كود داخل نص عربي -->\n<p>استخدم الدالة <code dir=\"ltr\">formatPrice()</code> لتنسيق السعر.</p>",
    "codeLang": "html"
  },
  {
    "num": 4,
    "titleAr": "الطباعة العربية",
    "titleEn": "Arabic Typography",
    "summary": "استخدم خطاً عربياً حقيقياً: \"IBM Plex Sans Arabic\" أولاً، ثم \"Cairo\" أو \"Tajawal\"، ثم خطوط النظام. لا تترك العربية لخط لاتيني احتياطي.",
    "rules": [
      "استخدم خطاً عربياً حقيقياً: \"IBM Plex Sans Arabic\" أولاً، ثم \"Cairo\" أو \"Tajawal\"، ثم خطوط النظام. لا تترك العربية لخط لاتيني احتياطي.",
      "حجم نص الجسم 16px، ونصوص الواجهة (أزرار، تسميات، بيانات وصفية) 13–14px، والعناوين الكبرى لا تتجاوز 40px — الأحجام الضخمة تُتعب العين العربية.",
      "ارتفاع السطر للنص العربي لا يقل عن 1.7 (العربية أطول عمودياً من اللاتينية بسبب التشكيل والأحرف الصاعدة والهابطة).",
      "ممنوع منعاً باتاً letter-spacing على النص العربي — يكسر اتصال الحروف ويشوّه الكلمات. طبّقه على النص اللاتيني فقط إن لزم.",
      "لا تستخدم text-transform: uppercase على العربية (لا أثر له لكنه يشير لنسخ قالب لاتيني). ولا font-style: italic — العربية لا ميلان فيها؛ استخدم الوزن أو اللون للتمييز.",
      "الأرقام العربية المشرقية (٠١٢٣) والأرقام الغربية (0123): اختر نظاماً واحداً لكل منتج والتزم به. الغربية هي الشائعة في السعودية والخليج والواجهات التقنية؛ المشرقية شائعة في مصر والمشرق في النصوص الرسمية. لا تخلط النظامين في الشاشة نفسها."
    ],
    "code": "body {\n  font-family: \"IBM Plex Sans Arabic\", \"Cairo\", \"Segoe UI\", Tahoma, Arial, sans-serif;\n  font-size: 16px;\n  line-height: 1.7;\n}\nh1 { font-size: 38px; line-height: 1.35; }\nh2 { font-size: 26px; line-height: 1.4; }\n.ui-label, button, .meta { font-size: 13.5px; }\n/* لا letter-spacing على العربية أبداً */\n[lang=\"ar\"] * { letter-spacing: normal; }",
    "codeLang": "css"
  },
  {
    "num": 5,
    "titleAr": "الأرقام والتواريخ والعملات",
    "titleEn": "Numbers, Dates & Currency",
    "summary": "نسّق كل الأرقام والعملات والتواريخ عبر Intl.NumberFormat وIntl.DateTimeFormat — لا تبنِ السلاسل يدوياً ولا تلصق رمز العملة بنفسك.",
    "rules": [
      "نسّق كل الأرقام والعملات والتواريخ عبر Intl.NumberFormat وIntl.DateTimeFormat — لا تبنِ السلاسل يدوياً ولا تلصق رمز العملة بنفسك.",
      "استخدم ar-SA للسعودية (تقويم أم القرى الهجري افتراضياً في التواريخ) وar-EG لمصر. حدّد numberingSystem صراحة عند الحاجة: arab للمشرقية، latn للغربية.",
      "في الجداول والأعمدة الرقمية استخدم font-variant-numeric: tabular-nums حتى تصطف الأرقام عمودياً.",
      "اعزل كل قيمة منسّقة داخل جملة عربية بـ<bdi> إذا احتوت رموزاً أو فواصل قد تقفز بصرياً.",
      "التواريخ الهجرية: Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', …) يعطي تقويم أم القرى الرسمي السعودي."
    ],
    "code": "// عملة سعودية بأرقام غربية\nnew Intl.NumberFormat('ar-SA-u-nu-latn', { style: 'currency', currency: 'SAR' })\n  .format(1234.5); // \"1,234.50 ر.س\"\n\n// عملة مصرية بأرقام مشرقية\nnew Intl.NumberFormat('ar-EG-u-nu-arab', { style: 'currency', currency: 'EGP' })\n  .format(1234.5); // \"١٬٢٣٤٫٥٠ ج.م\"\n\n// تاريخ هجري أم القرى\nnew Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'long' })\n  .format(new Date('2024-03-11')); // \"١ رمضان ١٤٤٥ هـ\"\n\n// أرقام جدولية في الجداول\n// CSS: td.num { font-variant-numeric: tabular-nums; }",
    "codeLang": "js"
  },
  {
    "num": 6,
    "titleAr": "الأيقونات والانعكاس",
    "titleEn": "Icons & Mirroring",
    "summary": "اعكس (mirror) الأيقونات الاتجاهية فقط: أسهم الرجوع والتقدم، أسهم التنقل، مؤشرات التقدم، أيقونات «التالي/السابق»، وقوائم التشغيل المتتابعة زمنياً.",
    "rules": [
      "اعكس (mirror) الأيقونات الاتجاهية فقط: أسهم الرجوع والتقدم، أسهم التنقل، مؤشرات التقدم، أيقونات «التالي/السابق»، وقوائم التشغيل المتتابعة زمنياً.",
      "لا تعكس أبداً: زر التشغيل (▶ يبقى متجهاً لليمين)، الساعة، الشعارات، علامات الصح، النجوم، أيقونات الوسائط، والأرقام داخل الأيقونات.",
      "طبّق الانعكاس عبر CSS: [dir=\"rtl\"] .icon-directional { transform: scaleX(-1); } أو ارسم الأيقونة باتجاه start/end من البداية.",
      "في RTL «الرجوع» يشير لليمين و«التقدم» لليسار — عكس LTR تماماً. راجع كل سهم في الواجهة بهذه القاعدة."
    ],
    "code": "/* أيقونات اتجاهية فقط */\n[dir=\"rtl\"] .icon-back,\n[dir=\"rtl\"] .icon-forward,\n[dir=\"rtl\"] .icon-chevron { transform: scaleX(-1); }\n\n/* لا تُعكس: play, clock, logo, check, star, media */",
    "codeLang": "css"
  },
  {
    "num": 7,
    "titleAr": "النماذج والحقول",
    "titleEn": "Forms & Inputs",
    "summary": "التسميات (label) والرسائل والمساعدة كلها RTL محاذاة start. الحقول النصية العربية RTL افتراضياً.",
    "rules": [
      "التسميات (label) والرسائل والمساعدة كلها RTL محاذاة start. الحقول النصية العربية RTL افتراضياً.",
      "حقول الهاتف والبريد والرابط ورقم البطاقة والرمز البريدي: dir=\"ltr\" وtext-align: left وinputmode مناسب — تُكتب من اليسار دائماً مهما كان اتجاه الصفحة.",
      "لا تضع placeholder عربياً داخل حقل LTR؛ اكتب مثالاً لاتينياً (05xxxxxxxx) أو اتركه فارغاً مع تسمية واضحة.",
      "رسائل الخطأ تظهر أسفل الحقل بمحاذاة start، وترتبط بالحقل عبر aria-describedby.",
      "أيقونات الحقول (بحث، قفل، عين إظهار كلمة المرور) توضع عند inset-inline-end ما لم تكن اتجاهية بطبيعتها."
    ],
    "code": "<div class=\"field\">\n  <label for=\"phone\">رقم الجوال</label>\n  <input id=\"phone\" type=\"tel\" dir=\"ltr\" inputmode=\"tel\"\n         autocomplete=\"tel\" placeholder=\"05xxxxxxxx\"\n         style=\"text-align:left\" aria-describedby=\"phone-hint\">\n  <p id=\"phone-hint\">سنرسل رمز التحقق إلى هذا الرقم.</p>\n</div>\n\n<div class=\"field\">\n  <label for=\"email\">البريد الإلكتروني</label>\n  <input id=\"email\" type=\"email\" dir=\"ltr\" autocomplete=\"email\"\n         placeholder=\"name@example.com\" style=\"text-align:left\">\n</div>",
    "codeLang": "html"
  },
  {
    "num": 8,
    "titleAr": "الجداول والرسوم البيانية",
    "titleEn": "Tables & Charts",
    "summary": "الجداول في RTL تبدأ من اليمين تلقائياً مع dir=\"rtl\" — العمود الأول (الأهم) يميناً. لا تعكس ترتيب الأعمدة يدوياً في HTML.",
    "rules": [
      "الجداول في RTL تبدأ من اليمين تلقائياً مع dir=\"rtl\" — العمود الأول (الأهم) يميناً. لا تعكس ترتيب الأعمدة يدوياً في HTML.",
      "الأعمدة الرقمية: محاذاة end أو وسط مع tabular-nums، والعناوين بمحاذاة start متسقة مع خلاياها.",
      "الرسوم البيانية: المحور الزمني في RTL يبدأ من اليمين (الماضي يميناً والمستقبل يساراً) في الواجهات العربية الكاملة؛ فعّل rtl: true في مكتبة الرسوم (Chart.js / ECharts / Recharts) بدل قلب البيانات يدوياً.",
      "أشرطة التقدم تمتلئ من اليمين لليسار في RTL. استخدم transform-origin: inline-start أو خاصية direction على الحاوية.",
      "الجداول العريضة على الجوال: تمرير أفقي داخل حاوية، مع تثبيت العمود الأول عند inset-inline-start."
    ],
    "code": "table { width: 100%; border-collapse: collapse; }\nth, td { text-align: start; padding: 10px 14px; }\ntd.num, th.num { text-align: end; font-variant-numeric: tabular-nums; }\n.progress-fill { transform-origin: inline-start; }",
    "codeLang": "css"
  },
  {
    "num": 9,
    "titleAr": "التنقل والمسارات والتقدم",
    "titleEn": "Navigation & Progress",
    "summary": "شريط التنقل الرئيسي يبدأ من اليمين: الشعار عند start (يميناً في RTL)، وروابط التنقل تليه، وإجراءات الحساب عند end.",
    "rules": [
      "شريط التنقل الرئيسي يبدأ من اليمين: الشعار عند start (يميناً في RTL)، وروابط التنقل تليه، وإجراءات الحساب عند end.",
      "مسار التنقل (breadcrumbs): يبدأ من اليمين، والفاصل (›) يشير لليسار في RTL (اتجاه التقدم). اعكس أيقونة الفاصل أو استخدم / المحايد.",
      "خطوات التقدم (stepper): الخطوة 1 يميناً، والتقدم نحو اليسار. أزرار «التالي» عند end و«السابق» عند start بصرياً.",
      "القوائم المنسدلة تفتح بمحاذاة start لعنصرها المفعّل، والدرج الجانبي (drawer) ينزلق من start في RTL (من اليمين).",
      "الترقيم (pagination): «السابق» يميناً و«التالي» يساراً، وأسهمهما معكوسة وفق القسم 6."
    ],
    "code": "<nav aria-label=\"مسار التنقل\">\n  <ol class=\"breadcrumbs\">\n    <li><a href=\"/\">الرئيسية</a></li>\n    <li aria-hidden=\"true\"><svg class=\"icon-chevron\">…</svg></li>\n    <li><a href=\"/store\">المتجر</a></li>\n    <li aria-hidden=\"true\"><svg class=\"icon-chevron\">…</svg></li>\n    <li aria-current=\"page\">الهواتف</li>\n  </ol>\n</nav>",
    "codeLang": "html"
  },
  {
    "num": 10,
    "titleAr": "الصور والوسائط",
    "titleEn": "Images & Media",
    "summary": "لا تفترض وجود نص داخل الصور؛ أي نص مهم يجب أن يكون HTML حقيقياً قابلاً للترجمة والبحث وقراءة الشاشة.",
    "rules": [
      "لا تفترض وجود نص داخل الصور؛ أي نص مهم يجب أن يكون HTML حقيقياً قابلاً للترجمة والبحث وقراءة الشاشة.",
      "الصور ذات الاتجاه البصري (شخص ينظر لجهة، سهم، منتج بزاوية): راجعها في RTL — النظرة نحو بداية القراءة (يميناً) تقود العين داخل الصفحة، والنظرة للخارج تُخرجها. اعكس الصورة عند الحاجة فقط إذا لم تحوِ نصاً أو شعاراً.",
      "لا تعكس صوراً تحوي نصاً أو شعارات أو أرقاماً أبداً.",
      "مشغلات الفيديو والصوت تبقى LTR داخلياً (شريط التقدم من اليسار، زر التشغيل يميناً) — هذا هو المتعارف عليه عالمياً حتى في الواجهات العربية.",
      "النص البديل (alt) بالعربية للصور في الصفحات العربية، ويصف المحتوى لا كلمة «صورة»."
    ],
    "code": "<figure>\n  <img src=\"product.jpg\" alt=\"هاتف ذكي بشاشة 6.7 بوصة ولون أزرق\">\n  <figcaption>الهاتف الذكي — الإصدار الأزرق</figcaption>\n</figure>\n\n<!-- مشغل فيديو: يبقى LTR داخلياً -->\n<div dir=\"ltr\">\n  <video controls src=\"demo.mp4\"></video>\n</div>",
    "codeLang": "html"
  },
  {
    "num": 11,
    "titleAr": "إمكانية الوصول",
    "titleEn": "Accessibility",
    "summary": "ترتيب التركيز (Tab) يجب أن يتبع الترتيب البصري RTL: من اليمين لليسار ومن الأعلى للأسفل. ترتيب DOM الصحيح يحقق ذلك تلقائياً — لا تستخدم tabindex موجباً لفرض ترتيب آخر.",
    "rules": [
      "ترتيب التركيز (Tab) يجب أن يتبع الترتيب البصري RTL: من اليمين لليسار ومن الأعلى للأسفل. ترتيب DOM الصحيح يحقق ذلك تلقائياً — لا تستخدم tabindex موجباً لفرض ترتيب آخر.",
      "كل عنصر تفاعلي له اسم ميسّر عربي (aria-label أو نص مرئي). أزرار الأيقونات فقط تحتاج aria-label عربياً واضحاً.",
      "روابط «تخطي إلى المحتوى» أول عنصر قابل للتركيز، ونصها عربي.",
      "مؤشر التركيز مرئي بوضوح (:focus-visible) بلون متباين، ولا يُخفى أبداً دون بديل.",
      "مناطق التحديث الحية (aria-live) تنطق بالعربية، والأرقام داخلها معزولة حتى لا تُقرأ مشوّشة.",
      "تباين النص ≥ 4.5:1 (WCAG AA)، وأهداف اللمس ≥ 44×44 بكسل."
    ],
    "code": "<a class=\"skip-link\" href=\"#main\">تخطي إلى المحتوى الرئيسي</a>\n<button aria-label=\"إغلاق القائمة\">\n  <svg aria-hidden=\"true\">…</svg>\n</button>\n<div role=\"status\" aria-live=\"polite\">تم حفظ الطلب رقم <bdi dir=\"ltr\">8841</bdi></div>",
    "codeLang": "html"
  },
  {
    "num": 12,
    "titleAr": "الاختبار والمراجعة",
    "titleEn": "Testing & Review",
    "summary": "اختبر كل شاشة في الاتجاهين: بدّل dir بين rtl وltr — أي عنصر ينكسر يستخدم خاصية فيزيائية يجب إصلاحها.",
    "rules": [
      "اختبر كل شاشة في الاتجاهين: بدّل dir بين rtl وltr — أي عنصر ينكسر يستخدم خاصية فيزيائية يجب إصلاحها.",
      "اختبر بنصوص حقيقية مختلطة: جملة عربية فيها رقم هاتف وبريد وسعر واسم منتج إنجليزي في السطر نفسه.",
      "اختبر بأطول كلمة عربية متوقعة وبأسماء طويلة — العربية تتمدد أفقياً أكثر من الإنجليزية في العناوين القصيرة.",
      "راجع عند عرضي 390px (جوال) و1280px (سطح مكتب) على الأقل، وتحقق من غياب التمرير الأفقي.",
      "شغّل قائمة المراجعة الكاملة في checklist.md قبل كل إطلاق، وافحص الأمثلة في examples/before-after/ كنموذج للصواب والخطأ.",
      "تحقق آلياً: ابحث في CSS عن margin-left|margin-right|padding-left|padding-right|text-align: left|text-align: right — أي نتيجة خارج عناصر dir=\"ltr\" المعزولة هي عيب."
    ],
    "code": "# فحص آلي سريع للخصائص الفيزيائية\ngrep -rnE \"margin-(left|right)|padding-(left|right)|text-align:\\s*(left|right)\" src/ \\\n  | grep -v \"dir=\\\"ltr\\\"\" || echo \"نظيف\"",
    "codeLang": "bash"
  }
];
