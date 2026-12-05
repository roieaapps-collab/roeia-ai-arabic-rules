#!/usr/bin/env node
// Roeia AI Arabic Rules — build script.
// Generates per-tool rule packs + demo data from rules/arabic-rtl.md (single source of truth).
// Usage: node build.mjs [outDir]   (outDir defaults to the project root)

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2] ? resolve(process.argv[2]) : root;

const HEADER = '<!-- Generated from rules/arabic-rtl.md — do not edit directly. Run: node build.mjs -->';

// ---------- read master ----------
const master = readFileSync(join(root, 'rules', 'arabic-rtl.md'), 'utf8');

// ---------- parse sections ----------
function parseSections(md) {
  const lines = md.split('\n');
  const sections = [];
  let current = null;
  for (const line of lines) {
    const m = line.match(/^##\s+(\d+)\.\s+(.+)$/);
    if (m) {
      if (current) sections.push(current);
      const full = m[2].trim();
      const [ar, en] = full.split('—').map((s) => s.trim());
      current = { num: Number(m[1]), heading: `## ${m[1]}. ${full}`, titleAr: ar, titleEn: en || '', bodyLines: [] };
    } else if (current) {
      current.bodyLines.push(line);
    }
  }
  if (current) sections.push(current);
  for (const s of sections) {
    s.body = s.bodyLines.join('\n').trim();
    // summary = first bullet line, stripped of markdown emphasis
    const firstBullet = s.bodyLines.find((l) => l.trim().startsWith('- '));
    s.summary = firstBullet
      ? firstBullet.trim().replace(/^-\s+/, '').replace(/\*\*/g, '').replace(/`/g, '')
      : '';
    // rules = all bullet lines (plain text)
    s.rules = s.bodyLines
      .filter((l) => l.trim().startsWith('- '))
      .map((l) => l.trim().replace(/^-\s+/, '').replace(/\*\*/g, '').replace(/`/g, ''));
    // first code block (for demo display)
    const codeMatch = s.body.match(/```(\w*)\n([\s\S]*?)```/);
    s.code = codeMatch ? codeMatch[2].trim() : '';
    s.codeLang = codeMatch ? codeMatch[1] : '';
  }
  return sections;
}

const sections = parseSections(master);
if (sections.length !== 12) {
  console.error(`Expected 12 rule sections, found ${sections.length}`);
  process.exit(1);
}

function write(relPath, content) {
  const full = join(outDir, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content.endsWith('\n') ? content : content + '\n', 'utf8');
  return content;
}

// ---------- 1. Cursor (.mdc with frontmatter) ----------
const cursor = `---
description: Arabic RTL rules — produce correct Arabic right-to-left code first time (Roeia AI Arabic Rules)
globs: ["**/*.html", "**/*.css", "**/*.scss", "**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx", "**/*.vue", "**/*.php"]
alwaysApply: false
---

${HEADER}

${master.trim()}
`;
write('.cursor/rules/arabic-rtl.mdc', cursor);

// ---------- 2. Claude (CLAUDE.md snippet) ----------
const claude = `${HEADER}

# Arabic RTL Rules (Roeia AI Arabic Rules)

Follow these rules whenever you write or edit Arabic / RTL user interfaces. They override generic LTR habits.

${master.trim()}
`;
write('dist/claude/CLAUDE-arabic.md', claude);

// ---------- 3. Copilot ----------
const copilot = `${HEADER}

# Arabic RTL Instructions (Roeia AI Arabic Rules)

When generating code for Arabic interfaces, apply every rule below. Prefer CSS logical properties, isolate Latin values with bidi markup, and format numbers/dates/currency with Intl.

${master.trim()}
`;
write('dist/copilot/muse-instructions.md', copilot);

// ---------- 4. AGENTS.md snippet ----------
const agents = `${HEADER}

# Arabic RTL Rules for Agents (Roeia AI Arabic Rules)

These rules are binding for any agent writing Arabic UI code in this repository.

${master.trim()}
`;
write('dist/agents/AGENTS-arabic.md', agents);

