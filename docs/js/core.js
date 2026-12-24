(function () {
  'use strict';

  var app = (window.QAApp = window.QAApp || {});

  var STORAGE_THEME = 'cypress_qa_kit_theme';
  var STORAGE_COMPLETED = 'cypress_qa_kit_completed';
  var STORAGE_ACTIVE_MODULE = 'cypress_qa_kit_active_module';
  var STORAGE_QUIZ_ANSWERS = 'cypress_qa_kit_quiz_answers';
  var STORAGE_ACHIEVEMENTS = 'cypress_qa_kit_achievements';
  var STORAGE_FLASHCARDS = 'cypress_qa_kit_flashcards';
  var STORAGE_CHALLENGES = 'cypress_qa_kit_challenges';
  var STORAGE_ENV_CHECKLIST = 'cypress_qa_kit_env_checklist';
  var STORAGE_READINESS = 'cypress_qa_kit_readiness';

  var modules = (window.COURSE_MODULES || []).slice().sort(function (a, b) {
    return String(a.number).localeCompare(String(b.number));
  });
  var quizzes = window.COURSE_QUIZZES || {};
  var presets = window.JS_PRESETS || [];

  function loadReadiness() {
    try {
      var raw = safeStorageGet(STORAGE_READINESS, '{}');
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { answers: {}, submitted: false, score: 0, track: '', startModule: '01-js' };
      }
      var cleanAns = {};
      if (parsed.answers && typeof parsed.answers === 'object' && !Array.isArray(parsed.answers)) {
        Object.keys(parsed.answers).forEach(function (k) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
          if (typeof parsed.answers[k] === 'number' && isFinite(parsed.answers[k])) {
            cleanAns[k] = parsed.answers[k];
          }
        });
      }
      return {
        answers: cleanAns,
        submitted: Boolean(parsed.submitted),
        score: typeof parsed.score === 'number' && isFinite(parsed.score) ? parsed.score : 0,
        track: typeof parsed.track === 'string' ? parsed.track : '',
        startModule: typeof parsed.startModule === 'string' ? parsed.startModule : '01-js'
      };
    } catch (_) {
      return { answers: {}, submitted: false, score: 0, track: '', startModule: '01-js' };
    }
  }

  function saveReadiness() {
    safeStorageSet(STORAGE_READINESS, JSON.stringify(state.readiness));
  }

  var state = {
    activeModuleId: modules.length ? modules[0].id : null,
    completedIds: loadCompleted(),
    mode: 'reader',
    quizAnswers: loadQuizAnswers(),
    achievements: loadArrayStorage(STORAGE_ACHIEVEMENTS),
    flashcards: loadArrayStorage(STORAGE_FLASHCARDS),
    challenges: loadArrayStorage(STORAGE_CHALLENGES),
    envChecklist: loadArrayStorage(STORAGE_ENV_CHECKLIST),
    readiness: loadReadiness(),
    examAnswers: {},
    examSubmitted: false,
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

  function loadArrayStorage(key) {
    try {
      var raw = safeStorageGet(key, '[]');
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function loadCompleted() {
    return loadArrayStorage(STORAGE_COMPLETED);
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
    var tabs = document.querySelectorAll('.topbar .mode-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchMode(tab.getAttribute('data-mode'));
      });
    });

    var brandLink = $('brand-home-link');
    if (brandLink) {
      brandLink.addEventListener('click', function (e) {
        e.preventDefault();
        if (modules.length && app.selectModule) {
          app.selectModule(modules[0].id);
        }
        switchMode('reader');
      });
    }
  }

  function switchMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.topbar .mode-tab').forEach(function (t) {
      var isActive = t.getAttribute('data-mode') === mode;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    $('view-reader').classList.toggle('hidden', mode !== 'reader');
    $('view-sandbox').classList.toggle('hidden', mode !== 'sandbox');
    $('view-simulator').classList.toggle('hidden', mode !== 'simulator');
    $('view-exam').classList.toggle('hidden', mode !== 'exam');
    closeSidebarDrawer();
    updateReadingProgress();
    updateTocScrollSpy();
  }

  // ---------- Mobile Sidebar Drawer ----------
  function initDrawer() {
    $('menu-toggle-btn').addEventListener('click', openSidebarDrawer);
    $('sidebar-close-btn').addEventListener('click', closeSidebarDrawer);
    $('sidebar-backdrop').addEventListener('click', closeSidebarDrawer);
  }

  function syncBodyScrollLock() {
    var modalIds = ['glossary-modal', 'achievements-modal', 'lightbox-modal', 'readiness-modal'];
    var anyModalOpen = modalIds.some(function (id) {
      var el = $(id);
      return el && !el.classList.contains('hidden');
    });
    var sidebarEl = $('sidebar');
    var drawerOpen = sidebarEl && sidebarEl.classList.contains('open');
    document.body.classList.toggle('modal-open', Boolean(anyModalOpen || drawerOpen));
  }

  function openSidebarDrawer() {
    $('sidebar').classList.add('open');
    $('sidebar-backdrop').classList.remove('hidden');
    $('menu-toggle-btn').setAttribute('aria-expanded', 'true');
    syncBodyScrollLock();
  }

  function closeSidebarDrawer() {
    $('sidebar').classList.remove('open');
    $('sidebar-backdrop').classList.add('hidden');
    $('menu-toggle-btn').setAttribute('aria-expanded', 'false');
    syncBodyScrollLock();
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
        app.selectModule(mod.id);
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

      if (state.completedIds.length >= 1) {
        unlockAchievement('first-lesson');
      }
      if (modules.length > 0 && modules.every(function (m) { return state.completedIds.indexOf(m.id) !== -1; })) {
        unlockAchievement('all-lessons');
      }
    });

    $('reset-progress-btn').addEventListener('click', function () {
      state.completedIds = [];
      state.quizAnswers = {};
      state.achievements = [];
      state.flashcards = [];
      state.challenges = [];
      state.envChecklist = [];
      state.readiness = { answers: {}, submitted: false, score: 0, track: '', startModule: '01-js' };
      state.examAnswers = {};
      state.examSubmitted = false;
      saveCompleted();
      saveQuizAnswers();
      saveReadiness();
      safeStorageSet(STORAGE_ACHIEVEMENTS, '[]');
      safeStorageSet(STORAGE_FLASHCARDS, '[]');
      safeStorageSet(STORAGE_CHALLENGES, '[]');
      safeStorageSet(STORAGE_ENV_CHECKLIST, '[]');
      renderSidebar();
      updateCompleteButton();
      if (app.syncEnvChecklistUI) app.syncEnvChecklistUI();
      if (app.syncReadinessUI) app.syncReadinessUI();
      app.renderQuiz(state.activeModuleId);
      updateAchievementsUI();
      app.updateChallengesProgressUI();
      app.renderExam();
    });

    function sanitizeStringArray(arr) {
      var seen = {};
      var out = [];
      arr.forEach(function (item) {
        if (typeof item === 'string' && !seen[item]) {
          seen[item] = true;
          out.push(item);
        }
      });
      return out;
    }

    function sanitizeQuizAnswers(obj) {
      var out = {};
      Object.keys(obj).forEach(function (modId) {
        if (modId === '__proto__' || modId === 'constructor' || modId === 'prototype') return;
        var val = obj[modId];
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          var cleanMod = {};
          Object.keys(val).forEach(function (qKey) {
            if (qKey === '__proto__' || qKey === 'constructor' || qKey === 'prototype') return;
            if (typeof val[qKey] === 'number' && isFinite(val[qKey])) {
              cleanMod[qKey] = val[qKey];
            }
          });
          out[modId] = cleanMod;
        }
      });
      return out;
    }

    var exportBtn = $('export-progress-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var payload = {
          version: 1,
          exportedAt: new Date().toISOString(),
          completedIds: state.completedIds.slice(),
          quizAnswers: state.quizAnswers,
          achievements: state.achievements.slice(),
          flashcards: state.flashcards.slice(),
          challenges: state.challenges.slice(),
          envChecklist: state.envChecklist.slice(),
          readiness: state.readiness
        };
        var json = JSON.stringify(payload, null, 2);
        var blob = new Blob([json], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'cypress-qa-kit-progress.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 100);
        showToast('Прогресс экспортирован в cypress-qa-kit-progress.json');
      });
    }

    var importBtn = $('import-progress-btn');
    var importInput = $('import-progress-input');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', function () {
        importInput.click();
      });

      importInput.addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;

        var reader = new FileReader();
        reader.onerror = function () {
          importInput.value = '';
          showToast('Не удалось прочитать файл импорта.');
        };
        reader.onload = function () {
          importInput.value = '';
          var data;
          try {
            data = JSON.parse(String(reader.result || ''));
          } catch (_) {
            showToast('Ошибка: файл не является корректным JSON.');
            return;
          }

          if (!data || typeof data !== 'object' || Array.isArray(data)) {
            showToast('Ошибка: ожидался JSON-объект с прогрессом.');
            return;
          }

          var hasValidField = false;
          if (Array.isArray(data.completedIds)) {
            state.completedIds = sanitizeStringArray(data.completedIds);
            hasValidField = true;
          }
          if (data.quizAnswers && typeof data.quizAnswers === 'object' && !Array.isArray(data.quizAnswers)) {
            state.quizAnswers = sanitizeQuizAnswers(data.quizAnswers);
            hasValidField = true;
          }
          if (Array.isArray(data.achievements)) {
            state.achievements = sanitizeStringArray(data.achievements);
            hasValidField = true;
          }
          if (Array.isArray(data.flashcards)) {
            state.flashcards = sanitizeStringArray(data.flashcards);
            hasValidField = true;
          }
          if (Array.isArray(data.challenges)) {
            state.challenges = sanitizeStringArray(data.challenges);
            hasValidField = true;
          }
          if (Array.isArray(data.envChecklist)) {
            state.envChecklist = sanitizeStringArray(data.envChecklist);
            hasValidField = true;
          }
          if (data.readiness && typeof data.readiness === 'object' && !Array.isArray(data.readiness)) {
            var rAns = {};
            if (data.readiness.answers && typeof data.readiness.answers === 'object' && !Array.isArray(data.readiness.answers)) {
              Object.keys(data.readiness.answers).forEach(function (k) {
                if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
                if (typeof data.readiness.answers[k] === 'number' && isFinite(data.readiness.answers[k])) {
                  rAns[k] = data.readiness.answers[k];
                }
              });
            }
            state.readiness = {
              answers: rAns,
              submitted: Boolean(data.readiness.submitted),
              score: typeof data.readiness.score === 'number' && isFinite(data.readiness.score) ? data.readiness.score : 0,
              track: typeof data.readiness.track === 'string' ? data.readiness.track : '',
              startModule: typeof data.readiness.startModule === 'string' ? data.readiness.startModule : '01-js'
            };
            hasValidField = true;
          }

          if (!hasValidField) {
            showToast('Ошибка: в файле не найдены поля прогресса.');
            return;
          }

          saveCompleted();
          saveQuizAnswers();
          safeStorageSet(STORAGE_ACHIEVEMENTS, JSON.stringify(state.achievements));
          safeStorageSet(STORAGE_FLASHCARDS, JSON.stringify(state.flashcards));
          safeStorageSet(STORAGE_CHALLENGES, JSON.stringify(state.challenges));
          safeStorageSet(STORAGE_ENV_CHECKLIST, JSON.stringify(state.envChecklist));
          saveReadiness();

          renderSidebar();
          updateCompleteButton();
          if (app.syncEnvChecklistUI) app.syncEnvChecklistUI();
          if (app.syncReadinessUI) app.syncReadinessUI();
          app.renderQuiz(state.activeModuleId);
          updateAchievementsUI();
          app.updateChallengesProgressUI();
          app.renderExam();
          showToast('Прогресс успешно импортирован!');
        };
        reader.readAsText(file);
      });
    }
  }

  function updateCompleteButton() {
    var btn = $('toggle-complete-btn');
    var isDone = state.completedIds.indexOf(state.activeModuleId) !== -1;
    btn.classList.toggle('completed', isDone);
    $('complete-icon').textContent = isDone ? '✓' : '○';
    $('complete-label').textContent = isDone ? 'Урок пройден' : 'Отметить урок пройденным';
  }


  // ---------- Reading Progress & Lesson TOC ----------
  app.tocLinks = [];
  app.tocHeadings = [];

  function updateReadingProgress() {
    var bar = $('reading-progress-bar');
    if (!bar) return;
    if (state.mode !== 'reader') {
      bar.style.width = '0%';
      return;
    }
    var docEl = document.documentElement;
    var scrollTop = window.pageYOffset || docEl.scrollTop || 0;
    var maxScroll = Math.max(0, docEl.scrollHeight - docEl.clientHeight);
    var pct = maxScroll > 0 ? Math.min(100, Math.round((scrollTop / maxScroll) * 100)) : 0;
    bar.style.width = pct + '%';
  }

  function updateTocScrollSpy() {
    if (!app.tocHeadings.length || state.mode !== 'reader') return;
    var activeIdx = 0;
    var offset = 120;
    for (var i = 0; i < app.tocHeadings.length; i++) {
      var rect = app.tocHeadings[i].getBoundingClientRect();
      if (rect.top <= offset) {
        activeIdx = i;
      } else {
        break;
      }
    }
    app.tocLinks.forEach(function (link, idx) {
      link.classList.toggle('active', idx === activeIdx);
    });
  }

  var scrollTopIdleTimer = null;
  var scrollTopHovered = false;

  function scheduleScrollTopHide() {
    if (scrollTopIdleTimer) {
      clearTimeout(scrollTopIdleTimer);
      scrollTopIdleTimer = null;
    }
    var btn = $('scroll-top-btn');
    if (!btn || scrollTopHovered) return;
    scrollTopIdleTimer = setTimeout(function () {
      var curBtn = $('scroll-top-btn');
      if (curBtn && !scrollTopHovered) {
        curBtn.classList.remove('visible');
      }
    }, 5000);
  }

  function updateScrollTopButton() {
    var btn = $('scroll-top-btn');
    if (!btn) return;
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (scrollTop > 300) {
      btn.classList.add('visible');
      scheduleScrollTopHide();
    } else {
      if (scrollTopIdleTimer) {
        clearTimeout(scrollTopIdleTimer);
        scrollTopIdleTimer = null;
      }
      btn.classList.remove('visible');
    }
  }

  function initReadingScroll() {
    var topBtn = $('scroll-top-btn');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      topBtn.addEventListener('mouseenter', function () {
        scrollTopHovered = true;
        if (scrollTopIdleTimer) {
          clearTimeout(scrollTopIdleTimer);
          scrollTopIdleTimer = null;
        }
      });
      topBtn.addEventListener('mouseleave', function () {
        scrollTopHovered = false;
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (scrollTop > 300) scheduleScrollTopHide();
      });
    }
    var onUserActivity = function () {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollTop > 300) {
        updateScrollTopButton();
      }
    };
    ['mousemove', 'keydown', 'touchstart'].forEach(function (evtName) {
      document.addEventListener(evtName, onUserActivity, { passive: true });
    });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateReadingProgress();
        updateTocScrollSpy();
        updateScrollTopButton();
        ticking = false;
      });
    }, { passive: true });
    window.addEventListener('resize', function () {
      updateReadingProgress();
      updateTocScrollSpy();
      updateScrollTopButton();
    }, { passive: true });
    updateScrollTopButton();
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
    var supported = ['js', 'javascript', 'ts', 'typescript', 'json', 'yaml', 'yml', 'bash', 'powershell', 'ps1'];
    if (supported.indexOf(lower) === -1) {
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

    if (lower === 'yaml' || lower === 'yml') {
      tokenRe = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|((?:^|\n)[ \t]*(?:-\s+)?)([A-Za-z0-9_.-]+)(\s*:(?=\s|$))|\b(true|false|null|yes|no)\b|\b(-?\d+(?:\.\d+)?)\b/g;
      return replaceTokens(raw, tokenRe, function (match, comment, str, keyPrefix, keyName, keyColon, kw, num) {
        if (comment) return '<span class="tok-comment">' + escapeHtml(comment) + '</span>';
        if (str) return '<span class="tok-string">' + escapeHtml(str) + '</span>';
        if (keyName) return escapeHtml(keyPrefix || '') + '<span class="tok-key">' + escapeHtml(keyName) + '</span>' + escapeHtml(keyColon || ':');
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

    // JavaScript / TypeScript / Cypress
    if (lower === 'ts' || lower === 'typescript') {
      tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(cy|Cypress|describe|it|beforeEach|afterEach|expect)\b|\b(const|let|var|function|return|import|from|as|if|else|true|false|null|undefined|require|module|exports|typeof|interface|type|export|void|string|number|boolean|async|await|Promise|Chainable|readonly|enum|class|extends|implements|new|this|unknown|any|never|Record|Partial)\b|\b(\d+(?:\.\d+)?)\b/g;
    } else {
      tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(cy|Cypress|describe|it|beforeEach|afterEach|expect)\b|\b(const|let|var|function|return|import|from|as|if|else|true|false|null|undefined|require|module|exports|typeof)\b|\b(\d+(?:\.\d+)?)\b/g;
    }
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

  // ---------- Accessible Modal Focus Management ----------
  var modalLastFocused = {};

  function getFocusableElements(container) {
    if (!container) return [];
    var selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.filter.call(container.querySelectorAll(selector), function (el) {
      return !el.classList.contains('hidden') && el.offsetParent !== null;
    });
  }

  function openAccessibleModal(modal, initialFocusEl) {
    if (!modal) return;
    modalLastFocused[modal.id] = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.classList.remove('hidden');
    syncBodyScrollLock();
    var target = initialFocusEl;
    if (!target || target.disabled || target.offsetParent === null) {
      var focusables = getFocusableElements(modal);
      target = focusables.length ? focusables[0] : null;
    }
    if (target && typeof target.focus === 'function') {
      target.focus();
    }
  }

  function closeAccessibleModal(modal) {
    if (!modal) return;
    var wasOpen = !modal.classList.contains('hidden');
    modal.classList.add('hidden');
    syncBodyScrollLock();
    if (wasOpen) {
      var prev = modalLastFocused[modal.id];
      modalLastFocused[modal.id] = null;
      if (prev && document.contains(prev) && typeof prev.focus === 'function') {
        prev.focus();
      }
    }
  }

  function attachModalFocusTrap(modal) {
    if (!modal) return;
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || modal.classList.contains('hidden')) return;
      var focusables = getFocusableElements(modal);
      if (!focusables.length) {
        e.preventDefault();
        return;
      }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !modal.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // ---------- Image Lightbox ----------
  function initLightbox() {
    var modal = $('lightbox-modal');
    attachModalFocusTrap(modal);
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


  function closeLightbox() {
    closeAccessibleModal($('lightbox-modal'));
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
        app.selectModule(item.mod.id, query);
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


  // ---------- Glossary Modal & Flashcards ----------
  function initGlossary() {
    var modal = $('glossary-modal');
    var openBtn = $('glossary-btn');
    var closeBtn = $('glossary-close');
    var searchInput = $('glossary-search');
    var listEl = $('glossary-list');
    var listModeBtn = $('glossary-mode-list');
    var cardsModeBtn = $('glossary-mode-cards');
    var listPane = $('glossary-list-pane');
    var cardsPane = $('glossary-cards-pane');
    var cardEl = $('flashcard-card');
    var filtersEl = $('glossary-filters');
    var cardIdx = 0;
    var activeGroup = 'all';

    var FILTER_GROUPS = [
      { id: 'all', label: 'Все', match: null },
      { id: 'qa', label: 'Основы QA', match: ['Тестирование', 'Best Practices', 'Качество тестов', 'Тестовые данные', 'Структура теста'] },
      { id: 'web', label: 'Веб и локаторы', match: ['Веб-платформа', 'Локаторы'] },
      { id: 'cypress', label: 'Cypress', match: ['Архитектура Cypress', 'Команды Cypress', 'Cypress UI', 'Pro QA', 'Запуск тестов', 'Конфигурация', 'Безопасность'] },
      { id: 'js-ts', label: 'JS / TypeScript', match: ['JavaScript', 'Язык и типизация', 'Архитектура тестов'] },
      { id: 'api-ci', label: 'API / Сеть / CI', match: ['API и контракты', 'Архитектура и API', 'Сеть', 'DevOps / QA', 'Отчёты и CI'] }
    ];

    function getTerms() {
      return window.COURSE_GLOSSARY || [];
    }

    function matchesGroup(item, groupId) {
      if (groupId === 'all') return true;
      var group = FILTER_GROUPS.find(function (g) { return g.id === groupId; });
      if (!group || !group.match) return true;
      return group.match.indexOf(item.category || '') !== -1;
    }

    function renderFilterChips() {
      if (!filtersEl) return;
      var terms = getTerms();
      filtersEl.innerHTML = '';
      FILTER_GROUPS.forEach(function (g) {
        var count = terms.filter(function (item) { return matchesGroup(item, g.id); }).length;
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'glossary-filter-chip' + (activeGroup === g.id ? ' active' : '');
        chip.setAttribute('data-group', g.id);
        chip.setAttribute('aria-pressed', activeGroup === g.id ? 'true' : 'false');
        chip.textContent = g.label + ' (' + count + ')';
        chip.addEventListener('click', function () {
          activeGroup = g.id;
          renderFilterChips();
          renderGlossary(searchInput.value);
          listEl.scrollTop = 0;
        });
        filtersEl.appendChild(chip);
      });
    }

    function renderGlossary(filter) {
      renderFilterChips();
      var terms = getTerms();
      var q = (filter || '').trim().toLowerCase();
      var filtered = terms.filter(function (item) {
        if (!matchesGroup(item, activeGroup)) return false;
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
        card.className = 'glossary-item glossary-card';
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

    function renderFlashcard() {
      var terms = getTerms();
      var masteredCount = state.flashcards.filter(function (t) {
        return terms.some(function (item) { return item.term === t; });
      }).length;
      $('flashcard-mastered-count').textContent = 'Изучено: ' + masteredCount + ' / ' + terms.length;

      if (!terms.length) {
        $('flashcard-pos').textContent = 'Карточки не загружены';
        $('flashcard-term').textContent = '—';
        $('flashcard-cat').textContent = '';
        $('flashcard-def').textContent = '';
        $('flashcard-example').textContent = '';
        return;
      }

      if (cardIdx < 0) cardIdx = terms.length - 1;
      if (cardIdx >= terms.length) cardIdx = 0;

      var item = terms[cardIdx];
      cardEl.classList.remove('flipped');
      $('flashcard-pos').textContent = 'Карточка ' + (cardIdx + 1) + ' из ' + terms.length;
      $('flashcard-cat').textContent = item.category || '';
      $('flashcard-term').textContent = item.term || '';
      $('flashcard-def').textContent = item.definition || '';
      $('flashcard-example').textContent = item.example || '';
      $('flashcard-example').classList.toggle('hidden', !item.example);
    }

    function setGlossaryTab(mode) {
      var isCards = mode === 'cards';
      listModeBtn.classList.toggle('active', !isCards);
      cardsModeBtn.classList.toggle('active', isCards);
      listPane.classList.toggle('hidden', isCards);
      cardsPane.classList.toggle('hidden', !isCards);
      if (isCards) {
        renderFlashcard();
      } else {
        renderGlossary(searchInput.value);
        searchInput.focus();
      }
    }

    function openGlossary() {
      openAccessibleModal(modal, searchInput);
      setGlossaryTab('list');
    }

    function closeGlossary() {
      closeAccessibleModal(modal);
    }

    attachModalFocusTrap(modal);
    openBtn.addEventListener('click', openGlossary);
    closeBtn.addEventListener('click', closeGlossary);
    listModeBtn.addEventListener('click', function () { setGlossaryTab('list'); });
    cardsModeBtn.addEventListener('click', function () { setGlossaryTab('cards'); });

    cardEl.addEventListener('click', function () {
      cardEl.classList.toggle('flipped');
    });
    cardEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cardEl.classList.toggle('flipped');
      }
    });

    $('flashcard-prev').addEventListener('click', function () {
      cardIdx -= 1;
      renderFlashcard();
    });
    $('flashcard-next').addEventListener('click', function () {
      cardIdx += 1;
      renderFlashcard();
    });

    $('flashcard-know').addEventListener('click', function () {
      var terms = getTerms();
      var item = terms[cardIdx];
      if (item && state.flashcards.indexOf(item.term) === -1) {
        state.flashcards.push(item.term);
        safeStorageSet(STORAGE_FLASHCARDS, JSON.stringify(state.flashcards));
      }
      if (state.flashcards.length >= 5) {
        unlockAchievement('flashcards-pro');
      }
      cardIdx += 1;
      renderFlashcard();
    });

    $('flashcard-repeat').addEventListener('click', function () {
      var terms = getTerms();
      var item = terms[cardIdx];
      if (item) {
        var i = state.flashcards.indexOf(item.term);
        if (i !== -1) {
          state.flashcards.splice(i, 1);
          safeStorageSet(STORAGE_FLASHCARDS, JSON.stringify(state.flashcards));
        }
      }
      cardIdx += 1;
      renderFlashcard();
    });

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
      listEl.scrollTop = 0;
    });
  }

  // ---------- Achievements System ----------
  function getAllBadges() {
    return window.COURSE_ACHIEVEMENTS || [];
  }

  function unlockAchievement(id) {
    if (state.achievements.indexOf(id) !== -1) return;
    var badges = getAllBadges();
    var badge = badges.find(function (b) { return b.id === id; });
    state.achievements.push(id);
    safeStorageSet(STORAGE_ACHIEVEMENTS, JSON.stringify(state.achievements));
    updateAchievementsUI();
    if (badge) {
      showToast((badge.icon || '🏆') + ' Достижение: ' + badge.title);
    }
  }

  function showToast(text) {
    var container = $('toast-container');
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = text;
    container.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3600);
  }

  function updateAchievementsUI() {
    var badges = getAllBadges();
    var total = badges.length;
    var unlockedCount = state.achievements.length;
    $('achievements-count').textContent = unlockedCount + '/' + total;
    $('achievements-summary').textContent = unlockedCount + ' / ' + total;

    var listEl = $('achievements-list');
    listEl.innerHTML = '';
    badges.forEach(function (b) {
      var isUnlocked = state.achievements.indexOf(b.id) !== -1;
      var card = document.createElement('div');
      card.className = 'achievement-card ' + (isUnlocked ? 'unlocked' : 'locked');
      card.innerHTML =
        '<div class="achievement-icon">' + escapeHtml(b.icon || '🏆') + '</div>' +
        '<div class="achievement-title">' + escapeHtml(b.title || '') + '</div>' +
        '<div class="achievement-desc">' + escapeHtml(b.desc || '') + '</div>' +
        '<div class="achievement-state">' + (isUnlocked ? '✓ Получено' : 'Не открыто') + '</div>';
      listEl.appendChild(card);
    });
  }

  function initAchievements() {
    var modal = $('achievements-modal');
    var closeBtn = $('achievements-close');
    updateAchievementsUI();
    attachModalFocusTrap(modal);

    $('achievements-btn').addEventListener('click', function () {
      updateAchievementsUI();
      openAccessibleModal(modal, closeBtn);
    });
    closeBtn.addEventListener('click', function () {
      closeAccessibleModal(modal);
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeAccessibleModal(modal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeAccessibleModal(modal);
      }
    });
  }


  // Export shared helpers & state on window.QAApp
  app.STORAGE_THEME = STORAGE_THEME;
  app.STORAGE_COMPLETED = STORAGE_COMPLETED;
  app.STORAGE_ACTIVE_MODULE = STORAGE_ACTIVE_MODULE;
  app.STORAGE_QUIZ_ANSWERS = STORAGE_QUIZ_ANSWERS;
  app.STORAGE_ACHIEVEMENTS = STORAGE_ACHIEVEMENTS;
  app.STORAGE_FLASHCARDS = STORAGE_FLASHCARDS;
  app.STORAGE_CHALLENGES = STORAGE_CHALLENGES;
  app.STORAGE_ENV_CHECKLIST = STORAGE_ENV_CHECKLIST;
  app.STORAGE_READINESS = STORAGE_READINESS;
  app.saveReadiness = saveReadiness;
  app.modules = modules;
  app.quizzes = quizzes;
  app.presets = presets;
  app.state = state;
  app.safeStorageGet = safeStorageGet;
  app.safeStorageSet = safeStorageSet;
  app.loadArrayStorage = loadArrayStorage;
  app.loadCompleted = loadCompleted;
  app.saveCompleted = saveCompleted;
  app.loadQuizAnswers = loadQuizAnswers;
  app.saveQuizAnswers = saveQuizAnswers;
  app.escapeHtml = escapeHtml;
  app.$ = $;
  app.initTheme = initTheme;
  app.applyTheme = applyTheme;
  app.initModeTabs = initModeTabs;
  app.switchMode = switchMode;
  app.initDrawer = initDrawer;
  app.openSidebarDrawer = openSidebarDrawer;
  app.closeSidebarDrawer = closeSidebarDrawer;
  app.renderSidebar = renderSidebar;
  app.updateProgressUI = updateProgressUI;
  app.initProgressControls = initProgressControls;
  app.updateCompleteButton = updateCompleteButton;
  app.initReadingScroll = initReadingScroll;
  app.updateReadingProgress = updateReadingProgress;
  app.updateTocScrollSpy = updateTocScrollSpy;
  app.copyToClipboard = copyToClipboard;
  app.fallbackCopy = fallbackCopy;
  app.highlightCode = highlightCode;
  app.replaceTokens = replaceTokens;
  app.openAccessibleModal = openAccessibleModal;
  app.closeAccessibleModal = closeAccessibleModal;
  app.attachModalFocusTrap = attachModalFocusTrap;
  app.initLightbox = initLightbox;
  app.closeLightbox = closeLightbox;
  app.stripHtml = stripHtml;
  app.initSearch = initSearch;
  app.renderSearchResults = renderSearchResults;
  app.clearHighlights = clearHighlights;
  app.highlightAndScroll = highlightAndScroll;
  app.initGlossary = initGlossary;
  app.getAllBadges = getAllBadges;
  app.unlockAchievement = unlockAchievement;
  app.showToast = showToast;
  app.updateAchievementsUI = updateAchievementsUI;
  app.initAchievements = initAchievements;
})();
