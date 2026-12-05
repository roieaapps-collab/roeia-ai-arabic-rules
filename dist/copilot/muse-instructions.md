<!-- Generated from rules/arabic-rtl.md — do not edit directly. Run: node build.mjs -->

# Arabic RTL Instructions (Roeia AI Arabic Rules)

When generating code for Arabic interfaces, apply every rule below. Prefer CSS logical properties, isolate Latin values with bidi markup, and format numbers/dates/currency with Intl.

# قواعد العربية وRTL للذكاء الاصطناعي — Roeia AI Arabic Rules

> حزمة قواعد واحدة تجعل أدوات الذكاء الاصطناعي (Cursor، Claude Code، Copilot، Windsurf، ChatGPT) تكتب كوداً عربياً صحيح الاتجاه من أول مرة.
> هذا الملف هو المصدر الوحيد للحقيقة (single source of truth). كل حزم الأدوات تُولَّد منه بأمر `node build.mjs` — لا تحرّر الملفات المولّدة يدوياً.

**القاعدة الذهبية:** اكتب الكود وكأن الاتجاه سيُعكس غداً. استخدم الخصائص المنطقية (`start`/`end`) بدل الفيزيائية (`left`/`right`)، واعزل كل قيمة لاتينية داخل النص العربي، ودع المتصفح يرتب الباقي.

---

## 1. الاتجاه واللغة — Direction & Language

- ضع `dir="rtl"` و`lang="ar"` على عنصر `<html>` في كل صفحة عربية. لا تعتمد على CSS وحده لضبط الاتجاه.
- استخدم `lang="ar-SA"` للسعودية و`lang="ar-EG"` لمصر عند الحاجة لتمييز اللهجة والتنسيقات المحلية.
- لا تستخدم `direction: rtl` على `body` كبديل عن خاصية `dir` — خاصية HTML تؤثر في قارئات الشاشة وترتيب التركيز وخوارزمية Bidi معاً.
- عند تبديل اللغة ديناميكياً (React/Vue)، حدّث `document.documentElement.dir` و`lang` معاً في نفس التحديث.
- اجعل اتجاه كل مكوّن موروثاً من الصفحة؛ لا تُعد ضبط `dir` على كل عنصر إلا عند عزل محتوى لاتيني (انظر القسم 3).

```html
<!DOCTYPE html>
<html lang="ar-SA" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>متجر رؤية</title>
</head>
<body>…</body>
</html>
```

```js
// تبديل اللغة في SPA
function setLocale(locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale.startsWith('ar') ? 'rtl' : 'ltr';
}
```

---

## 2. خصائص CSS المنطقية — CSS Logical Properties

- **ممنوع** استخدام `margin-left` / `margin-right` / `padding-left` / `padding-right` / `left` / `right` / `text-align: left|right` لأغراض التخطيط. استخدم البدائل المنطقية دائماً.
- استخدم `margin-inline-start` بدل `margin-left` (في RTL تعني اليمين تلقائياً)، و`inset-inline-end` بدل `right`.
- في Flexbox وGrid لا تحتاج أي تعديل: `justify-content: flex-start` يبدأ من اليمين في RTL تلقائياً. لا تضف `flex-direction: row-reverse` لتصحيح الاتجاه.
- في Tailwind CSS استخدم `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`/`text-end` بدل `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`/`text-left`/`text-right`.
- الاستثناء الوحيد المسموح للخصائص الفيزيائية: عناصر `dir="ltr"` المعزولة (حقول الهاتف والبريد والكود) — داخلها `left` يعني اليسار فعلاً.

| فيزيائي (ممنوع) | منطقي (استخدمه) | Tailwind |
|---|---|---|
| `margin-left` | `margin-inline-start` | `ms-*` |
| `margin-right` | `margin-inline-end` | `me-*` |
| `padding-left` | `padding-inline-start` | `ps-*` |
| `padding-right` | `padding-inline-end` | `pe-*` |
| `left: 0` | `inset-inline-start: 0` | `start-0` |
| `right: 0` | `inset-inline-end: 0` | `end-0` |
| `text-align: left` | `text-align: start` | `text-start` |
| `text-align: right` | `text-align: end` | `text-end` |
| `border-left` | `border-inline-start` | `border-s` |
| `border-right` | `border-inline-end` | `border-e` |
| `border-top-left-radius` | `border-start-start-radius` | `rounded-ss-*` |
| `float: left` | `float: inline-start` | — |