// ---------- 5. ChatGPT custom instructions (condensed, ≤1500 chars) ----------
const condensedLines = [
  'Arabic RTL rules (Roeia). Always:',
  '1 Direction: <html lang="ar" dir="rtl">; update both on locale switch.',
  '2 Logical CSS only: margin-inline-start/end, padding-inline-*, inset-inline-*, text-align:start/end; Tailwind ms/me/ps/pe/start/end. Never margin-left/right for layout.',
  '3 Bidi: wrap phones/emails/codes/order IDs in <bdi dir="ltr">; CSS unicode-bidi:isolate.',
  '4 Typography: IBM Plex Sans Arabic/Cairo; body 16px, UI 13–14px, headings ≤40px, line-height ≥1.7; never letter-spacing on Arabic.',
  '5 Numbers: Intl.NumberFormat/DateTimeFormat ar-SA/ar-EG; tabular-nums in tables; one digit system per product.',
  '6 Icons: mirror arrows/back/forward/progress only; never mirror play, clock, logos, checkmarks.',
  '7 Forms: labels RTL; phone/email/URL inputs dir=ltr, text-align:left, proper inputmode.',
  '8 Tables/charts: first column at right; numeric columns end-aligned; progress fills right→left; charts rtl:true.',
  '9 Navigation: logo at start, actions at end; breadcrumbs right→left with mirrored separators; drawer from start.',
  '10 Media: no text baked in images; never mirror images with text/logos; video players stay LTR inside.',
  '11 A11y: focus order follows visual RTL; Arabic aria-labels; visible :focus-visible; contrast ≥4.5:1; targets ≥44px.',
  '12 Test: flip dir rtl/ltr, mixed AR+EN+numbers sentence, 390px + 1280px, grep for physical CSS props.',
];
let chatgpt = condensedLines.join('\n');
if (chatgpt.length > 1500) {
  console.error(`ChatGPT instructions too long: ${chatgpt.length} chars (max 1500)`);
  process.exit(1);
}
write('dist/chatgpt/custom-instructions.txt', chatgpt);

// ---------- 6. Demo data: rules ----------
const rulesData = sections.map((s) => ({
  num: s.num,
  titleAr: s.titleAr,
  titleEn: s.titleEn,
  summary: s.summary,
  rules: s.rules,
  code: s.code,
  codeLang: s.codeLang,
}));
write(
  'demo/rules-data.js',
  `// Generated from rules/arabic-rtl.md — do not edit directly. Run: node build.mjs\nwindow.RULES_DATA = ${JSON.stringify(rulesData, null, 2)};\n`
);

// ---------- 7. Demo data: tool packs (embedded generated text) ----------
const packs = {
  cursor: { label: 'Cursor', file: '.cursor/rules/arabic-rtl.mdc', text: cursor },
  claude: { label: 'Claude Code', file: 'CLAUDE.md (snippet)', text: claude },
  copilot: { label: 'Copilot', file: '.github/muse-instructions.md', text: copilot },
  agents: { label: 'AGENTS.md', file: 'AGENTS.md (snippet)', text: agents },
  chatgpt: { label: 'ChatGPT', file: 'Custom Instructions', text: chatgpt },
};
write(
  'demo/packs-data.js',
  `// Generated from rules/arabic-rtl.md — do not edit directly. Run: node build.mjs\nwindow.PACKS_DATA = ${JSON.stringify(packs, null, 2)};\n`
);

// ---------- 8. Demo data: before/after examples ----------
const exampleNames = ['navbar', 'product-card', 'form', 'table', 'phone-display'];
const exampleLabels = {
  navbar: 'شريط التنقل',
  'product-card': 'بطاقة منتج',
  form: 'نموذج',
  table: 'جدول',
  'phone-display': 'عرض رقم الهاتف',
};
const examples = {};
for (const name of exampleNames) {
  const beforePath = join(root, 'examples', 'before-after', `${name}-before.html`);
  const afterPath = join(root, 'examples', 'before-after', `${name}-after.html`);
  if (!existsSync(beforePath) || !existsSync(afterPath)) {
    console.error(`Missing example pair: ${name}`);
    process.exit(1);
  }
  examples[name] = {
    label: exampleLabels[name],
    before: readFileSync(beforePath, 'utf8'),
    after: readFileSync(afterPath, 'utf8'),
  };
}
write(
  'demo/examples-data.js',
  `// Generated from examples/before-after — do not edit directly. Run: node build.mjs\nwindow.EXAMPLES_DATA = ${JSON.stringify(examples, null, 2)};\n`
);

// ---------- 9. Demo data: checklist ----------
const checklistMd = readFileSync(join(root, 'checklist.md'), 'utf8');
const checklistGroups = [];
{
  let group = null;
  for (const line of checklistMd.split('\n')) {
    const g = line.match(/^##\s+(.+)$/);
    const item = line.match(/^-\s+\[\s\]\s+(.+)$/);
    if (g) {
      group = { title: g[1].trim(), items: [] };
      checklistGroups.push(group);
    } else if (item && group) {
      group.items.push(item[1].trim());
    }
  }
}
write(
  'demo/checklist-data.js',
  `// Generated from checklist.md — do not edit directly. Run: node build.mjs\nwindow.CHECKLIST_DATA = ${JSON.stringify(checklistGroups, null, 2)};\n`
);

console.log(`Build OK → ${outDir}`);
console.log(`  sections: ${sections.length}, chatgpt: ${chatgpt.length} chars, checklist items: ${checklistGroups.reduce((n, g) => n + g.items.length, 0)}`);
