# قواعد الذكاء الاصطناعي العربي — Roeia AI Arabic Rules

<div dir="rtl">

حزم قواعد جاهزة للنسخ تجعل أدوات الذكاء الاصطناعي (**Cursor** و**Claude Code** و**Copilot** و**Windsurf** و**ChatGPT**) تكتب كوداً عربياً صحيح الاتجاه RTL من أول مرة — بدل الأخطاء المعتادة: خصائص CSS فيزيائية تنكسر عند عكس الاتجاه، أرقام هواتف مشوّهة داخل الجمل العربية، وخطوط عربية مكسّرة بـ `letter-spacing`.

كل الحزم مولّدة من ملف قواعد واحد هو المصدر الوحيد للحقيقة: [`rules/arabic-rtl.md`](rules/arabic-rtl.md).

## جرّبها الآن

افتح [صفحة العرض التفاعلية](demo/index.html): تصفح القواعد حسب الموضوع، انسخ حزمة أداتك بضغطة واحدة، قارن أمثلة «قبل / بعد»، وراجع واجهتك بقائمة المراجعة التفاعلية.

## الاستخدام السريع

| الأداة | أين تضع الحزمة |
|---|---|
| Cursor | انسخ `.cursor/rules/arabic-rtl.mdc` إلى مشروعك |
| Claude Code | الصق `dist/claude/CLAUDE-arabic.md` داخل `CLAUDE.md` |
| Copilot | انسخ `dist/copilot/muse-instructions.md` إلى `.github/` |
| الوكلاء (AGENTS.md) | الصق `dist/agents/AGENTS-arabic.md` داخل `AGENTS.md` |
| ChatGPT | الصق `dist/chatgpt/custom-instructions.txt` في التعليمات المخصصة |

## ماذا تغطي القواعد؟

اثنا عشر قسماً، كل قاعدة بصيغة أمر واضح مع مثال كود:

1. **الاتجاه واللغة** — `dir`/`lang` على `<html>` وتبديل اللغة في SPA.
2. **خصائص CSS المنطقية** — جدول كامل فيزيائي ← منطقي مع مكافئات Tailwind.
3. **عزل Bidi** — هواتف وبريد وأكواد داخل النص العربي بـ `<bdi>` و`unicode-bidi: isolate`.
4. **الطباعة العربية** — خطوط، أحجام (جسم 16، واجهة 13–14، عناوين ≤ 40)، ارتفاع سطر ≥ 1.7، ومنع `letter-spacing`.
5. **الأرقام والتواريخ والعملات** — `Intl` بـ `ar-SA`/`ar-EG`، تقويم أم القرى، وأرقام جدولية.
6. **الأيقونات** — قائمة ما يُعكس وما لا يُعكس أبداً.
7. **النماذج** — حقول هاتف وبريد LTR داخل نماذج عربية.
8. **الجداول والرسوم** — اتجاه الأعمدة والمحاور وأشرطة التقدم.
9. **التنقل** — مسارات، خطوات تقدم، أدراج، وترقيم صفحات.
10. **الصور والوسائط** — لا نص داخل الصور، ومشغلات تبقى LTR داخلياً.
11. **إمكانية الوصول** — ترتيب تركيز يتبع البصر، تسميات عربية، تباين AA.
12. **الاختبار** — اختبار الانعكاس والفحص الآلي للخصائص الفيزيائية.

## المحتويات

- [`rules/arabic-rtl.md`](rules/arabic-rtl.md) — ملف القواعد الرئيسي (المصدر الوحيد للحقيقة).
- `build.mjs` — سكربت توليد حزم الأدوات وبيانات صفحة العرض من المصدر.
- [`examples/before-after/`](examples/before-after/) — خمسة أزواج: مخرجات مكسورة ونسختها المصلحة (تنقل، بطاقة منتج، نموذج، جدول، عرض هاتف).
- [`checklist.md`](checklist.md) — قائمة مراجعة RTL من 51 بنداً في 8 مجموعات.
- [`snippets/arabic-rtl.code-snippets`](snippets/arabic-rtl.code-snippets) — 8 قصاصات VS Code (هيكل صفحة، هاتف معزول، عملة، تاريخ هجري…).
- [`demo/`](demo/) — صفحة العرض التفاعلية.

## البناء والاختبار

```bash
node build.mjs   # توليد كل الحزم من rules/arabic-rtl.md
node --test      # تشغيل الاختبارات
```

الاختبارات تتحقق من أن البناء يعيد إنتاج الملفات بايتاً ببايت، وأن كل أقسام القواعد حاضرة في كل حزمة، وأن أمثلة «بعد» خالية من الخصائص الفيزيائية، وأن القصاصات والقائمة سليمة.

## المساهمة

عدّل `rules/arabic-rtl.md` فقط، ثم شغّل `node build.mjs` و`node --test`. لا تحرّر الملفات المولّدة يدوياً — تحمل ترويسة «Generated from rules/arabic-rtl.md».

## الرخصة

[MIT](LICENSE) © 2026 شركة رؤية — استخدمها بحرية في مشاريعك التجارية والشخصية.

</div>

---

## English summary

**Roeia AI Arabic Rules** is a set of copy-ready rule packs that make AI coding tools (Cursor, Claude Code, Copilot, Windsurf, ChatGPT) produce correct Arabic RTL code the first time. One master file — [`rules/arabic-rtl.md`](rules/arabic-rtl.md) — covers 12 topics: direction/language, CSS logical properties (with a Tailwind mapping table), bidi isolation for phones/emails/code, Arabic typography scale, numbers/dates/currency via `Intl`, icon mirroring lists, forms, tables & charts, navigation, media, accessibility, and testing. `node build.mjs` generates per-tool packs (`.cursor/rules/arabic-rtl.mdc`, Claude, Copilot, AGENTS.md snippets, and a ≤1500-char ChatGPT version). The repo also ships 5 before/after HTML examples, a 51-item RTL review checklist, 8 VS Code snippets, an interactive demo page, and a `node --test` suite (build reproducibility, section coverage, RTL lint on examples). MIT © 2026 Roeia.