```css
/* ❌ فيزيائي — ينكسر عند عكس الاتجاه */
.card { margin-left: 16px; padding-right: 20px; text-align: left; }
.badge { position: absolute; right: 12px; }

/* ✅ منطقي — يعمل في الاتجاهين */
.card { margin-inline-start: 16px; padding-inline-end: 20px; text-align: start; }
.badge { position: absolute; inset-inline-end: 12px; }
```

```html
<!-- Tailwind -->
<div class="ms-4 pe-5 text-start start-3">…</div>
```

---

## 3. عزل الاتجاه الثنائي — Bidi Isolation

- اعزل كل قيمة لاتينية داخل نص عربي: أرقام الهاتف، البريد الإلكتروني، الروابط، أكواد الطلبات، أسماء المنتجات الإنجليزية، والكود البرمجي.
- استخدم `<bdi>` للنصوص القصيرة المختلطة، و`dir="ltr"` مع `unicode-bidi: isolate` للقيم الكاملة (هاتف، بريد، كود).
- بدون العزل، علامات الترقيم والأقواس وعلامة `+` تقفز إلى أماكن خاطئة بصرياً — هذه أكثر أخطاء RTL شيوعاً.
- في الجمل المختلطة عربي/إنجليزي، لا تضع علامة ترقيم عربية ملاصقة لكلمة إنجليزية دون عزل؛ اعزل الكلمة الإنجليزية أولاً.
- أرقام الهاتف الدولية: اعرضها دائماً بصيغة LTR معزولة حتى لا ينعكس ترتيب `+966` إلى الطرف الآخر.

```html
<!-- ❌ بدون عزل — الرقم وعلامة + يظهران في مكان خاطئ -->
<p>اتصل بنا على +966 50 123 4567 الآن</p>

<!-- ✅ معزول — يظهر الرقم كما كُتب تماماً -->
<p>اتصل بنا على <bdi dir="ltr">+966 50 123 4567</bdi> الآن</p>

<!-- بريد وكود طلب -->
<p>راسلنا: <bdi dir="ltr">support@example.com</bdi></p>
<p>رقم الطلب: <bdi dir="ltr">ORD-2026-8841</bdi></p>

<!-- كود داخل نص عربي -->
<p>استخدم الدالة <code dir="ltr">formatPrice()</code> لتنسيق السعر.</p>
```

```css
.ltr-value { direction: ltr; unicode-bidi: isolate; }
code, pre { direction: ltr; unicode-bidi: isolate; text-align: left; }
```

---

## 4. الطباعة العربية — Arabic Typography

- استخدم خطاً عربياً حقيقياً: `"IBM Plex Sans Arabic"` أولاً، ثم `"Cairo"` أو `"Tajawal"`، ثم خطوط النظام. لا تترك العربية لخط لاتيني احتياطي.
- حجم نص الجسم `16px`، ونصوص الواجهة (أزرار، تسميات، بيانات وصفية) `13–14px`، والعناوين الكبرى لا تتجاوز `40px` — الأحجام الضخمة تُتعب العين العربية.
- ارتفاع السطر للنص العربي لا يقل عن `1.7` (العربية أطول عمودياً من اللاتينية بسبب التشكيل والأحرف الصاعدة والهابطة).
- **ممنوع منعاً باتاً** `letter-spacing` على النص العربي — يكسر اتصال الحروف ويشوّه الكلمات. طبّقه على النص اللاتيني فقط إن لزم.
- لا تستخدم `text-transform: uppercase` على العربية (لا أثر له لكنه يشير لنسخ قالب لاتيني). ولا `font-style: italic` — العربية لا ميلان فيها؛ استخدم الوزن أو اللون للتمييز.
- الأرقام العربية المشرقية (٠١٢٣) والأرقام الغربية (0123): اختر نظاماً واحداً لكل منتج والتزم به. الغربية هي الشائعة في السعودية والخليج والواجهات التقنية؛ المشرقية شائعة في مصر والمشرق في النصوص الرسمية. لا تخلط النظامين في الشاشة نفسها.

