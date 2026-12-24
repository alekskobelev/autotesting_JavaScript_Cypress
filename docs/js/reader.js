(function () {
  'use strict';

  var app = window.QAApp;
  var $ = app.$;
  var state = app.state;
  var modules = app.modules;
  var quizzes = app.quizzes;
  var STORAGE_ACTIVE_MODULE = app.STORAGE_ACTIVE_MODULE;
  var STORAGE_ENV_CHECKLIST = app.STORAGE_ENV_CHECKLIST;
  var safeStorageSet = app.safeStorageSet;
  var saveQuizAnswers = app.saveQuizAnswers;
  var escapeHtml = app.escapeHtml;
  var switchMode = app.switchMode;
  var closeSidebarDrawer = app.closeSidebarDrawer;
  var renderSidebar = app.renderSidebar;
  var updateCompleteButton = app.updateCompleteButton;
  var updateReadingProgress = app.updateReadingProgress;
  var highlightAndScroll = app.highlightAndScroll;
  var highlightCode = app.highlightCode;
  var copyToClipboard = app.copyToClipboard;
  var openAccessibleModal = app.openAccessibleModal;
  var unlockAchievement = app.unlockAchievement;

  function renderLessonToc(contentEl) {
    var tocEl = $('lesson-toc');
    var asideEl = $('lesson-toc-aside');
    app.tocLinks = [];
    app.tocHeadings = [];
    if (!tocEl || !contentEl) return;

    tocEl.innerHTML = '';
    var headings = contentEl.querySelectorAll('h2, h3');
    if (!headings.length) {
      if (asideEl) asideEl.classList.add('hidden');
      return;
    }
    if (asideEl) asideEl.classList.remove('hidden');

    headings.forEach(function (h, i) {
      if (!h.id) {
        h.id = 'sec-' + state.activeModuleId + '-' + i;
      }
      var link = document.createElement('a');
      link.href = '#' + h.id;
      link.textContent = (h.textContent || '').trim();
      if (h.tagName === 'H3') link.className = 'toc-sub';
      link.addEventListener('click', function (e) {
        e.preventDefault();
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        app.tocLinks.forEach(function (l) { l.classList.remove('active'); });
        link.classList.add('active');
      });
      tocEl.appendChild(link);
      app.tocLinks.push(link);
      app.tocHeadings.push(h);
    });

    if (app.tocLinks.length) app.tocLinks[0].classList.add('active');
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

    enhanceDiagrams(contentEl);
    enhanceCodeBlocks(contentEl);
    enhanceImages(contentEl);
    enhanceRouteCards(contentEl);
    enhanceEnvChecklist(contentEl);
    renderLessonToc(contentEl);

    if (highlightTerm) {
      highlightAndScroll(contentEl, highlightTerm);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    renderQuiz(mod.id);
    updateCompleteButton();
    renderSidebar();
    updateReadingProgress();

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


  function enhanceRouteCards(container) {
    container.querySelectorAll('[data-route-module]').forEach(function (card) {
      card.addEventListener('click', function () {
        var targetMod = card.getAttribute('data-route-module');
        if (targetMod) selectModule(targetMod);
      });
    });
  }

  function syncCertTrackBadge() {
    var localCheck = $('cert-local-done');
    var trackBadge = $('cert-track-badge');
    if (!trackBadge) return;
    var hasAllEnv = Array.isArray(state.envChecklist) && state.envChecklist.length >= 10;
    var isLocalDone = (localCheck && localCheck.checked) || hasAllEnv;
    if (localCheck && hasAllEnv) localCheck.checked = true;
    trackBadge.textContent = isLocalDone
      ? 'Трек: Теория + симулятор + локальная практика'
      : 'Трек: Теория + симулятор';
  }

  function syncEnvChecklistUI() {
    var card = document.querySelector('[data-env-checklist]');
    if (!card) {
      syncCertTrackBadge();
      return;
    }
    var boxes = card.querySelectorAll('input[type="checkbox"][data-env-step]');
    var done = 0;
    var list = state.envChecklist || [];
    boxes.forEach(function (box) {
      var stepId = box.getAttribute('data-env-step');
      var checked = list.indexOf(stepId) !== -1;
      box.checked = checked;
      if (checked) done += 1;
      var item = box.closest('.env-check-item');
      if (item) item.classList.toggle('checked', checked);
    });
    var progressEl = $('env-checklist-progress');
    if (progressEl) {
      progressEl.textContent = done + ' / ' + boxes.length + ' готово';
    }
    syncCertTrackBadge();
  }

  function enhanceEnvChecklist(container) {
    var card = container.querySelector('[data-env-checklist]');
    if (!card) return;
    var boxes = card.querySelectorAll('input[type="checkbox"][data-env-step]');
    boxes.forEach(function (box) {
      box.addEventListener('change', function () {
        var stepId = box.getAttribute('data-env-step');
        if (!stepId) return;
        var idx = state.envChecklist.indexOf(stepId);
        if (box.checked && idx === -1) state.envChecklist.push(stepId);
        else if (!box.checked && idx !== -1) state.envChecklist.splice(idx, 1);
        safeStorageSet(STORAGE_ENV_CHECKLIST, JSON.stringify(state.envChecklist));
        syncEnvChecklistUI();
      });
    });
    var resetBtn = $('env-checklist-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.envChecklist = [];
        safeStorageSet(STORAGE_ENV_CHECKLIST, '[]');
        var localCheck = $('cert-local-done');
        if (localCheck) localCheck.checked = false;
        syncEnvChecklistUI();
      });
    }
    syncEnvChecklistUI();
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
          app.runSandboxCode(rawCode, $('sandbox-output'));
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


  function enhanceImages(container) {
    var imgs = container.querySelectorAll('img');
    imgs.forEach(function (img) {
      img.addEventListener('click', function () {
        $('lightbox-img').src = img.src;
        $('lightbox-img').alt = img.alt || '';
        $('lightbox-caption').textContent = img.alt || '';
        openAccessibleModal($('lightbox-modal'), $('lightbox-close'));
      });
    });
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
    if (list.length > 0 && correct === list.length) {
      unlockAchievement('quiz-master');
    }
  }

  // ---------- Interactive Lesson Diagrams ----------
  function enhanceDiagrams(container) {
    var diagrams = container.querySelectorAll('.interactive-diagram');
    diagrams.forEach(function (diag) {
      var titleText = diag.getAttribute('data-diagram-title') || '';
      if (titleText && !diag.querySelector('.diagram-header')) {
        var header = document.createElement('div');
        header.className = 'diagram-header';
        header.textContent = titleText;
        diag.insertBefore(header, diag.firstChild);
      }

      var nodes = diag.querySelectorAll('.diagram-node');
      var detailEl = diag.querySelector('.diagram-detail');
      if (!nodes.length || !detailEl) return;

      function selectNode(node) {
        nodes.forEach(function (n) { n.classList.remove('active'); });
        node.classList.add('active');

        var dTitle = node.getAttribute('data-title') || node.textContent || '';
        var dDesc = node.getAttribute('data-desc') || '';
        var dCode = node.getAttribute('data-code') || '';

        detailEl.innerHTML = '';

        var h = document.createElement('div');
        h.className = 'diagram-detail-title';
        h.textContent = dTitle;
        detailEl.appendChild(h);

        if (dDesc) {
          var p = document.createElement('p');
          p.className = 'diagram-detail-desc';
          p.textContent = dDesc;
          detailEl.appendChild(p);
        }

        if (dCode) {
          var pre = document.createElement('pre');
          var code = document.createElement('code');
          code.className = 'language-js';
          code.textContent = dCode;
          pre.appendChild(code);
          detailEl.appendChild(pre);
          enhanceCodeBlocks(detailEl);
        }
      }

      nodes.forEach(function (node) {
        node.addEventListener('click', function () {
          selectNode(node);
        });
      });

      var initial = diag.querySelector('.diagram-node.active') || nodes[0];
      if (initial) selectNode(initial);
    });
  }


  // ---------- Final Exam & Printable Certificate ----------
  function renderExam() {
    var questions = window.COURSE_EXAM || [];
    var introSub = $('exam-intro-subtitle');
    if (introSub) {
      introSub.textContent = questions.length + ' вопросов по всем модулям курса. Наберите от 75%, чтобы открыть именной сертификат и бейдж «Сертифицированный QA».';
    }
    var container = $('exam-questions');
    var resultsPanel = $('exam-results-panel');
    var certCard = $('certificate-card');
    var submitBtn = $('exam-submit-btn');

    container.innerHTML = '';

    if (!questions.length) {
      $('exam-score-title').textContent = '0 / 0 (0%)';
      container.innerHTML = '<div class="empty-state">Вопросы экзамена не загружены.</div>';
      resultsPanel.classList.add('hidden');
      certCard.classList.add('hidden');
      return;
    }

    var correctTotal = 0;
    var byModule = {};
    var moduleOrder = [];

    questions.forEach(function (q, qIdx) {
      var modKey = q.moduleLabel || q.moduleId || 'Общее';
      if (!byModule[modKey]) {
        byModule[modKey] = { label: modKey, correct: 0, total: 0 };
        moduleOrder.push(modKey);
      }
      byModule[modKey].total += 1;

      var chosen = state.examAnswers[qIdx];
      var isRight = chosen === q.correctIndex;
      if (state.examSubmitted && isRight) {
        correctTotal += 1;
        byModule[modKey].correct += 1;
      }

      var card = document.createElement('div');
      card.className = 'exam-q-card';

      var meta = document.createElement('div');
      meta.className = 'exam-q-meta';
      meta.innerHTML = '<span class="lesson-badge">' + escapeHtml(modKey) + '</span>';
      card.appendChild(meta);

      var qTitle = document.createElement('div');
      qTitle.className = 'quiz-q';
      qTitle.textContent = (qIdx + 1) + '. ' + q.question;
      card.appendChild(qTitle);

      var optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';

      q.options.forEach(function (optText, optIdx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option exam-option';
        btn.textContent = optText;

        if (!state.examSubmitted) {
          if (chosen === optIdx) btn.classList.add('selected');
          btn.addEventListener('click', function () {
            state.examAnswers[qIdx] = optIdx;
            renderExam();
          });
        } else {
          btn.disabled = true;
          if (optIdx === q.correctIndex) btn.classList.add('correct');
          else if (optIdx === chosen) btn.classList.add('wrong');
        }
        optsWrap.appendChild(btn);
      });

      card.appendChild(optsWrap);

      if (state.examSubmitted && q.explanation && !isRight) {
        var exp = document.createElement('div');
        exp.className = 'quiz-explanation';
        exp.textContent = 'Пояснение: ' + q.explanation;
        card.appendChild(exp);
      }

      container.appendChild(card);
    });

    submitBtn.disabled = state.examSubmitted;

    if (!state.examSubmitted) {
      $('exam-score-title').textContent = '0 / ' + questions.length + ' (0%)';
      resultsPanel.classList.add('hidden');
      certCard.classList.add('hidden');
      return;
    }

    var pct = Math.round((correctTotal / questions.length) * 100);
    var passed = pct >= 75;

    resultsPanel.classList.remove('hidden');
    $('exam-score-title').textContent = correctTotal + ' / ' + questions.length + ' (' + pct + '%)';
    $('exam-score-subtitle').textContent = passed
      ? 'Поздравляем! Экзамен сдан успешно — сертификат открыт ниже.'
      : 'Для получения сертификата нужно набрать от 75%. Повторите слабые темы и попробуйте ещё раз.';

    var breakdownEl = $('exam-breakdown');
    breakdownEl.innerHTML = '';
    moduleOrder.forEach(function (key) {
      var item = byModule[key];
      var isWeak = item.correct < item.total;
      var row = document.createElement('div');
      row.className = 'breakdown-item ' + (isWeak ? 'weak' : 'strong');
      row.innerHTML =
        '<span>' + escapeHtml(item.label) + '</span>' +
        '<strong>' + item.correct + ' / ' + item.total + '</strong>';
      breakdownEl.appendChild(row);
    });

    if (passed) {
      unlockAchievement('exam-passed');
      certCard.classList.remove('hidden');
      $('cert-score').textContent = pct + '% (' + correctTotal + ' из ' + questions.length + ')';
      $('cert-date').textContent = new Date().toLocaleDateString('ru-RU');
      syncCertTrackBadge();
    } else {
      certCard.classList.add('hidden');
    }
  }

  function initExam() {
    renderExam();

    function resetExam() {
      state.examAnswers = {};
      state.examSubmitted = false;
      renderExam();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    $('exam-submit-btn').addEventListener('click', function () {
      state.examSubmitted = true;
      renderExam();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('exam-reset-btn').addEventListener('click', resetExam);
    $('exam-retry-top-btn').addEventListener('click', resetExam);

    $('cert-name-input').addEventListener('input', function (e) {
      var val = e.target.value.trim();
      $('cert-recipient-name').textContent = val || 'Студент QA';
    });

    var certLocal = $('cert-local-done');
    if (certLocal) {
      certLocal.addEventListener('change', syncCertTrackBadge);
    }

    $('cert-print-btn').addEventListener('click', function () {
      window.print();
    });
  }


  app.renderLessonToc = renderLessonToc;
  app.selectModule = selectModule;
  app.enhanceCodeBlocks = enhanceCodeBlocks;
  app.enhanceImages = enhanceImages;
  app.enhanceDiagrams = enhanceDiagrams;
  app.renderQuiz = renderQuiz;
  app.updateQuizScore = updateQuizScore;
  app.renderExam = renderExam;
  app.initExam = initExam;
  app.syncEnvChecklistUI = syncEnvChecklistUI;
})();
