(function () {
  'use strict';

  var STORAGE_THEME = 'cypress_qa_kit_theme';
  var STORAGE_COMPLETED = 'cypress_qa_kit_completed';
  var STORAGE_ACTIVE_MODULE = 'cypress_qa_kit_active_module';
  var STORAGE_QUIZ_ANSWERS = 'cypress_qa_kit_quiz_answers';

  var modules = (window.COURSE_MODULES || []).slice().sort(function (a, b) {
    return String(a.number).localeCompare(String(b.number));
  });
  var quizzes = window.COURSE_QUIZZES || {};
  var presets = window.JS_PRESETS || [];

  var state = {
    activeModuleId: modules.length ? modules[0].id : null,
    completedIds: loadCompleted(),
    mode: 'reader',
    quizAnswers: loadQuizAnswers(),
    searchQuery: ''
  };

  function safeStorageGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  function loadCompleted() {
    try {
      var raw = safeStorageGet(STORAGE_COMPLETED, '[]');
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCompleted() {
    safeStorageSet(STORAGE_COMPLETED, JSON.stringify(state.completedIds));
  }

  function loadQuizAnswers() {
    try {
      var raw = safeStorageGet(STORAGE_QUIZ_ANSWERS, '{}');
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveQuizAnswers() {
    safeStorageSet(STORAGE_QUIZ_ANSWERS, JSON.stringify(state.quizAnswers));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function $(id) {
    return document.getElementById(id);
  }

  // ---------- Theme ----------
  function initTheme() {
    var saved = safeStorageGet(STORAGE_THEME, 'light');
    applyTheme(saved === 'dark' ? 'dark' : 'light');

    $('theme-toggle-btn').addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('theme-icon').textContent = theme === 'dark' ? '☀️' : '🌙';
    safeStorageSet(STORAGE_THEME, theme);
  }

  // ---------- Mode Tabs ----------
  function initModeTabs() {
    var tabs = document.querySelectorAll('.mode-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchMode(tab.getAttribute('data-mode'));
      });
    });
  }

  function switchMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.mode-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-mode') === mode);
    });
    $('view-reader').classList.toggle('hidden', mode !== 'reader');
    $('view-sandbox').classList.toggle('hidden', mode !== 'sandbox');
    $('view-simulator').classList.toggle('hidden', mode !== 'simulator');
    closeSidebarDrawer();
  }

  // ---------- Mobile Sidebar Drawer ----------
  function initDrawer() {
    $('menu-toggle-btn').addEventListener('click', openSidebarDrawer);
    $('sidebar-close-btn').addEventListener('click', closeSidebarDrawer);
    $('sidebar-backdrop').addEventListener('click', closeSidebarDrawer);
  }

  function openSidebarDrawer() {
    $('sidebar').classList.add('open');
    $('sidebar-backdrop').classList.remove('hidden');
    $('menu-toggle-btn').setAttribute('aria-expanded', 'true');
  }

  function closeSidebarDrawer() {
    $('sidebar').classList.remove('open');
    $('sidebar-backdrop').classList.add('hidden');
    $('menu-toggle-btn').setAttribute('aria-expanded', 'false');
  }

  // ---------- Sidebar & Progress ----------
  function renderSidebar() {
    var list = $('module-list');
    list.innerHTML = '';

    modules.forEach(function (mod) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'module-item-btn';
      if (mod.id === state.activeModuleId) btn.classList.add('active');
      if (state.completedIds.indexOf(mod.id) !== -1) btn.classList.add('completed');

      btn.innerHTML =
        '<span class="module-num">' + escapeHtml(mod.number) + '</span>' +
        '<span class="module-info">' +
          '<span class="module-title">' + escapeHtml(mod.title) + '</span>' +
          '<span class="module-meta">' + escapeHtml(mod.readingTime || '') + '</span>' +
        '</span>' +
        '<span class="module-check" aria-hidden="true">✓</span>';

      btn.addEventListener('click', function () {
        selectModule(mod.id);
        switchMode('reader');
      });

      li.appendChild(btn);
      list.appendChild(li);
    });

    updateProgressUI();
  }

  function updateProgressUI() {
    var total = modules.length;
    var done = state.completedIds.filter(function (id) {
      return modules.some(function (m) { return m.id === id; });
    }).length;
    var pct = total > 0 ? Math.round((done / total) * 100) : 0;

    $('progress-text').textContent = done + ' / ' + total + ' уроков';
    $('progress-fill').style.width = pct + '%';
  }

  function initProgressControls() {
    $('toggle-complete-btn').addEventListener('click', function () {
      if (!state.activeModuleId) return;
      var idx = state.completedIds.indexOf(state.activeModuleId);
      if (idx === -1) {
        state.completedIds.push(state.activeModuleId);
      } else {
        state.completedIds.splice(idx, 1);
      }
      saveCompleted();
      renderSidebar();
      updateCompleteButton();
    });

    $('reset-progress-btn').addEventListener('click', function () {
      state.completedIds = [];
      state.quizAnswers = {};
      saveCompleted();
      saveQuizAnswers();
      renderSidebar();
      updateCompleteButton();
      renderQuiz(state.activeModuleId);
    });
  }

  function updateCompleteButton() {
    var btn = $('toggle-complete-btn');
    var isDone = state.completedIds.indexOf(state.activeModuleId) !== -1;
    btn.classList.toggle('completed', isDone);
    $('complete-icon').textContent = isDone ? '✓' : '○';
    $('complete-label').textContent = isDone ? 'Урок пройден' : 'Отметить урок пройденным';
  }

  // ---------- Lesson Reader ----------
  function selectModule(moduleId, highlightTerm) {
    var idx = modules.findIndex(function (m) { return m.id === moduleId; });
    if (idx === -1) return;

    state.activeModuleId = moduleId;
    safeStorageSet(STORAGE_ACTIVE_MODULE, moduleId);

    var mod = modules[idx];
    $('reader-empty').classList.add('hidden');
    $('lesson-article').classList.remove('hidden');

    $('lesson-number').textContent = 'Модуль ' + mod.number;
    $('lesson-reading-time').textContent = mod.readingTime || '';
    $('lesson-title').textContent = mod.title;
    $('lesson-subtitle').textContent = mod.subtitle || '';

    var contentEl = $('lesson-content');
    contentEl.innerHTML = mod.html || '';

    enhanceCodeBlocks(contentEl);
    enhanceImages(contentEl);

    if (highlightTerm) {
      highlightAndScroll(contentEl, highlightTerm);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    renderQuiz(mod.id);
    updateCompleteButton();
    renderSidebar();

    var prevBtn = $('prev-lesson-btn');
    var nextBtn = $('next-lesson-btn');
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === modules.length - 1;
    prevBtn.onclick = function () {
      if (idx > 0) selectModule(modules[idx - 1].id);
    };
    nextBtn.onclick = function () {
      if (idx < modules.length - 1) selectModule(modules[idx + 1].id);
    };

    closeSidebarDrawer();
  }

  // ---------- Code Block Enhancement (Copy + Lightweight Highlighting) ----------
  function enhanceCodeBlocks(container) {
    var pres = container.querySelectorAll('pre');
    pres.forEach(function (pre) {
      if (pre.parentElement && pre.parentElement.classList.contains('code-block-wrap')) return;
      var codeEl = pre.querySelector('code');
      if (!codeEl) return;

      var rawCode = codeEl.textContent || '';
      var langClass = Array.prototype.find.call(codeEl.classList, function (c) {
        return c.indexOf('language-') === 0;
      }) || '';
      var lang = langClass.replace('language-', '') || 'text';

      codeEl.innerHTML = highlightCode(rawCode, lang);

      var wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';

      var header = document.createElement('div');
      header.className = 'code-block-header';

      var langLabel = document.createElement('span');
      langLabel.textContent = lang.toUpperCase();

      var actionsWrap = document.createElement('div');
      actionsWrap.className = 'code-block-actions';

      var lowerLang = lang.toLowerCase();
      var isRunnableJs = (lowerLang === 'js' || lowerLang === 'javascript') &&
        rawCode.indexOf('cy.') === -1 &&
        rawCode.indexOf('Cypress.') === -1 &&
        rawCode.indexOf('describe(') === -1 &&
        rawCode.indexOf('it(') === -1;

      if (isRunnableJs) {
        var toSandboxBtn = document.createElement('button');
        toSandboxBtn.type = 'button';
        toSandboxBtn.className = 'to-sandbox-btn';
        toSandboxBtn.textContent = 'В песочницу';
        toSandboxBtn.addEventListener('click', function () {
          switchMode('sandbox');
          $('sandbox-code').value = rawCode;
          $('preset-description').textContent = 'Пример из урока';
          runSandboxCode(rawCode, $('sandbox-output'));
        });
        actionsWrap.appendChild(toSandboxBtn);
      }

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-code-btn';
      copyBtn.textContent = 'Копировать';
      copyBtn.addEventListener('click', function () {
        copyToClipboard(rawCode, copyBtn);
      });
      actionsWrap.appendChild(copyBtn);

      header.appendChild(langLabel);
      header.appendChild(actionsWrap);

      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(header);
      wrap.appendChild(pre);
    });
  }

  function copyToClipboard(text, btn) {
    function markCopied() {
      var old = btn.textContent;
      btn.textContent = 'Скопировано!';
      setTimeout(function () {
        btn.textContent = old;
      }, 1400);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied, function () {
        fallbackCopy(text);
        markCopied();
      });
    } else {
      fallbackCopy(text);
      markCopied();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function highlightCode(raw, lang) {
    var lower = (lang || '').toLowerCase();
    if (lower !== 'js' && lower !== 'javascript' && lower !== 'json' && lower !== 'bash' && lower !== 'powershell' && lower !== 'ps1') {
      return escapeHtml(raw);
    }

    var tokenRe;
    if (lower === 'json') {
      tokenRe = /("(?:\\.|[^"\\])*")\s*:|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g;
      return replaceTokens(raw, tokenRe, function (match, key, str, kw, num) {
        if (key) return '<span class="tok-key">' + escapeHtml(key) + '</span>:';
        if (str) return '<span class="tok-string">' + escapeHtml(str) + '</span>';
        if (kw) return '<span class="tok-keyword">' + escapeHtml(kw) + '</span>';
        if (num) return '<span class="tok-number">' + escapeHtml(num) + '</span>';
        return escapeHtml(match);
      });
    }

    if (lower === 'bash' || lower === 'powershell' || lower === 'ps1') {
      tokenRe = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(npm|npx|cd|fnm|node|git|Remove-Item|Out-String|Invoke-Expression)\b/g;
      return replaceTokens(raw, tokenRe, function (match, comment, str, kw) {
        if (comment) return '<span class="tok-comment">' + escapeHtml(comment) + '</span>';
        if (str) return '<span class="tok-string">' + escapeHtml(str) + '</span>';
        if (kw) return '<span class="tok-keyword">' + escapeHtml(kw) + '</span>';
        return escapeHtml(match);
      });
    }

    // JavaScript / Cypress
    tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(cy|Cypress|describe|it|beforeEach|afterEach|expect)\b|\b(const|let|var|function|return|import|from|as|if|else|true|false|null|undefined|require|module|exports|typeof)\b|\b(\d+(?:\.\d+)?)\b/g;
    return replaceTokens(raw, tokenRe, function (match, comment, str, cySym, kw, num) {
      if (comment) return '<span class="tok-comment">' + escapeHtml(comment) + '</span>';
      if (str) return '<span class="tok-string">' + escapeHtml(str) + '</span>';
      if (cySym) return '<span class="tok-cy">' + escapeHtml(cySym) + '</span>';
      if (kw) return '<span class="tok-keyword">' + escapeHtml(kw) + '</span>';
      if (num) return '<span class="tok-number">' + escapeHtml(num) + '</span>';
      return escapeHtml(match);
    });
  }

  function replaceTokens(text, regex, formatter) {
    var out = '';
    var last = 0;
    var m;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) {
        out += escapeHtml(text.slice(last, m.index));
      }
      out += formatter.apply(null, m);
      last = regex.lastIndex;
    }
    if (last < text.length) {
      out += escapeHtml(text.slice(last));
    }
    return out;
  }

  // ---------- Image Lightbox ----------
  function initLightbox() {
    var modal = $('lightbox-modal');
    $('lightbox-close').addEventListener('click', closeLightbox);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeLightbox();
      }
    });
  }

  function enhanceImages(container) {
    var imgs = container.querySelectorAll('img');
    imgs.forEach(function (img) {
      img.addEventListener('click', function () {
        $('lightbox-img').src = img.src;
        $('lightbox-img').alt = img.alt || '';
        $('lightbox-caption').textContent = img.alt || '';
        $('lightbox-modal').classList.remove('hidden');
      });
    });
  }

  function closeLightbox() {
    $('lightbox-modal').classList.add('hidden');
    $('lightbox-img').src = '';
  }

  // ---------- Search ----------
  function stripHtml(html) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function initSearch() {
    var input = $('search-input');
    var clearBtn = $('search-clear-btn');
    var resultsBox = $('search-results');

    input.addEventListener('input', function () {
      var q = input.value.trim();
      state.searchQuery = q;
      clearBtn.classList.toggle('hidden', q.length === 0);
      if (q.length < 2) {
        resultsBox.classList.add('hidden');
        resultsBox.innerHTML = '';
        return;
      }
      renderSearchResults(q);
    });

    clearBtn.addEventListener('click', function () {
      input.value = '';
      state.searchQuery = '';
      clearBtn.classList.add('hidden');
      resultsBox.classList.add('hidden');
      resultsBox.innerHTML = '';
      clearHighlights($('lesson-content'));
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-box')) {
        resultsBox.classList.add('hidden');
      }
    });
  }

  function renderSearchResults(query) {
    var resultsBox = $('search-results');
    var lowerQ = query.toLowerCase();
    var matches = [];

    modules.forEach(function (mod) {
      var plain = stripHtml(mod.html);
      var titleMatch = mod.title.toLowerCase().indexOf(lowerQ) !== -1;
      var bodyIdx = plain.toLowerCase().indexOf(lowerQ);

      if (titleMatch || bodyIdx !== -1) {
        var snippet = '';
        if (bodyIdx !== -1) {
          var start = Math.max(0, bodyIdx - 35);
          var end = Math.min(plain.length, bodyIdx + query.length + 65);
          snippet = (start > 0 ? '...' : '') + plain.slice(start, end) + (end < plain.length ? '...' : '');
        } else {
          snippet = mod.subtitle || '';
        }
        matches.push({ mod: mod, snippet: snippet });
      }
    });

    resultsBox.innerHTML = '';
    if (!matches.length) {
      resultsBox.innerHTML = '<div class="search-result-item"><div class="search-result-snippet">Ничего не найдено</div></div>';
      resultsBox.classList.remove('hidden');
      return;
    }

    matches.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.innerHTML =
        '<div class="search-result-title">' + escapeHtml(item.mod.number + '. ' + item.mod.title) + '</div>' +
        '<div class="search-result-snippet">' + escapeHtml(item.snippet) + '</div>';
      btn.addEventListener('click', function () {
        resultsBox.classList.add('hidden');
        switchMode('reader');
        selectModule(item.mod.id, query);
      });
      resultsBox.appendChild(btn);
    });

    resultsBox.classList.remove('hidden');
  }

  function clearHighlights(container) {
    container.querySelectorAll('mark.search-highlight').forEach(function (mark) {
      var parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
    container.querySelectorAll('.code-block-wrap.search-code-hit').forEach(function (wrap) {
      wrap.classList.remove('search-code-hit');
    });
  }

  function highlightAndScroll(container, query) {
    clearHighlights(container);
    var lowerQ = query.toLowerCase();
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && !node.parentElement.closest('pre, code')) {
        if (node.nodeValue.toLowerCase().indexOf(lowerQ) !== -1) {
          nodes.push(node);
        }
      }
    }

    var firstMark = null;
    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue;
      var idx = text.toLowerCase().indexOf(lowerQ);
      if (idx === -1) return;

      var frag = document.createDocumentFragment();
      if (idx > 0) frag.appendChild(document.createTextNode(text.slice(0, idx)));
      var mark = document.createElement('mark');
      mark.className = 'search-highlight';
      mark.textContent = text.slice(idx, idx + query.length);
      if (!firstMark) firstMark = mark;
      frag.appendChild(mark);
      if (idx + query.length < text.length) {
        frag.appendChild(document.createTextNode(text.slice(idx + query.length)));
      }
      textNode.parentNode.replaceChild(frag, textNode);
    });

    if (firstMark) {
      firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var codeBlocks = container.querySelectorAll('.code-block-wrap');
    for (var i = 0; i < codeBlocks.length; i++) {
      var codeEl = codeBlocks[i].querySelector('pre code');
      if (codeEl && (codeEl.textContent || '').toLowerCase().indexOf(lowerQ) !== -1) {
        codeBlocks[i].classList.add('search-code-hit');
        codeBlocks[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      }
    }
  }

  // ---------- Quiz Engine ----------
  function renderQuiz(moduleId) {
    var section = $('quiz-section');
    var container = $('quiz-questions');
    var list = quizzes[moduleId] || [];

    if (!list.length) {
      section.classList.add('hidden');
      container.innerHTML = '';
      return;
    }

    section.classList.remove('hidden');
    if (!state.quizAnswers[moduleId]) {
      state.quizAnswers[moduleId] = {};
    }
    var answers = state.quizAnswers[moduleId];

    container.innerHTML = '';
    list.forEach(function (q, qIdx) {
      var card = document.createElement('div');
      card.className = 'quiz-card';

      var qTitle = document.createElement('div');
      qTitle.className = 'quiz-q';
      qTitle.textContent = (qIdx + 1) + '. ' + q.question;
      card.appendChild(qTitle);

      var optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';

      var chosen = answers[qIdx];
      var isAnswered = typeof chosen === 'number';

      q.options.forEach(function (optText, optIdx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option';
        btn.textContent = optText;

        if (isAnswered) {
          btn.disabled = true;
          if (optIdx === q.correctIndex) btn.classList.add('correct');
          else if (optIdx === chosen) btn.classList.add('wrong');
        }

        btn.addEventListener('click', function () {
          answers[qIdx] = optIdx;
          saveQuizAnswers();
          renderQuiz(moduleId);
        });

        optsWrap.appendChild(btn);
      });

      card.appendChild(optsWrap);

      if (isAnswered && q.explanation) {
        var exp = document.createElement('div');
        exp.className = 'quiz-explanation';
        exp.textContent = (chosen === q.correctIndex ? 'Верно! ' : 'Не совсем. ') + q.explanation;
        card.appendChild(exp);
      }

      container.appendChild(card);
    });

    updateQuizScore(moduleId, list);
    $('quiz-reset-btn').onclick = function () {
      state.quizAnswers[moduleId] = {};
      saveQuizAnswers();
      renderQuiz(moduleId);
    };
  }

  function updateQuizScore(moduleId, list) {
    var answers = state.quizAnswers[moduleId] || {};
    var correct = 0;
    list.forEach(function (q, idx) {
      if (answers[idx] === q.correctIndex) correct += 1;
    });
    $('quiz-score').textContent = 'Результат: ' + correct + ' / ' + list.length;
  }

  // ---------- JS Sandbox ----------
  function initSandbox() {
    var select = $('preset-select');
    var codeArea = $('sandbox-code');
    var descEl = $('preset-description');
    var outputEl = $('sandbox-output');

    if (!presets.length) {
      select.innerHTML = '<option value="">Нет примеров</option>';
    } else {
      presets.forEach(function (p) {
        var opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        select.appendChild(opt);
      });
      loadPreset(presets[0].id);
    }

    function loadPreset(id) {
      var found = presets.find(function (p) { return p.id === id; });
      if (!found) return;
      descEl.textContent = found.description || '';
      codeArea.value = found.code || '';
    }

    select.addEventListener('change', function () {
      loadPreset(select.value);
    });

    $('sandbox-reset-btn').addEventListener('click', function () {
      loadPreset(select.value);
    });

    $('sandbox-clear-btn').addEventListener('click', function () {
      outputEl.innerHTML = '<div class="console-hint">Консоль очищена.</div>';
    });

    codeArea.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runSandboxCode(codeArea.value, outputEl);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        var start = codeArea.selectionStart;
        var end = codeArea.selectionEnd;
        codeArea.value = codeArea.value.substring(0, start) + '  ' + codeArea.value.substring(end);
        codeArea.selectionStart = codeArea.selectionEnd = start + 2;
      }
    });

    $('sandbox-run-btn').addEventListener('click', function () {
      runSandboxCode(codeArea.value, outputEl);
    });
  }

  function formatConsoleArg(val) {
    if (typeof val === 'string') return val;
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val, null, 2);
      } catch (_) {
        return String(val);
      }
    }
    return String(val);
  }

  function runSandboxCode(source, outputEl) {
    outputEl.innerHTML = '';
    var logs = [];

    function pushLine(kind, args) {
      logs.push({
        kind: kind,
        text: Array.prototype.map.call(args, formatConsoleArg).join(' ')
      });
    }

    var fakeConsole = {
      log: function () { pushLine('log', arguments); },
      info: function () { pushLine('log', arguments); },
      warn: function () { pushLine('warn', arguments); },
      error: function () { pushLine('error', arguments); }
    };

    try {
      var fn = new Function('console', source);
      var ret = fn(fakeConsole);
      if (ret !== undefined) {
        logs.push({ kind: 'return', text: '=> ' + formatConsoleArg(ret) });
      }
    } catch (err) {
      logs.push({ kind: 'error', text: err.name + ': ' + err.message });
    }

    if (!logs.length) {
      outputEl.innerHTML = '<div class="console-hint">Код выполнен без вывода в console.log().</div>';
      return;
    }

    logs.forEach(function (entry) {
      var div = document.createElement('div');
      div.className = 'console-line ' + entry.kind;
      div.textContent = entry.text;
      outputEl.appendChild(div);
    });
  }

  // ---------- Cypress Command Queue & Time Travel Simulator ----------
  function initSimulator() {
    var normalSteps = [
      {
        cmd: "cy.visit('/')",
        snapshotLabel: 'visit',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: '',
        pass: '',
        canSubmit: false,
        highlight: '',
        modal: false,
        inspector: 'Браузер открыл baseUrl (https://login.qa.studio/). Кнопка «Войти» пока заблокирована (disabled), пока не введены оба поля. Сохранён DOM-снимок #1.'
      },
      {
        cmd: "cy.get('#mail').type('german@dolnikov.ru')",
        snapshotLabel: 'type',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '',
        canSubmit: false,
        highlight: 'email',
        modal: false,
        inspector: 'Cypress нашёл #mail (с автоматическим ожиданием) и ввёл email. Кнопка «Войти» всё ещё disabled без пароля. Сохранён DOM-снимок #2.'
      },
      {
        cmd: "cy.get('#pass').type('iLoveqastudio1', { log: false })",
        snapshotLabel: 'type (masked)',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '•••••••••••••',
        canSubmit: true,
        highlight: 'pass',
        modal: false,
        inspector: 'Опция { log: false } скрыла реальный пароль в журнале и на скриншотах. Оба поля заполнены — кнопка «Войти» стала активной! Сохранён DOM-снимок #3.'
      },
      {
        cmd: "cy.get('#loginButton').click()",
        snapshotLabel: 'click (Before/After)',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '•••••••••••••',
        canSubmit: true,
        highlight: 'btn',
        modal: false,
        inspector: 'Клик по активной кнопке #loginButton отправил запрос на авторизацию. Кликните этот шаг позже для Time Travel!'
      },
      {
        cmd: "cy.get('#messageHeader').should('be.visible')",
        snapshotLabel: 'assert (retry x3 -> OK)',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '•••••••••••••',
        canSubmit: true,
        highlight: 'modal',
        modal: true,
        inspector: 'Retry-ability: Cypress проверил #messageHeader (попытка 1: скрыт → попытка 2: скрыт → попытка 3: виден «Авторизация прошла успешно»!).'
      },
      {
        cmd: "cy.get('#exitMessageButton').click()",
        snapshotLabel: 'click (close modal)',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '•••••••••••••',
        canSubmit: true,
        highlight: '',
        modal: false,
        inspector: 'Клик по крестику #exitMessageButton закрыл модальное окно результата, как в afterEach и tutorial_basics.cy.js. Сохранён DOM-снимок #6.'
      }
    ];

    var antiSteps = [
      {
        cmd: "cy.visit('/')",
        snapshotLabel: 'enqueue',
        url: 'about:blank',
        pageOpen: false,
        email: '',
        pass: '',
        canSubmit: false,
        highlight: '',
        modal: false,
        inspector: 'Фаза постановки в очередь: cy.visit() добавлен в Command Queue, но страница ещё НЕ открыта!'
      },
      {
        cmd: "const x = cy.get('#messageHeader').text()",
        snapshotLabel: 'TypeError / Chainer!',
        url: 'about:blank',
        pageOpen: false,
        email: '',
        pass: '',
        canSubmit: false,
        highlight: '',
        modal: false,
        isError: true,
        inspector: 'ОШИБКА: cy.get() вернул объект-цепочку (Chainer), а не DOM-элемент. Метод .text() не существует, и сам тест ещё не дошёл до выполнения!'
      },
      {
        cmd: "✅ Правильно: cy.get('#messageHeader').then(($el) => $el.text())",
        snapshotLabel: 'async .then()',
        url: 'https://login.qa.studio/',
        pageOpen: true,
        email: 'german@dolnikov.ru',
        pass: '•••••••••••••',
        canSubmit: true,
        highlight: 'modal',
        modal: true,
        inspector: 'Внутри .then(($el) => ...) код выполняется строго ПОСЛЕ того, как очередь дойдёт до cy.get() и элемент появится в DOM.'
      }
    ];

    var sim = {
      phase: 'idle', // idle | queued | running | done
      execIdx: -1,
      selectedIdx: -1,
      timer: null,
      antipattern: false
    };

    function currentSteps() {
      return sim.antipattern ? antiSteps : normalSteps;
    }

    function stopTimer() {
      if (sim.timer) {
        clearInterval(sim.timer);
        sim.timer = null;
      }
    }

    function resetSim() {
      stopTimer();
      sim.phase = 'idle';
      sim.execIdx = -1;
      sim.selectedIdx = -1;
      renderSim();
    }

    function advanceSim() {
      var steps = currentSteps();
      if (sim.phase === 'idle') {
        sim.phase = 'queued';
        sim.execIdx = -1;
        sim.selectedIdx = -1;
        renderSim();
        return true;
      }
      if (sim.phase === 'queued') {
        sim.phase = 'running';
        sim.execIdx = 0;
        sim.selectedIdx = 0;
        renderSim();
        return true;
      }
      if (sim.phase === 'running') {
        if (sim.execIdx < steps.length - 1) {
          sim.execIdx += 1;
          sim.selectedIdx = sim.execIdx;
          if (sim.execIdx === steps.length - 1) {
            sim.phase = 'done';
          }
          renderSim();
          return sim.phase !== 'done';
        }
        sim.phase = 'done';
        renderSim();
        return false;
      }
      return false;
    }

    function renderSim() {
      var steps = currentSteps();
      var logEl = $('sim-command-log');
      var queueEl = $('sim-queue-box');
      var phaseBadge = $('sim-phase-badge');
      var banner = $('sim-status-banner');

      if (sim.phase === 'idle') {
        phaseBadge.textContent = 'Ожидание';
        banner.className = 'callout info';
        banner.innerHTML = 'Нажмите <strong>«Запустить»</strong> или <strong>«Шаг вперёд»</strong>. Сначала Cypress синхронно ставит все команды в очередь, и только потом выполняет их.';
      } else if (sim.phase === 'queued') {
        phaseBadge.textContent = '1. Постановка в очередь';
        banner.className = 'callout warn';
        banner.innerHTML = '<strong>Фаза 1 (Enqueue):</strong> JS прочитал тело теста за 1 мс и сложил все команды в Command Queue. Браузер ещё даже не начал шаги!';
      } else if (sim.phase === 'running') {
        phaseBadge.textContent = '2. Выполнение';
        banner.className = 'callout info';
        banner.innerHTML = '<strong>Фаза 2 (Execution):</strong> Cypress берёт команды из очереди по одной и ждёт завершения каждой (Retry-ability).';
      } else {
        phaseBadge.textContent = sim.antipattern ? 'Разбор ошибки' : 'Завершено (Time Travel)';
        banner.className = sim.antipattern ? 'callout warn' : 'callout tip';
        banner.innerHTML = sim.antipattern
          ? 'Антипаттерн разобран! Всегда используйте <code>.should()</code> или <code>.then()</code> вместо <code>const x = cy.get(...)</code>.'
          : '<strong>Готово!</strong> Кликайте по любой команде в Command Log слева, чтобы путешествовать во времени по DOM-снимкам (Time Travel).';
      }

      logEl.innerHTML = '';
      queueEl.innerHTML = '';

      steps.forEach(function (step, idx) {
        var stateClass = 'pending';
        var stateText = 'Ожидает';

        if (sim.phase === 'queued') {
          stateClass = 'queued';
          stateText = 'В очереди #' + (idx + 1);
        } else if (sim.phase === 'running' || sim.phase === 'done') {
          if (idx < sim.execIdx || (sim.phase === 'done' && idx === sim.execIdx)) {
            stateClass = step.isError ? 'failed' : 'passed';
            stateText = step.isError ? 'Ошибка' : '✓ ' + step.snapshotLabel;
          } else if (idx === sim.execIdx) {
            stateClass = step.isError ? 'failed' : 'running';
            stateText = step.isError ? 'Ошибка!' : 'Выполняется...';
          } else {
            stateClass = 'queued';
            stateText = 'В очереди';
          }
        }

        var li = document.createElement('li');
        li.className = 'sim-cmd-item ' + stateClass + (sim.selectedIdx === idx ? ' selected' : '');
        li.innerHTML =
          '<span>' + escapeHtml(step.cmd) + '</span>' +
          '<span class="sim-cmd-state">' + escapeHtml(stateText) + '</span>';

        li.addEventListener('click', function () {
          if (idx <= sim.execIdx) {
            sim.selectedIdx = idx;
            renderSim();
          }
        });
        logEl.appendChild(li);

        var chip = document.createElement('span');
        chip.className = 'queue-chip';
        if (idx < sim.execIdx || (sim.phase === 'done' && idx === sim.execIdx)) chip.classList.add('done');
        else if (idx === sim.execIdx && sim.phase === 'running') chip.classList.add('active');
        chip.textContent = '#' + (idx + 1) + ' ' + step.cmd.split('(')[0];
        queueEl.appendChild(chip);
      });

      var viewIdx = sim.selectedIdx >= 0 ? sim.selectedIdx : sim.execIdx;
      renderSimViewport(viewIdx >= 0 ? steps[viewIdx] : null, viewIdx);
    }

    function renderSimViewport(step, idx) {
      var blankEl = $('sim-blank-page');
      var loginEl = $('sim-login-page');
      var emailEl = $('sim-email-input');
      var passEl = $('sim-pass-input');
      var btnEl = $('sim-login-btn');
      var modalEl = $('sim-modal');
      var urlBar = $('sim-url-bar');
      var snapBadge = $('sim-snapshot-badge');
      var inspectorText = $('sim-inspector-text');

      emailEl.classList.remove('sim-highlight-ring');
      passEl.classList.remove('sim-highlight-ring');
      btnEl.classList.remove('sim-highlight-ring');

      if (!step) {
        urlBar.textContent = 'about:blank';
        snapBadge.textContent = 'Ожидание';
        blankEl.classList.remove('hidden');
        loginEl.classList.add('hidden');
        btnEl.disabled = true;
        inspectorText.textContent = 'Нажмите «Шаг вперёд» или «Запустить», чтобы увидеть жизненный цикл команд Cypress.';
        return;
      }

      urlBar.textContent = step.url;
      snapBadge.textContent = 'Снимок #' + (idx + 1);
      inspectorText.textContent = step.inspector;

      if (!step.pageOpen) {
        blankEl.classList.remove('hidden');
        loginEl.classList.add('hidden');
        btnEl.disabled = true;
        return;
      }

      blankEl.classList.add('hidden');
      loginEl.classList.remove('hidden');
      emailEl.value = step.email;
      passEl.value = step.pass;
      btnEl.disabled = !step.canSubmit;
      modalEl.classList.toggle('hidden', !step.modal);

      if (step.highlight === 'email') emailEl.classList.add('sim-highlight-ring');
      if (step.highlight === 'pass') passEl.classList.add('sim-highlight-ring');
      if (step.highlight === 'btn') btnEl.classList.add('sim-highlight-ring');
    }

    $('sim-play-btn').addEventListener('click', function () {
      if (sim.phase === 'done') resetSim();
      stopTimer();
      advanceSim();
      sim.timer = setInterval(function () {
        if (!advanceSim()) stopTimer();
      }, 900);
    });

    $('sim-step-btn').addEventListener('click', function () {
      stopTimer();
      if (sim.phase === 'done') {
        resetSim();
      } else {
        advanceSim();
      }
    });

    $('sim-reset-btn').addEventListener('click', resetSim);

    $('sim-antipattern-toggle').addEventListener('change', function (e) {
      sim.antipattern = e.target.checked;
      resetSim();
    });

    resetSim();
  }

  // ---------- Glossary Modal ----------
  function initGlossary() {
    var modal = $('glossary-modal');
    var openBtn = $('glossary-btn');
    var closeBtn = $('glossary-close');
    var searchInput = $('glossary-search');
    var listEl = $('glossary-list');

    function renderGlossary(filter) {
      var terms = window.COURSE_GLOSSARY || [];
      var q = (filter || '').trim().toLowerCase();
      var filtered = terms.filter(function (item) {
        if (!q) return true;
        return (
          (item.term || '').toLowerCase().indexOf(q) !== -1 ||
          (item.category || '').toLowerCase().indexOf(q) !== -1 ||
          (item.definition || '').toLowerCase().indexOf(q) !== -1 ||
          (item.example || '').toLowerCase().indexOf(q) !== -1
        );
      });

      listEl.innerHTML = '';
      if (!filtered.length) {
        listEl.innerHTML = '<div class="console-hint">Термины не найдены.</div>';
        return;
      }

      filtered.forEach(function (item) {
        var card = document.createElement('div');
        card.className = 'glossary-item';
        card.innerHTML =
          '<div class="glossary-item-top">' +
            '<span class="glossary-term">' + escapeHtml(item.term || '') + '</span>' +
            '<span class="glossary-cat">' + escapeHtml(item.category || '') + '</span>' +
          '</div>' +
          '<p class="glossary-def">' + escapeHtml(item.definition || '') + '</p>' +
          (item.example ? '<code class="glossary-example">' + escapeHtml(item.example) + '</code>' : '');
        listEl.appendChild(card);
      });
    }

    function openGlossary() {
      modal.classList.remove('hidden');
      renderGlossary(searchInput.value);
      searchInput.focus();
    }

    function closeGlossary() {
      modal.classList.add('hidden');
    }

    openBtn.addEventListener('click', openGlossary);
    closeBtn.addEventListener('click', closeGlossary);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeGlossary();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeGlossary();
      }
    });
    searchInput.addEventListener('input', function () {
      renderGlossary(searchInput.value);
    });
  }

  // ---------- Bootstrap ----------
  function init() {
    initTheme();
    initModeTabs();
    initDrawer();
    initProgressControls();
    initLightbox();
    initGlossary();
    initSearch();
    initSandbox();
    initSimulator();

    if (!modules.length) {
      $('reader-empty').classList.remove('hidden');
      $('lesson-article').classList.add('hidden');
      updateProgressUI();
      return;
    }

    var savedModule = safeStorageGet(STORAGE_ACTIVE_MODULE, modules[0].id);
    var exists = modules.some(function (m) { return m.id === savedModule; });
    selectModule(exists ? savedModule : modules[0].id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