```css
body {
  font-family: "IBM Plex Sans Arabic", "Cairo", "Segoe UI", Tahoma, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.7;
}
h1 { font-size: 38px; line-height: 1.35; }
h2 { font-size: 26px; line-height: 1.4; }
.ui-label, button, .meta { font-size: 13.5px; }
/* لا letter-spacing على العربية أبداً */
[lang="ar"] * { letter-spacing: normal; }
```

---

## 5. الأرقام والتواريخ والعملات — Numbers, Dates & Currency

- نسّق كل الأرقام والعملات والتواريخ عبر `Intl.NumberFormat` و`Intl.DateTimeFormat` — لا تبنِ السلاسل يدوياً ولا تلصق رمز العملة بنفسك.
- استخدم `ar-SA` للسعودية (تقويم أم القرى الهجري افتراضياً في التواريخ) و`ar-EG` لمصر. حدّد `numberingSystem` صراحة عند الحاجة: `arab` للمشرقية، `latn` للغربية.
- في الجداول والأعمدة الرقمية استخدم `font-variant-numeric: tabular-nums` حتى تصطف الأرقام عمودياً.
- اعزل كل قيمة منسّقة داخل جملة عربية بـ`<bdi>` إذا احتوت رموزاً أو فواصل قد تقفز بصرياً.
- التواريخ الهجرية: `Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', …)` يعطي تقويم أم القرى الرسمي السعودي.

```js
// عملة سعودية بأرقام غربية
new Intl.NumberFormat('ar-SA-u-nu-latn', { style: 'currency', currency: 'SAR' })
  .format(1234.5); // "1,234.50 ر.س"

// عملة مصرية بأرقام مشرقية
new Intl.NumberFormat('ar-EG-u-nu-arab', { style: 'currency', currency: 'EGP' })
  .format(1234.5); // "١٬٢٣٤٫٥٠ ج.م"

// تاريخ هجري أم القرى
new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'long' })
  .format(new Date('2024-03-11')); // "١ رمضان ١٤٤٥ هـ"

// أرقام جدولية في الجداول
// CSS: td.num { font-variant-numeric: tabular-nums; }
```

---

## 6. الأيقونات والانعكاس — Icons & Mirroring

- اعكس (mirror) الأيقونات الاتجاهية فقط: أسهم الرجوع والتقدم، أسهم التنقل، مؤشرات التقدم، أيقونات «التالي/السابق»، وقوائم التشغيل المتتابعة زمنياً.
- **لا تعكس أبداً:** زر التشغيل (▶ يبقى متجهاً لليمين)، الساعة، الشعارات، علامات الصح، النجوم، أيقونات الوسائط، والأرقام داخل الأيقونات.
- طبّق الانعكاس عبر CSS: `[dir="rtl"] .icon-directional { transform: scaleX(-1); }` أو ارسم الأيقونة باتجاه `start`/`end` من البداية.
- في RTL «الرجوع» يشير لليمين و«التقدم» لليسار — عكس LTR تماماً. راجع كل سهم في الواجهة بهذه القاعدة.

```css
/* أيقونات اتجاهية فقط */
[dir="rtl"] .icon-back,
[dir="rtl"] .icon-forward,
[dir="rtl"] .icon-chevron { transform: scaleX(-1); }

/* لا تُعكس: play, clock, logo, check, star, media */
```

```html
<!-- سهم رجوع: في RTL يشير لليمين تلقائياً بعد الانعكاس -->
<button aria-label="رجوع">
  <svg class="icon-back" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
</button>
```

---

## 7. النماذج والحقول — Forms & Inputs

- التسميات (`label`) والرسائل والمساعدة كلها RTL محاذاة `start`. الحقول النصية العربية RTL افتراضياً.
- حقول الهاتف والبريد والرابط ورقم البطاقة والرمز البريدي: `dir="ltr"` و`text-align: left` و`inputmode` مناسب — تُكتب من اليسار دائماً مهما كان اتجاه الصفحة.
- لا تضع `placeholder` عربياً داخل حقل LTR؛ اكتب مثالاً لاتينياً (`05xxxxxxxx`) أو اتركه فارغاً مع تسمية واضحة.
- رسائل الخطأ تظهر أسفل الحقل بمحاذاة `start`، وترتبط بالحقل عبر `aria-describedby`.
- أيقونات الحقول (بحث، قفل، عين إظهار كلمة المرور) توضع عند `inset-inline-end` ما لم تكن اتجاهية بطبيعتها.

