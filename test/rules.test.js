// Roeia AI Arabic Rules — test suite (node --test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const master = read('rules/arabic-rtl.md');
const headings = [...master.matchAll(/^##\s+(\d+)\.\s+(.+)$/gm)].map((m) => ({
  num: Number(m[1]),
  full: `## ${m[1]}. ${m[2].trim()}`,
  titleAr: m[2].trim().split('—')[0].trim(),
}));

const GENERATED = [
  '.cursor/rules/arabic-rtl.mdc',
  'dist/claude/CLAUDE-arabic.md',
  'dist/copilot/muse-instructions.md',
  'dist/agents/AGENTS-arabic.md',
  'dist/chatgpt/custom-instructions.txt',
  'demo/rules-data.js',
  'demo/packs-data.js',
  'demo/examples-data.js',
  'demo/checklist-data.js',
];

// ---------- master structure ----------
test('master rules file has 12 numbered sections', () => {
  assert.equal(headings.length, 12);
  assert.deepEqual(headings.map((h) => h.num), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('every master section contains at least one code example', () => {
  const parts = master.split(/^##\s+\d+\./m).slice(1);
  assert.equal(parts.length, 12);
  parts.forEach((part, i) => {
    assert.match(part, /```/, `section ${i + 1} has no code block`);
    assert.match(part, /^- /m, `section ${i + 1} has no rule bullets`);
  });
});

// ---------- build reproducibility ----------
test('build regenerates byte-identical outputs', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'roeia-rules-'));
  execFileSync('node', [join(root, 'build.mjs'), tmp], { stdio: 'pipe' });
  for (const rel of GENERATED) {
    const fresh = readFileSync(join(tmp, rel), 'utf8');
    const committed = read(rel);
    assert.equal(fresh, committed, `${rel} differs from a fresh build — run: node build.mjs`);
  }
});

test('generated packs carry the generated-from header', () => {
  for (const rel of GENERATED.slice(0, 4)) {
    assert.match(read(rel), /Generated from rules\/arabic-rtl\.md — do not edit directly/, rel);
  }
});

test('cursor pack has frontmatter with globs', () => {
  const mdc = read('.cursor/rules/arabic-rtl.mdc');
  assert.match(mdc, /^---\n/);
  assert.match(mdc, /globs:/);
  assert.match(mdc, /description:/);
});

// ---------- section coverage in packs ----------
test('every master section heading appears in each full pack', () => {
  for (const rel of GENERATED.slice(0, 4)) {
    const text = read(rel);
    for (const h of headings) {
      assert.ok(text.includes(h.full), `${rel} is missing heading: ${h.full}`);
    }
  }
});

test('chatgpt condensed pack maps all 12 sections within 1500 chars', () => {
  const text = read('dist/chatgpt/custom-instructions.txt');
  assert.ok(text.length <= 1500, `chatgpt pack is ${text.length} chars (max 1500)`);
  for (let n = 1; n <= 12; n++) {
    assert.match(text, new RegExp(`^${n} `, 'm'), `chatgpt pack missing condensed line for section ${n}`);
  }
  // spot-check condensed mapping keywords per section
  const keywords = ['Direction', 'Logical CSS', 'Bidi', 'Typography', 'Numbers', 'Icons', 'Forms', 'Tables', 'Navigation', 'Media', 'A11y', 'Test'];
  keywords.forEach((kw) => assert.ok(text.includes(kw), `chatgpt pack missing keyword: ${kw}`));
});

// ---------- examples RTL lint ----------
const EXAMPLES = ['navbar', 'product-card', 'form', 'table', 'phone-display'];

// Strip CSS rules that target dir="ltr" fields — physical props are legal there.
function stripLtrRules(html) {
  return html.replace(/[^{}]*\[dir="ltr"\][^{}]*\{[^}]*\}/g, '');
}

test('all 5 before/after example pairs exist', () => {
  for (const name of EXAMPLES) {
    assert.ok(existsSync(join(root, 'examples', 'before-after', `${name}-before.html`)), `${name}-before.html`);
    assert.ok(existsSync(join(root, 'examples', 'before-after', `${name}-after.html`)), `${name}-after.html`);
  }
});

test('after-examples use no physical layout properties', () => {
  const physical = [
    /margin-left\s*:/i,
    /margin-right\s*:/i,
    /padding-left\s*:/i,
    /padding-right\s*:/i,
    /border-left\s*:/i,
    /border-right\s*:/i,
    /(^|[;{\s])left\s*:/i,
    /(^|[;{\s])right\s*:/i,
    /text-align\s*:\s*(left|right)/i,
    /float\s*:\s*(left|right)/i,
  ];
  for (const name of EXAMPLES) {
    const html = stripLtrRules(read(`examples/before-after/${name}-after.html`));
    for (const re of physical) {
      assert.doesNotMatch(html, re, `${name}-after.html matches physical pattern ${re}`);
    }
  }
});

test('after-examples declare dir=rtl and lang=ar', () => {
  for (const name of EXAMPLES) {
    const html = read(`examples/before-after/${name}-after.html`);
    assert.match(html, /<html lang="ar[^"]*" dir="rtl">/, `${name}-after.html`);
  }
});

test('phone-display after-example has bidi isolation', () => {
  const html = read('examples/before-after/phone-display-after.html');
  assert.match(html, /<bdi dir="ltr"/);
  assert.match(html, /unicode-bidi:\s*isolate/);
  assert.match(html, /\+966 50 123 4567/);
});

test('form after-example keeps phone/email inputs LTR', () => {
  const html = read('examples/before-after/form-after.html');
  assert.match(html, /type="tel" dir="ltr" inputmode="tel"/);
  assert.match(html, /type="email" dir="ltr"/);
});

// ---------- snippets ----------
test('snippets file is valid JSON with at least 5 snippets', () => {
  const snippets = JSON.parse(read('snippets/arabic-rtl.code-snippets'));
  const names = Object.keys(snippets);
  assert.ok(names.length >= 5, `only ${names.length} snippets`);
  for (const name of names) {
    assert.ok(snippets[name].prefix, `${name} missing prefix`);
    assert.ok(Array.isArray(snippets[name].body) && snippets[name].body.length > 0, `${name} missing body`);
  }
  const prefixes = names.map((n) => snippets[n].prefix);
  for (const expected of ['rtl-page', 'rtl-phone', 'rtl-currency', 'rtl-hijri', 'rtl-logical']) {
    assert.ok(prefixes.includes(expected), `missing snippet prefix: ${expected}`);
  }
});

// ---------- checklist ----------
test('checklist has at least 40 checkbox items in 8 groups', () => {
  const md = read('checklist.md');
  const items = md.match(/^- \[ \] /gm) || [];
  assert.ok(items.length >= 40, `only ${items.length} checklist items`);
  const groups = md.match(/^## /gm) || [];
  assert.equal(groups.length, 8);
  for (const g of ['الاتجاه', 'النصوص', 'الأرقام', 'الأيقونات', 'النماذج', 'الجداول', 'الوصولية', 'الاختبار']) {
    assert.ok(md.includes(`## ${g}`), `missing checklist group: ${g}`);
  }
});

// ---------- demo data integrity ----------
test('demo rules-data.js mirrors the master sections', () => {
  const src = read('demo/rules-data.js');
  const data = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
  assert.equal(data.length, 12);
  data.forEach((s, i) => {
    assert.equal(s.num, headings[i].num);
    assert.equal(s.titleAr, headings[i].titleAr);
    assert.ok(s.rules.length >= 3, `section ${s.num} has too few rules in demo data`);
    assert.ok(s.summary.length > 0, `section ${s.num} missing summary`);
  });
});

test('demo packs-data.js embeds all 5 tool packs', () => {
  const src = read('demo/packs-data.js');
  for (const key of ['cursor', 'claude', 'copilot', 'agents', 'chatgpt']) {
    assert.ok(src.includes(`"${key}"`), `packs-data missing ${key}`);
  }
  assert.ok(src.includes('Generated from rules/arabic-rtl.md'));
});
