// Roeia AI Arabic Rules — demo app (rules browser, packs, before/after, checklist)
(function () {
  'use strict';

  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 120px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    // Safety: never leave content hidden if the observer misses an element.
    setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }, 2500);
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Rules browser ---------- */
  var rules = window.RULES_DATA || [];
  var topicTabs = document.getElementById('topic-tabs');
  var rulesGrid = document.getElementById('rules-grid');
  var rulesCount = document.getElementById('rules-count');
  var activeTopic = 'all';

  function shortTitle(s) {
    // Short pill label: first words of the Arabic title
    return s.titleAr;
  }

  function renderTopicTabs() {
    var html = '<button type="button" role="tab" class="pill-tab' + (activeTopic === 'all' ? ' is-active' : '') + '" data-topic="all" aria-selected="' + (activeTopic === 'all') + '">كل المواضيع</button>';
    rules.forEach(function (s) {
      var active = activeTopic === String(s.num);
      html += '<button type="button" role="tab" class="pill-tab' + (active ? ' is-active' : '') + '" data-topic="' + s.num + '" aria-selected="' + active + '">' + esc(shortTitle(s)) + '</button>';
    });
    topicTabs.innerHTML = html;
    topicTabs.querySelectorAll('[data-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTopic = btn.getAttribute('data-topic');
        renderTopicTabs();
        renderRules();
      });
    });
  }

  function renderRules() {
    var visible = rules.filter(function (s) { return activeTopic === 'all' || String(s.num) === activeTopic; });
    rulesGrid.innerHTML = visible.map(function (s) {
      var items = s.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
      var code = s.code ? '<div class="rule-code"><pre dir="ltr"><code>' + esc(s.code) + '</code></pre></div>' : '';
      return '<article class="rule-card" data-rule-num="' + s.num + '">' +
        '<div class="rule-head"><span class="rule-num" aria-hidden="true">' + s.num + '</span>' +
        '<h3>' + esc(s.titleAr) + '<small dir="ltr">' + esc(s.titleEn) + '</small></h3></div>' +
        '<p class="rule-summary">' + esc(s.summary) + '</p>' +
        '<ul class="rule-list">' + items + '</ul>' + code + '</article>';
    }).join('');
    rulesCount.textContent = activeTopic === 'all'
      ? 'تعرض الآن: كل المواضيع (' + rules.length + ')'
      : 'تعرض الآن: موضوع واحد من ' + rules.length;
  }

  renderTopicTabs();
  renderRules();

  /* ---------- Copy helper (clipboard API + fallback) ---------- */
  function copyText(text, btn) {
    window.__lastCopied = text;
    function done() {
      var original = btn.textContent;
      btn.textContent = 'تم النسخ ✓';
      btn.classList.add('is-copied');
      btn.setAttribute('data-copied', 'true');
      setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove('is-copied');
        btn.removeAttribute('data-copied');
      }, 2200);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
      document.body.removeChild(ta);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Tool packs ---------- */
  var packs = window.PACKS_DATA || {};
  var packHints = {
    cursor: 'ضع هذا النص في ملف .cursor/rules/arabic-rtl.mdc داخل مشروعك، وستطبّق Cursor القواعد تلقائياً على ملفات الواجهة.',
    claude: 'الصق هذا النص داخل ملف CLAUDE.md في جذر مشروعك، وسيقرأه Claude Code في كل جلسة.',
    copilot: 'ضع هذا النص في ملف .github/muse-instructions.md داخل مستودعك، وسيطبّقه Copilot على اقتراحاته.',
    agents: 'الصق هذا النص داخل ملف AGENTS.md في جذر مشروعك، وستلتزم به كل الوكلاء المتوافقة.',
    chatgpt: 'الصق هذا النص المختصر في «التعليمات المخصصة» (Custom Instructions) في ChatGPT — أقل من 1500 حرف.'
  };
  var packTabs = document.getElementById('pack-tabs');
  var packFile = document.getElementById('pack-file');
  var packText = document.getElementById('pack-text');
  var packHint = document.getElementById('pack-hint');
  var packCopy = document.getElementById('pack-copy');
  var activePack = 'cursor';

  function renderPack() {
    var pack = packs[activePack];
    if (!pack) return;
    packFile.textContent = pack.file;
    packText.textContent = pack.text;
    packHint.textContent = packHints[activePack] || '';
    packTabs.querySelectorAll('[data-pack]').forEach(function (btn) {
      var active = btn.getAttribute('data-pack') === activePack;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  packTabs.querySelectorAll('[data-pack]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activePack = btn.getAttribute('data-pack');
      renderPack();
    });
  });
  packCopy.addEventListener('click', function () {
    var pack = packs[activePack];
    if (pack) copyText(pack.text, packCopy);
  });
  renderPack();

  /* ---------- Before / after ---------- */
  var examples = window.EXAMPLES_DATA || {};
  var exampleTabs = document.getElementById('example-tabs');
  var baFrame = document.getElementById('ba-frame');
  var baStatus = document.getElementById('ba-status');
  var beforeBtn = document.getElementById('ba-before-btn');
  var afterBtn = document.getElementById('ba-after-btn');
  var activeExample = Object.keys(examples)[0] || 'navbar';
  var activeSide = 'before';

  function renderExampleTabs() {
    exampleTabs.innerHTML = Object.keys(examples).map(function (key) {
      var active = key === activeExample;
      return '<button type="button" role="tab" class="pill-tab' + (active ? ' is-active' : '') + '" data-example="' + key + '" aria-selected="' + active + '">' + esc(examples[key].label) + '</button>';
    }).join('');
    exampleTabs.querySelectorAll('[data-example]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeExample = btn.getAttribute('data-example');
        renderExampleTabs();
        renderExample();
      });
    });
  }

  function renderExample() {
    var ex = examples[activeExample];
    if (!ex) return;
    baFrame.srcdoc = activeSide === 'before' ? ex.before : ex.after;
    baFrame.title = 'معاينة مثال ' + ex.label + ' — ' + (activeSide === 'before' ? 'قبل الإصلاح' : 'بعد الإصلاح');
    beforeBtn.className = activeSide === 'before' ? 'is-active-before' : '';
    afterBtn.className = activeSide === 'after' ? 'is-active-after' : '';
    beforeBtn.setAttribute('aria-pressed', String(activeSide === 'before'));
    afterBtn.setAttribute('aria-pressed', String(activeSide === 'after'));
    baStatus.className = 'ba-status ' + (activeSide === 'before' ? 'is-before' : 'is-after');
    baStatus.textContent = activeSide === 'before'
      ? 'تعرض الآن: «قبل» — مخرجات ذكاء اصطناعي مكسورة لمثال ' + ex.label + '. اضغط «بعد» لترى الإصلاح.'
      : 'تعرض الآن: «بعد» — نفس المثال بعد تطبيق قواعد RTL. قارن الاتجاه والمحاذاة والأرقام.';
    baFrame.setAttribute('data-side', activeSide);
    baFrame.setAttribute('data-example', activeExample);
  }

  beforeBtn.addEventListener('click', function () { activeSide = 'before'; renderExample(); });
  afterBtn.addEventListener('click', function () { activeSide = 'after'; renderExample(); });
  renderExampleTabs();
  renderExample();

  /* ---------- Interactive checklist ---------- */
  var groups = window.CHECKLIST_DATA || [];
  var checklistWrap = document.getElementById('checklist-groups');
  var progressFill = document.getElementById('progress-fill');
  var progressBar = document.getElementById('progress-bar');
  var progressText = document.getElementById('progress-text');
  var checked = {}; // in-memory state: "groupIndex:itemIndex" -> true
  var totalItems = groups.reduce(function (n, g) { return n + g.items.length; }, 0);

  function renderChecklist() {
    checklistWrap.innerHTML = groups.map(function (g, gi) {
      var items = g.items.map(function (item, ii) {
        var id = 'check-' + gi + '-' + ii;
        var isChecked = !!checked[gi + ':' + ii];
        return '<label class="check-item' + (isChecked ? ' is-done' : '') + '" for="' + id + '">' +
          '<input type="checkbox" id="' + id + '" data-group="' + gi + '" data-item="' + ii + '"' + (isChecked ? ' checked' : '') + '>' +
          '<span>' + esc(item) + '</span></label>';
      }).join('');
      return '<div class="checklist-group"><h3>' + esc(g.title) + '</h3>' + items + '</div>';
    }).join('');
    checklistWrap.querySelectorAll('input[type="checkbox"]').forEach(function (box) {
      box.addEventListener('change', function () {
        var key = box.getAttribute('data-group') + ':' + box.getAttribute('data-item');
        if (box.checked) checked[key] = true; else delete checked[key];
        box.closest('.check-item').classList.toggle('is-done', box.checked);
        updateProgress();
      });
    });
    updateProgress();
  }

  function updateProgress() {
    var done = Object.keys(checked).length;
    var pct = totalItems === 0 ? 0 : Math.round((done / totalItems) * 100);
    progressFill.style.width = pct + '%';
    progressBar.setAttribute('aria-valuenow', String(pct));
    progressText.textContent = done + ' من ' + totalItems + ' (' + pct + '٪)';
    progressText.setAttribute('data-done', String(done));
    progressText.setAttribute('data-total', String(totalItems));
  }

  document.getElementById('checklist-reset').addEventListener('click', function () {
    checked = {};
    renderChecklist();
  });

  renderChecklist();
})();