```html
<div class="field">
  <label for="phone">رقم الجوال</label>
  <input id="phone" type="tel" dir="ltr" inputmode="tel"
         autocomplete="tel" placeholder="05xxxxxxxx"
         style="text-align:left" aria-describedby="phone-hint">
  <p id="phone-hint">سنرسل رمز التحقق إلى هذا الرقم.</p>
</div>

<div class="field">
  <label for="email">البريد الإلكتروني</label>
  <input id="email" type="email" dir="ltr" autocomplete="email"
         placeholder="name@example.com" style="text-align:left">
</div>
```

---

## 8. الجداول والرسوم البيانية — Tables & Charts

- الجداول في RTL تبدأ من اليمين تلقائياً مع `dir="rtl"` — العمود الأول (الأهم) يميناً. لا تعكس ترتيب الأعمدة يدوياً في HTML.
- الأعمدة الرقمية: محاذاة `end` أو وسط مع `tabular-nums`، والعناوين بمحاذاة `start` متسقة مع خلاياها.
- الرسوم البيانية: المحور الزمني في RTL يبدأ من اليمين (الماضي يميناً والمستقبل يساراً) في الواجهات العربية الكاملة؛ فعّل `rtl: true` في مكتبة الرسوم (Chart.js / ECharts / Recharts) بدل قلب البيانات يدوياً.
- أشرطة التقدم تمتلئ من اليمين لليسار في RTL. استخدم `transform-origin: inline-start` أو خاصية `direction` على الحاوية.
- الجداول العريضة على الجوال: تمرير أفقي داخل حاوية، مع تثبيت العمود الأول عند `inset-inline-start`.

```css
table { width: 100%; border-collapse: collapse; }
th, td { text-align: start; padding: 10px 14px; }
td.num, th.num { text-align: end; font-variant-numeric: tabular-nums; }
.progress-fill { transform-origin: inline-start; }
```

```js
// Chart.js في RTL
new Chart(ctx, {
  type: 'line',
  options: {
    plugins: { legend: { rtl: true } },
    scales: { x: { reverse: true } } // الماضي يميناً
  }
});
```

---

## 9. التنقل والمسارات والتقدم — Navigation & Progress

- شريط التنقل الرئيسي يبدأ من اليمين: الشعار عند `start` (يميناً في RTL)، وروابط التنقل تليه، وإجراءات الحساب عند `end`.
- مسار التنقل (breadcrumbs): يبدأ من اليمين، والفاصل (›) يشير لليسار في RTL (اتجاه التقدم). اعكس أيقونة الفاصل أو استخدم `/` المحايد.
- خطوات التقدم (stepper): الخطوة 1 يميناً، والتقدم نحو اليسار. أزرار «التالي» عند `end` و«السابق» عند `start` بصرياً.
- القوائم المنسدلة تفتح بمحاذاة `start` لعنصرها المفعّل، والدرج الجانبي (drawer) ينزلق من `start` في RTL (من اليمين).
- الترقيم (pagination): «السابق» يميناً و«التالي» يساراً، وأسهمهما معكوسة وفق القسم 6.

```html
<nav aria-label="مسار التنقل">
  <ol class="breadcrumbs">
    <li><a href="/">الرئيسية</a></li>
    <li aria-hidden="true"><svg class="icon-chevron">…</svg></li>
    <li><a href="/store">المتجر</a></li>
    <li aria-hidden="true"><svg class="icon-chevron">…</svg></li>
    <li aria-current="page">الهواتف</li>
  </ol>
</nav>
```

```css
.breadcrumbs { display: flex; gap: 8px; list-style: none; padding: 0; }
.drawer { position: fixed; inset-inline-start: 0; }
[dir="rtl"] .icon-chevron { transform: scaleX(-1); }
```

---

## 10. الصور والوسائط — Images & Media

- لا تفترض وجود نص داخل الصور؛ أي نص مهم يجب أن يكون HTML حقيقياً قابلاً للترجمة والبحث وقراءة الشاشة.
- الصور ذات الاتجاه البصري (شخص ينظر لجهة، سهم، منتج بزاوية): راجعها في RTL — النظرة نحو بداية القراءة (يميناً) تقود العين داخل الصفحة، والنظرة للخارج تُخرجها. اعكس الصورة عند الحاجة فقط إذا لم تحوِ نصاً أو شعاراً.
- لا تعكس صوراً تحوي نصاً أو شعارات أو أرقاماً أبداً.
- مشغلات الفيديو والصوت تبقى LTR داخلياً (شريط التقدم من اليسار، زر التشغيل يميناً) — هذا هو المتعارف عليه عالمياً حتى في الواجهات العربية.
- النص البديل (`alt`) بالعربية للصور في الصفحات العربية، ويصف المحتوى لا كلمة «صورة».

```html
<figure>
  <img src="product.jpg" alt="هاتف ذكي بشاشة 6.7 بوصة ولون أزرق">
  <figcaption>الهاتف الذكي — الإصدار الأزرق</figcaption>
</figure>

<!-- مشغل فيديو: يبقى LTR داخلياً -->
<div dir="ltr">
  <video controls src="demo.mp4"></video>
</div>
```

---

## 11. إمكانية الوصول — Accessibility

- ترتيب التركيز (Tab) يجب أن يتبع الترتيب البصري RTL: من اليمين لليسار ومن الأعلى للأسفل. ترتيب DOM الصحيح يحقق ذلك تلقائياً — لا تستخدم `tabindex` موجباً لفرض ترتيب آخر.
- كل عنصر تفاعلي له اسم ميسّر عربي (`aria-label` أو نص مرئي). أزرار الأيقونات فقط تحتاج `aria-label` عربياً واضحاً.
- روابط «تخطي إلى المحتوى» أول عنصر قابل للتركيز، ونصها عربي.
- مؤشر التركيز مرئي بوضوح (`:focus-visible`) بلون متباين، ولا يُخفى أبداً دون بديل.
- مناطق التحديث الحية (`aria-live`) تنطق بالعربية، والأرقام داخلها معزولة حتى لا تُقرأ مشوّشة.
- تباين النص ≥ 4.5:1 (WCAG AA)، وأهداف اللمس ≥ 44×44 بكسل.

```html
<a class="skip-link" href="#main">تخطي إلى المحتوى الرئيسي</a>
<button aria-label="إغلاق القائمة">
  <svg aria-hidden="true">…</svg>
</button>
<div role="status" aria-live="polite">تم حفظ الطلب رقم <bdi dir="ltr">8841</bdi></div>
```

```css
:focus-visible { outline: 3px solid #B4003A; outline-offset: 2px; }
.skip-link { position: absolute; inset-inline-start: 16px; top: -60px; }
.skip-link:focus { top: 12px; }
```

---

## 12. الاختبار والمراجعة — Testing & Review

- اختبر كل شاشة في الاتجاهين: بدّل `dir` بين `rtl` و`ltr` — أي عنصر ينكسر يستخدم خاصية فيزيائية يجب إصلاحها.
- اختبر بنصوص حقيقية مختلطة: جملة عربية فيها رقم هاتف وبريد وسعر واسم منتج إنجليزي في السطر نفسه.
- اختبر بأطول كلمة عربية متوقعة وبأسماء طويلة — العربية تتمدد أفقياً أكثر من الإنجليزية في العناوين القصيرة.
- راجع عند عرضي 390px (جوال) و1280px (سطح مكتب) على الأقل، وتحقق من غياب التمرير الأفقي.
- شغّل قائمة المراجعة الكاملة في `checklist.md` قبل كل إطلاق، وافحص الأمثلة في `examples/before-after/` كنموذج للصواب والخطأ.
- تحقق آلياً: ابحث في CSS عن `margin-left|margin-right|padding-left|padding-right|text-align: left|text-align: right` — أي نتيجة خارج عناصر `dir="ltr"` المعزولة هي عيب.

```bash
# فحص آلي سريع للخصائص الفيزيائية
grep -rnE "margin-(left|right)|padding-(left|right)|text-align:\s*(left|right)" src/ \
  | grep -v "dir=\"ltr\"" || echo "نظيف"
```

```html
<!-- نص اختبار مختلط إلزامي لكل شاشة -->
<p>طلبك رقم <bdi dir="ltr">ORD-2026-8841</bdi> بقيمة
   <bdi>1,234.50 ر.س</bdi> سيصل إلى
   <bdi dir="ltr">+966 50 123 4567</bdi> خلال يومين.</p>
```
