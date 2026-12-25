(function () {
  'use strict';

  var app = window.QAApp;
  var $ = app.$;
  var state = app.state;
  var modules = app.modules;
  var STORAGE_ACTIVE_MODULE = app.STORAGE_ACTIVE_MODULE;
  var STORAGE_CHALLENGES = app.STORAGE_CHALLENGES;
  var safeStorageGet = app.safeStorageGet;
  var safeStorageSet = app.safeStorageSet;
  var escapeHtml = app.escapeHtml;
  var copyToClipboard = app.copyToClipboard;
  var unlockAchievement = app.unlockAchievement;
  var showToast = app.showToast;

  function updateChallengesProgressUI() {
    var list = window.CY_CHALLENGES || [];
    var el = $('sim-challenges-progress');
    if (!el) return;
    var solved = state.challenges.filter(function (id) {
      return list.some(function (ch) { return ch.id === id; });
    }).length;
    el.textContent = solved + ' / ' + list.length + ' решено';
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
        modalText: '',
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
        modalText: '',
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
        modalText: '',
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
        modalText: '',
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
        modalText: 'Авторизация прошла успешно',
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
        modalText: '',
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
        modalText: '',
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
        modalText: '',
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
        modalText: 'Авторизация прошла успешно',
        inspector: 'Внутри .then(($el) => ...) код выполняется строго ПОСЛЕ того, как очередь дойдёт до cy.get() и элемент появится в DOM.'
      }
    ];

    var sim = {
      simMode: 'demo', // demo | live
      phase: 'idle', // idle | queued | running | done
      execIdx: -1,
      selectedIdx: -1,
      timer: null,
      antipattern: false,
      liveSteps: [],
      liveError: '',
      activeSite: 'login', // login | shop
      manualOpen: false,
      inspectorOn: false,
      mobileViewport: false,
      selectedSelector: '',
      networkLogs: [],
      selectedAvatar: ''
    };

    function logNetwork(method, url, status, ms) {
      sim.networkLogs.unshift({
        method: method,
        url: url,
        status: status,
        ms: ms || (40 + Math.floor(Math.random() * 140))
      });
      if (sim.networkLogs.length > 25) sim.networkLogs.pop();
      renderNetworkLog();
    }

    function renderNetworkLog() {
      var countEl = $('sim-network-count');
      var listEl = $('sim-network-list');
      if (countEl) countEl.textContent = String(sim.networkLogs.length);
      if (!listEl) return;

      listEl.innerHTML = '';
      if (!sim.networkLogs.length) {
        listEl.innerHTML = '<li class="net-empty">Запросов пока нет — выполните действие в браузере.</li>';
        return;
      }

      sim.networkLogs.forEach(function (entry) {
        var li = document.createElement('li');
        li.className = 'net-row';
        var statusCls = entry.status >= 500 ? 'net-500' : entry.status >= 400 ? 'net-400' : 'net-200';
        li.innerHTML =
          '<span class="net-main">' +
            '<span class="net-status ' + statusCls + '">' + escapeHtml(String(entry.status)) + '</span>' +
            '<strong>' + escapeHtml(entry.method) + '</strong> ' +
            '<span>' + escapeHtml(entry.url) + '</span>' +
          '</span>' +
          '<span class="net-time">' + escapeHtml(String(entry.ms)) + ' ms</span>';
        listEl.appendChild(li);
      });
    }

    function updateLiveSiteLink() {
      var liveLink = $('sim-open-live-link');
      if (!liveLink) return;
      if (sim.activeSite === 'shop') {
        liveLink.href = 'https://pokemonbattle.ru/shop';
        liveLink.title = 'Открыть https://pokemonbattle.ru/shop в новой вкладке';
      } else {
        liveLink.href = 'https://login.qa.studio/';
        liveLink.title = 'Открыть https://login.qa.studio/ в новой вкладке';
      }
    }

    function setActiveSite(site, openNow) {
      sim.activeSite = site === 'shop' ? 'shop' : 'login';
      $('sim-site-login').classList.toggle('active', sim.activeSite === 'login');
      $('sim-site-shop').classList.toggle('active', sim.activeSite === 'shop');
      updateLiveSiteLink();

      if (openNow) {
        openManualSite();
      } else if (sim.manualOpen) {
        openManualSite();
      }
    }

    function syncManualLoginSubmitState() {
      var emailEl = $('sim-email-input');
      var passEl = $('sim-pass-input');
      var btnEl = $('sim-login-btn');
      if (!emailEl || !passEl || !btnEl) return;
      btnEl.disabled = !(emailEl.value.trim().length > 0 && passEl.value.length > 0);
    }

    function showShopView(viewId) {
      ['sim-shop-list-view', 'sim-shop-pay-view', 'sim-shop-3ds-view', 'sim-shop-result-view'].forEach(function (id) {
        var el = $(id);
        if (el) el.classList.toggle('hidden', id !== viewId);
      });
    }

    function openManualSite() {
      stopTimer();
      sim.manualOpen = true;
      var blankEl = $('sim-blank-page');
      var loginEl = $('sim-login-page');
      var shopEl = $('sim-shop-page');
      var urlBar = $('sim-url-bar');
      var snapBadge = $('sim-snapshot-badge');
      var inspectorText = $('sim-inspector-text');

      blankEl.classList.add('hidden');
      snapBadge.textContent = 'Live';

      if (sim.activeSite === 'login') {
        urlBar.textContent = 'https://login.qa.studio/';
        loginEl.classList.remove('hidden');
        shopEl.classList.add('hidden');
        $('sim-login-form-card').classList.remove('hidden');
        $('sim-forgot-card').classList.add('hidden');
        $('sim-modal').classList.add('hidden');
        $('sim-email-input').value = '';
        $('sim-pass-input').value = '';
        syncManualLoginSubmitState();
        logNetwork('GET', 'https://login.qa.studio/', 200, 62);
        inspectorText.textContent = 'Открыт интерактивный макет login.qa.studio. Введите данные вручную или включите «Локатор» вверху окна браузера.';
      } else {
        urlBar.textContent = 'https://pokemonbattle.ru/shop';
        loginEl.classList.add('hidden');
        shopEl.classList.remove('hidden');
        showShopView('sim-shop-list-view');
        $('sim-card-cvv').value = '';
        $('sim-3ds-input').value = '';
        logNetwork('GET', 'https://pokemonbattle.ru/shop', 200, 94);
        inspectorText.textContent = 'Открыт интерактивный макет магазина аватаров. Нажмите «Купить» для прохождения оплаты (CVV: 125, 3DS: 56456).';
      }
    }

    function currentSteps() {
      if (sim.simMode === 'live') return sim.liveSteps;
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
      sim.liveSteps = [];
      sim.liveError = '';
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
            if (sim.simMode === 'demo') {
              unlockAchievement(sim.antipattern ? 'antipattern-spotted' : 'simulator-explorer');
            }
          }
          renderSim();
          return sim.phase !== 'done';
        }
        sim.phase = 'done';
        if (sim.simMode === 'demo') {
          unlockAchievement(sim.antipattern ? 'antipattern-spotted' : 'simulator-explorer');
        }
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

      if (sim.simMode === 'live') {
        if (sim.liveError) {
          phaseBadge.textContent = 'Ошибка';
          banner.className = 'callout warn';
          banner.textContent = sim.liveError;
        } else if (sim.phase === 'idle') {
          phaseBadge.textContent = 'Редактор cy.*';
          banner.className = 'callout info';
          banner.innerHTML = 'Напишите команды <code>cy.*</code> выше и нажмите <strong>«Выполнить cy.*»</strong> или <strong>«Проверить задание»</strong>.';
        } else if (sim.phase === 'queued') {
          phaseBadge.textContent = '1. Очередь (' + steps.length + ')';
          banner.className = 'callout warn';
          banner.innerHTML = '<strong>Фаза 1 (Enqueue):</strong> Ваш код разобран, команды добавлены в Command Queue.';
        } else if (sim.phase === 'running') {
          phaseBadge.textContent = '2. Выполнение';
          banner.className = 'callout info';
          banner.innerHTML = '<strong>Фаза 2 (Execution):</strong> Симулятор выполняет ваши команды по очереди...';
        } else {
          var hasErr = steps.some(function (s) { return s.isError; });
          phaseBadge.textContent = hasErr ? 'Тест упал' : 'Выполнено';
          banner.className = hasErr ? 'callout warn' : 'callout tip';
          banner.innerHTML = hasErr
            ? 'Выполнение остановлено на упавшем шаге. Кликните по шагам в Command Log для просмотра DOM-снимков.'
            : '<strong>Готово!</strong> Все ваши команды прошли. Кликайте по строкам Command Log для Time Travel.';
        }
      } else if (sim.phase === 'idle') {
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
      var shopEl = $('sim-shop-page');
      var forgotCard = $('sim-forgot-card');
      var loginCard = $('sim-login-form-card');
      var forgotEmailEl = $('sim-forgot-email');
      var emailEl = $('sim-email-input');
      var passEl = $('sim-pass-input');
      var btnEl = $('sim-login-btn');
      var modalEl = $('sim-modal');
      var modalTitleEl = $('sim-modal-title');
      var cardNumEl = $('sim-card-number');
      var cardCvvEl = $('sim-card-cvv');
      var threedsEl = $('sim-3ds-input');
      var payTitleEl = $('sim-pay-title');
      var shopResultTitleEl = $('sim-shop-result-title');
      var shopResultDescEl = $('sim-shop-result-desc');
      var urlBar = $('sim-url-bar');
      var snapBadge = $('sim-snapshot-badge');
      var inspectorText = $('sim-inspector-text');

      [emailEl, passEl, btnEl, forgotEmailEl, cardNumEl, cardCvvEl, threedsEl].forEach(function (el) {
        if (el) el.classList.remove('sim-highlight-ring');
      });

      if (!step) {
        if (sim.manualOpen) return;
        urlBar.textContent = 'about:blank';
        snapBadge.textContent = 'Ожидание';
        blankEl.classList.remove('hidden');
        loginEl.classList.add('hidden');
        if (shopEl) shopEl.classList.add('hidden');
        btnEl.disabled = true;
        inspectorText.textContent = sim.simMode === 'live'
          ? 'Нажмите «Выполнить cy.*», чтобы прогнать ваш сценарий, или «Открыть сайт вручную».'
          : 'Нажмите «Шаг вперёд», «Запустить» или «Открыть сайт вручную».';
        return;
      }

      sim.manualOpen = false;
      var targetSite = step.site === 'shop' ? 'shop' : 'login';
      sim.activeSite = targetSite;
      $('sim-site-login').classList.toggle('active', targetSite === 'login');
      $('sim-site-shop').classList.toggle('active', targetSite === 'shop');
      updateLiveSiteLink();

      urlBar.textContent = step.url;
      snapBadge.textContent = 'Снимок #' + (idx + 1);
      inspectorText.textContent = step.inspector;

      if (!step.pageOpen) {
        blankEl.classList.remove('hidden');
        loginEl.classList.add('hidden');
        if (shopEl) shopEl.classList.add('hidden');
        btnEl.disabled = true;
        return;
      }

      blankEl.classList.add('hidden');

      if (targetSite === 'shop') {
        loginEl.classList.add('hidden');
        if (shopEl) shopEl.classList.remove('hidden');

        var shopView = step.shopView || 'list';
        if (shopView === 'pay') showShopView('sim-shop-pay-view');
        else if (shopView === '3ds') showShopView('sim-shop-3ds-view');
        else if (shopView === 'result') showShopView('sim-shop-result-view');
        else showShopView('sim-shop-list-view');

        if (payTitleEl) payTitleEl.textContent = 'Оплата: ' + (step.selectedAvatar || 'Аватар № 1');
        if (cardNumEl && step.cardNumber !== undefined) cardNumEl.value = step.cardNumber;
        if (cardCvvEl && step.cardCvv !== undefined) cardCvvEl.value = step.cardCvv;
        if (threedsEl && step.threeds !== undefined) threedsEl.value = step.threeds;
        if (shopResultTitleEl) shopResultTitleEl.textContent = step.shopResultTitle || 'Покупка прошла успешно';
        if (shopResultDescEl) shopResultDescEl.textContent = step.shopResultDesc || '';

        if (step.highlight === 'cardNumber' && cardNumEl) cardNumEl.classList.add('sim-highlight-ring');
        if (step.highlight === 'cardCvv' && cardCvvEl) cardCvvEl.classList.add('sim-highlight-ring');
        if (step.highlight === 'threeds' && threedsEl) threedsEl.classList.add('sim-highlight-ring');
        return;
      }

      if (shopEl) shopEl.classList.add('hidden');
      loginEl.classList.remove('hidden');

      var showForgot = !!step.forgotVisible;
      if (forgotCard) forgotCard.classList.toggle('hidden', !showForgot);
      if (loginCard) loginCard.classList.toggle('hidden', showForgot);
      if (forgotEmailEl && step.forgotEmail !== undefined) forgotEmailEl.value = step.forgotEmail;

      emailEl.value = step.email || '';
      passEl.value = step.pass || '';
      btnEl.disabled = !step.canSubmit;
      modalTitleEl.textContent = step.modalText || 'Авторизация прошла успешно';
      modalEl.classList.toggle('hidden', !step.modal);

      if (step.highlight === 'email') emailEl.classList.add('sim-highlight-ring');
      if (step.highlight === 'pass') passEl.classList.add('sim-highlight-ring');
      if (step.highlight === 'btn') btnEl.classList.add('sim-highlight-ring');
      if (step.highlight === 'forgotEmail' && forgotEmailEl) forgotEmailEl.classList.add('sim-highlight-ring');
    }

    // ---------- Live cy.* Mini-Runtime & Challenges ----------
    var LOGIN_SELECTORS = [
      '#form',
      '#mail',
      '#pass',
      '#loginButton',
      '#forgotEmailButton',
      'a.link',
      '.link',
      '#forgotForm',
      '#exitRestoreButton',
      '#forgotForm > .header',
      '#mailForgot',
      '#restoreEmailButton',
      '#message',
      '#exitMessageButton',
      '#exitMessageButton > .exitIcon',
      '#messageHeader'
    ];
    var SHOP_SELECTORS = [
      '.shop__item.available',
      '.shop__item.owned',
      '.shop__item.available > .shop__button',
      '.card_number',
      '.card_csv',
      '.payment_form_card_form .style_1_base_button_payment',
      '.threeds_number',
      '.payment_form_card .style_1_base_button_payment',
      '.payment_status_top_title'
    ];
    var VALID_SELECTORS = LOGIN_SELECTORS.concat(SHOP_SELECTORS);

    function runLiveCyCode(code, onComplete) {
      stopTimer();
      sim.liveError = '';
      var queuedOps = [];

      function makeChain(selector) {
        var chain = {
          type: function (text, opts) {
            queuedOps.push({
              kind: 'type',
              selector: selector,
              text: String(text === undefined ? '' : text),
              opts: opts || {},
              cmd: "cy.get('" + selector + "').type('" + (opts && opts.log === false ? '••••••' : text) + "')"
            });
            return chain;
          },
          clear: function () {
            queuedOps.push({
              kind: 'clear',
              selector: selector,
              cmd: "cy.get('" + selector + "').clear()"
            });
            return chain;
          },
          click: function () {
            queuedOps.push({
              kind: 'click',
              selector: selector,
              cmd: "cy.get('" + selector + "').click()"
            });
            return chain;
          },
          should: function (chainer, val, val2) {
            queuedOps.push({
              kind: 'should',
              selector: selector,
              chainer: chainer,
              val: val,
              val2: val2,
              cmd: "cy.get('" + selector + "').should('" + chainer + "'" + (val !== undefined ? ", '" + val + "'" : '') + ')'
            });
            return chain;
          },
          and: function (chainer, val, val2) {
            return chain.should(chainer, val, val2);
          }
        };
        return chain;
      }

      var miniCy = {
        visit: function (url) {
          var target = String(url || '/');
          queuedOps.push({
            kind: 'visit',
            url: target,
            cmd: "cy.visit('" + target + "')"
          });
          return makeChain('document');
        },
        get: function (selector) {
          var sel = String(selector || '').trim();
          queuedOps.push({
            kind: 'get',
            selector: sel,
            cmd: "cy.get('" + sel + "')"
          });
          return makeChain(sel);
        },
        contains: function (text) {
          var t = String(text || '');
          queuedOps.push({
            kind: 'contains',
            text: t,
            cmd: "cy.contains('" + t + "')"
          });
          return makeChain('contains');
        }
      };

      try {
        var fn = new Function('cy', code);
        fn(miniCy);
      } catch (err) {
        sim.phase = 'idle';
        sim.liveSteps = [];
        sim.liveError = 'Ошибка JS при чтении теста: ' + err.name + ': ' + err.message;
        renderSim();
        if (onComplete) onComplete({ passed: false, errorMsg: sim.liveError, passedCount: 0, totalCount: 0, domState: {} });
        return;
      }

      if (!queuedOps.length) {
        sim.phase = 'idle';
        sim.liveSteps = [];
        sim.liveError = 'Не найдено ни одной команды cy.* (например, cy.visit(\'/\')).';
        renderSim();
        if (onComplete) onComplete({ passed: false, errorMsg: sim.liveError, passedCount: 0, totalCount: 0, domState: {} });
        return;
      }

      var domState = {
        pageOpen: false,
        site: 'login',
        url: 'about:blank',
        email: '',
        pass: '',
        forgotVisible: false,
        forgotEmail: '',
        modalVisible: false,
        modalText: '',
        shopView: 'list',
        selectedAvatar: 'Аватар № 1',
        cardNumber: '4276000000000009',
        cardCvv: '',
        threeds: '',
        shopResultTitle: '',
        shopResultDesc: ''
      };

      function canSubmitNow() {
        return domState.email.length > 0 && domState.pass.length > 0;
      }

      function maskPass(p) {
        return p.replace(/./g, '•');
      }

      function isSelectorVisible(sel) {
        if (!domState.pageOpen) return false;
        if (domState.site === 'shop') {
          if (sel === '.shop__item.available' || sel === '.shop__item.owned' || sel === '.shop__item.available > .shop__button') {
            return domState.shopView === 'list';
          }
          if (sel === '.card_number' || sel === '.card_csv' || sel === '.payment_form_card_form .style_1_base_button_payment') {
            return domState.shopView === 'pay';
          }
          if (sel === '.threeds_number' || sel === '.payment_form_card .style_1_base_button_payment') {
            return domState.shopView === '3ds';
          }
          if (sel === '.payment_status_top_title') {
            return domState.shopView === 'result';
          }
          return false;
        }
        if (sel === '#messageHeader' || sel === '#message' || sel === '#exitMessageButton' || sel === '#exitMessageButton > .exitIcon') {
          return domState.modalVisible;
        }
        if (sel === '#forgotForm' || sel === '#exitRestoreButton' || sel === '#forgotForm > .header' || sel === '#mailForgot' || sel === '#restoreEmailButton') {
          return domState.forgotVisible;
        }
        if (LOGIN_SELECTORS.indexOf(sel) !== -1) {
          return !domState.forgotVisible;
        }
        return false;
      }

      function snapshot(cmd, label, highlight, inspector, isError) {
        return {
          cmd: cmd,
          snapshotLabel: label,
          site: domState.site,
          url: domState.url,
          pageOpen: domState.pageOpen,
          email: domState.email,
          pass: maskPass(domState.pass),
          canSubmit: canSubmitNow(),
          forgotVisible: domState.forgotVisible,
          forgotEmail: domState.forgotEmail,
          highlight: highlight || '',
          modal: domState.modalVisible,
          modalText: domState.modalText,
          shopView: domState.shopView,
          selectedAvatar: domState.selectedAvatar,
          cardNumber: domState.cardNumber,
          cardCvv: domState.cardCvv,
          threeds: domState.threeds,
          shopResultTitle: domState.shopResultTitle,
          shopResultDesc: domState.shopResultDesc,
          inspector: inspector,
          isError: !!isError
        };
      }

      var compiled = [];
      var failedError = '';
      var passedCount = 0;

      for (var i = 0; i < queuedOps.length; i++) {
        var op = queuedOps[i];
        if (op.kind === 'visit') {
          var lowerUrl = op.url.toLowerCase();
          var isShopUrl = lowerUrl.indexOf('pokemonbattle') !== -1 || lowerUrl.indexOf('shop') !== -1;
          domState.pageOpen = true;
          domState.site = isShopUrl ? 'shop' : 'login';
          if (isShopUrl) {
            domState.url = op.url.indexOf('http') === 0 ? op.url : 'https://pokemonbattle.ru/' + op.url.replace(/^\/+/, '');
            domState.shopView = 'list';
            domState.selectedAvatar = 'Аватар № 1';
            domState.cardNumber = '4276000000000009';
            domState.cardCvv = '';
            domState.threeds = '';
            domState.shopResultTitle = '';
            domState.shopResultDesc = '';
          } else {
            domState.url = op.url.indexOf('http') === 0 ? op.url : 'https://login.qa.studio' + (op.url.charAt(0) === '/' ? op.url : '/' + op.url);
            domState.email = '';
            domState.pass = '';
            domState.forgotVisible = false;
            domState.forgotEmail = '';
            domState.modalVisible = false;
            domState.modalText = '';
          }
          passedCount += 1;
          compiled.push(snapshot(op.cmd, 'visit', '', 'Страница ' + domState.url + ' открыта.', false));
          continue;
        }

        if (!domState.pageOpen) {
          failedError = 'Сначала откройте страницу через cy.visit(\'/\') перед ' + op.cmd;
          compiled.push(snapshot(op.cmd, 'Error', '', failedError, true));
          break;
        }

        if (op.kind === 'get') {
          var siteList = domState.site === 'shop' ? SHOP_SELECTORS : LOGIN_SELECTORS;
          if (siteList.indexOf(op.selector) === -1) {
            failedError = VALID_SELECTORS.indexOf(op.selector) !== -1
              ? 'Timed out retrying: элемент ' + op.selector + ' принадлежит другому сайту (' + (domState.site === 'shop' ? 'откройте login.qa.studio' : 'откройте pokemonbattle.ru/shop') + ').'
              : 'Timed out retrying: Expected to find element: ' + op.selector + ', but never found it.';
            compiled.push(snapshot(op.cmd, 'Not found', '', failedError, true));
            break;
          }
          var hl = op.selector === '#mail' ? 'email'
            : op.selector === '#pass' ? 'pass'
            : op.selector === '#loginButton' ? 'btn'
            : op.selector === '#mailForgot' ? 'forgotEmail'
            : op.selector === '.card_number' ? 'cardNumber'
            : op.selector === '.card_csv' ? 'cardCvv'
            : op.selector === '.threeds_number' ? 'threeds'
            : '';
          passedCount += 1;
          compiled.push(snapshot(op.cmd, 'found', hl, 'Элемент ' + op.selector + ' найден в DOM.', false));
        } else if (op.kind === 'clear') {
          if (op.selector === '#mail') {
            domState.email = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'email', 'Поле #mail очищено.', false));
          } else if (op.selector === '#pass') {
            domState.pass = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'pass', 'Поле #pass очищено.', false));
          } else if (op.selector === '#mailForgot') {
            if (!domState.forgotVisible) {
              failedError = 'cy.clear() failed: #mailForgot не виден (сначала нажмите #forgotEmailButton).';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.forgotEmail = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'forgotEmail', 'Поле #mailForgot очищено.', false));
          } else if (op.selector === '.card_number') {
            if (domState.shopView !== 'pay') {
              failedError = 'cy.clear() failed: форма оплаты не открыта.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.cardNumber = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'cardNumber', 'Поле номера карты очищено.', false));
          } else if (op.selector === '.card_csv') {
            if (domState.shopView !== 'pay') {
              failedError = 'cy.clear() failed: форма оплаты не открыта.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.cardCvv = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'cardCvv', 'Поле CVV очищено.', false));
          } else if (op.selector === '.threeds_number') {
            if (domState.shopView !== '3ds') {
              failedError = 'cy.clear() failed: экран 3DS не открыт.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.threeds = '';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'clear', 'threeds', 'Поле 3DS очищено.', false));
          } else {
            failedError = 'Метод .clear() не поддерживается для ' + op.selector + '.';
            compiled.push(snapshot(op.cmd, 'Error', '', failedError, true));
            break;
          }
        } else if (op.kind === 'type') {
          if (op.selector === '#mail') {
            domState.email += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'type', 'email', 'Введён email: ' + domState.email, false));
          } else if (op.selector === '#pass') {
            domState.pass += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, op.opts.log === false ? 'type (masked)' : 'type', 'pass', 'Пароль введён.' + (canSubmitNow() ? ' Кнопка #loginButton активна.' : ''), false));
          } else if (op.selector === '#mailForgot') {
            if (!domState.forgotVisible) {
              failedError = 'cy.type() failed: форма восстановления (#forgotForm) не открыта. Сначала нажмите #forgotEmailButton.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.forgotEmail += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'type', 'forgotEmail', 'Введён email для восстановления: ' + domState.forgotEmail, false));
          } else if (op.selector === '.card_number') {
            if (domState.shopView !== 'pay') {
              failedError = 'cy.type() failed: форма оплаты не открыта. Сначала нажмите .shop__item.available > .shop__button.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.cardNumber += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'type', 'cardNumber', 'Номер карты обновлён.', false));
          } else if (op.selector === '.card_csv') {
            if (domState.shopView !== 'pay') {
              failedError = 'cy.type() failed: форма оплаты не открыта. Сначала нажмите .shop__item.available > .shop__button.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.cardCvv += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'type', 'cardCvv', 'Введён CVV: ' + domState.cardCvv, false));
          } else if (op.selector === '.threeds_number') {
            if (domState.shopView !== '3ds') {
              failedError = 'cy.type() failed: экран подтверждения 3DS не открыт.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.threeds += op.text;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'type', 'threeds', 'Введён код 3DS: ' + domState.threeds, false));
          } else {
            failedError = 'Ввод .type() поддерживается для #mail, #pass, #mailForgot, .card_number, .card_csv, .threeds_number (получен ' + op.selector + ').';
            compiled.push(snapshot(op.cmd, 'Error', '', failedError, true));
            break;
          }
        } else if (op.kind === 'click') {
          if (op.selector === '#loginButton') {
            if (!canSubmitNow()) {
              failedError = 'cy.click() failed because #loginButton is disabled (заполните email и пароль).';
              compiled.push(snapshot(op.cmd, 'Disabled!', 'btn', failedError, true));
              break;
            }
            if (domState.email.indexOf('@') === -1) {
              domState.modalVisible = true;
              domState.modalText = 'Нужно исправить проблему валидации';
            } else if (domState.email === 'german@dolnikov.ru' && (domState.pass === 'iLoveqastudio1' || domState.pass === 'qa_one_love1')) {
              domState.modalVisible = true;
              domState.modalText = 'Авторизация прошла успешно';
            } else {
              domState.modalVisible = true;
              domState.modalText = 'Такого логина или пароля нет';
            }
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'click', 'btn', 'Клик по #loginButton → ответ: «' + domState.modalText + '».', false));
          } else if (op.selector === '#exitMessageButton' || op.selector === '#exitMessageButton > .exitIcon') {
            if (!domState.modalVisible) {
              failedError = 'cy.click() failed: модальное окно закрыто, крестик не виден.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.modalVisible = false;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'close modal', '', 'Клик по крестику закрыл модальное окно результата.', false));
          } else if (op.selector === '#forgotEmailButton') {
            domState.forgotVisible = true;
            domState.modalVisible = false;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'open forgot', '', 'Открыта форма восстановления пароля (#forgotForm).', false));
          } else if (op.selector === '#exitRestoreButton') {
            if (!domState.forgotVisible) {
              failedError = 'cy.click() failed: форма #forgotForm закрыта.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.forgotVisible = false;
            domState.modalVisible = false;
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'close forgot', '', 'Форма восстановления закрыта — возврат к форме логина.', false));
          } else if (op.selector === '#restoreEmailButton') {
            if (!domState.forgotVisible) {
              failedError = 'cy.click() failed: форма #forgotForm не открыта.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            if (domState.forgotEmail.trim().indexOf('@') === -1) {
              domState.modalVisible = true;
              domState.modalText = 'Нужно исправить проблему валидации';
            } else {
              domState.modalVisible = true;
              domState.modalText = 'Успешно отправили пароль на e-mail';
            }
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'restore', '', 'Клик по #restoreEmailButton → ответ: «' + domState.modalText + '».', false));
          } else if (op.selector === '.shop__item.available > .shop__button') {
            if (domState.shopView !== 'list') {
              failedError = 'cy.click() failed: список товаров не открыт.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.selectedAvatar = 'Аватар № 1';
            domState.cardCvv = '';
            domState.threeds = '';
            domState.shopResultTitle = '';
            domState.shopResultDesc = '';
            domState.shopView = 'pay';
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'buy', '', 'Переход к форме оплаты для «' + domState.selectedAvatar + '».', false));
          } else if (op.selector === '.payment_form_card_form .style_1_base_button_payment') {
            if (domState.shopView !== 'pay') {
              failedError = 'cy.click() failed: форма оплаты не открыта.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            var normalizedCard = domState.cardNumber.replace(/\s+/g, '');
            if (normalizedCard.length >= 16 && domState.cardCvv.trim() === '125') {
              domState.shopView = '3ds';
              passedCount += 1;
              compiled.push(snapshot(op.cmd, '3DS', '', 'Карта принята (200 OK). Открыто подтверждение 3DS.', false));
            } else {
              domState.shopView = 'result';
              domState.shopResultTitle = 'Ошибка оплаты (проверьте CVV = 125)';
              domState.shopResultDesc = 'Сервер вернул 400 Bad Request на проверке карты. Попробуйте тестовую карту 4276000000000009 и CVV 125.';
              passedCount += 1;
              compiled.push(snapshot(op.cmd, 'pay error', '', 'Ошибка оплаты: неверная карта или CVV !== 125.', false));
            }
          } else if (op.selector === '.payment_form_card .style_1_base_button_payment') {
            if (domState.shopView !== '3ds') {
              failedError = 'cy.click() failed: экран подтверждения 3DS не открыт.';
              compiled.push(snapshot(op.cmd, 'Not visible', '', failedError, true));
              break;
            }
            domState.shopView = 'result';
            if (domState.threeds.trim() === '56456') {
              domState.shopResultTitle = 'Покупка прошла успешно';
              domState.shopResultDesc = domState.selectedAvatar + ' добавлен в коллекцию тренера!';
            } else {
              domState.shopResultTitle = 'Неверный код 3DS';
              domState.shopResultDesc = 'Подсказка из ДЗ: тестовый код подтверждения — 56456.';
            }
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'confirm', '', 'Подтверждение 3DS → «' + domState.shopResultTitle + '».', false));
          } else {
            passedCount += 1;
            compiled.push(snapshot(op.cmd, 'click', '', 'Выполнен клик по ' + op.selector, false));
          }
        } else if (op.kind === 'contains') {
          var pageText = '';
          if (domState.site === 'shop') {
            if (domState.shopView === 'list') pageText = 'Магазин аватаров Аватар № 1 Аватар № 2 Аватар № 3 Купить Куплен';
            else if (domState.shopView === 'pay') pageText = 'Оплата аватара Номер карты CVV Оплатить';
            else if (domState.shopView === '3ds') pageText = 'Подтверждение 3DS Код из SMS Подтвердить';
            else pageText = domState.shopResultTitle + ' ' + domState.shopResultDesc;
          } else {
            pageText = (domState.modalVisible ? domState.modalText : '') +
              (domState.forgotVisible ? ' Восстановите пароль Отправить код' : ' Форма логина Войти Забыли пароль? qa.studio');
          }
          if (pageText.indexOf(op.text) === -1) {
            failedError = 'Timed out retrying: Expected to find content: \'' + op.text + '\', but never did.';
            compiled.push(snapshot(op.cmd, 'Assert FAIL', '', failedError, true));
            break;
          }
          passedCount += 1;
          compiled.push(snapshot(op.cmd, 'contains', '', 'Найден текст «' + op.text + '».', false));
        } else if (op.kind === 'should') {
          var ok = true;
          var reason = '';
          var ch = op.chainer;

          if (ch === 'be.visible') {
            ok = isSelectorVisible(op.selector);
            if (!ok) reason = 'Expected ' + op.selector + ' to be visible';
          } else if (ch === 'not.be.visible') {
            ok = !isSelectorVisible(op.selector);
            if (!ok) reason = 'Expected ' + op.selector + ' not to be visible';
          } else if (ch === 'be.disabled') {
            ok = op.selector === '#loginButton' && domState.site === 'login' && !canSubmitNow();
            if (!ok) reason = 'Expected ' + op.selector + ' to be disabled';
          } else if (ch === 'not.be.disabled') {
            ok = op.selector === '#loginButton' && domState.site === 'login' && canSubmitNow();
            if (!ok) reason = 'Expected ' + op.selector + ' not to be disabled';
          } else if (ch === 'contain' || ch === 'contain.text' || ch === 'include.text') {
            var expected = String(op.val || '');
            var targetText = '';
            if (op.selector === '#messageHeader' || op.selector === '#message') targetText = domState.modalText;
            else if (op.selector === '#forgotEmailButton') targetText = 'Забыли пароль?';
            else if (op.selector === '#forgotForm > .header') targetText = 'Восстановите пароль';
            else if (op.selector === '.payment_status_top_title') targetText = domState.shopResultTitle;
            else if (op.selector === '.shop__item.available') targetText = 'Купить';
            else if (op.selector === '.shop__item.owned') targetText = 'Куплен';
            ok = targetText.indexOf(expected) !== -1;
            if (!ok) reason = 'Expected ' + op.selector + ' (\'' + targetText + '\') to contain \'' + expected + '\'';
          } else if (ch === 'have.css') {
            ok = op.selector === '#forgotEmailButton' && op.val === 'color' && op.val2 === 'rgb(0, 85, 152)';
            if (!ok) reason = 'CSS property mismatch on ' + op.selector;
          } else if (ch === 'have.attr') {
            ok = op.val === 'disabled' ? (op.selector === '#loginButton' && !canSubmitNow()) : true;
            if (!ok) reason = 'Expected ' + op.selector + ' to have attr ' + op.val;
          } else {
            ok = false;
            reason = 'Неизвестный или неподдерживаемый чейнер в симуляторе: ' + ch;
          }

          if (!ok) {
            failedError = 'AssertionError: ' + reason;
            compiled.push(snapshot(op.cmd, 'Assert FAIL', '', failedError, true));
            break;
          }
          passedCount += 1;
          compiled.push(snapshot(op.cmd, 'assert OK', op.selector === '#loginButton' ? 'btn' : '', 'Проверка ' + op.cmd + ' пройдена!', false));
        }
      }

      sim.liveSteps = compiled;
      sim.phase = 'queued';
      sim.execIdx = -1;
      sim.selectedIdx = -1;
      renderSim();

      sim.timer = setInterval(function () {
        if (!advanceSim()) {
          stopTimer();
          if (onComplete) {
            onComplete({
              passed: !failedError,
              errorMsg: failedError,
              passedCount: passedCount,
              totalCount: queuedOps.length,
              domState: domState,
              isDisabled: !canSubmitNow(),
              site: domState.site,
              forgotVisible: domState.forgotVisible,
              shopView: domState.shopView,
              shopStatusTitle: domState.shopResultTitle
            });
          }
        }
      }, 350);
    }

    function initLiveChallenges() {
      var list = window.CY_CHALLENGES || [];
      var select = $('sim-challenge-select');
      var descEl = $('sim-challenge-desc');
      var codeInput = $('sim-code-input');
      var statusEl = $('sim-challenge-status');

      updateChallengesProgressUI();

      if (!list.length) {
        select.innerHTML = '<option value="">Нет заданий</option>';
        return;
      }

      select.innerHTML = '';
      list.forEach(function (ch) {
        var opt = document.createElement('option');
        opt.value = ch.id;
        opt.textContent = ch.title;
        select.appendChild(opt);
      });

      function loadChallenge(id) {
        var ch = list.find(function (c) { return c.id === id; }) || list[0];
        descEl.textContent = ch.description || '';
        codeInput.value = ch.starterCode || '';
        statusEl.classList.add('hidden');
        resetSim();
      }

      loadChallenge(list[0].id);

      select.addEventListener('change', function () {
        loadChallenge(select.value);
      });

      $('sim-reset-code-btn').addEventListener('click', function () {
        loadChallenge(select.value);
      });

      codeInput.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runLiveCyCode(codeInput.value);
          return;
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          var start = codeInput.selectionStart;
          var end = codeInput.selectionEnd;
          codeInput.value = codeInput.value.substring(0, start) + '  ' + codeInput.value.substring(end);
          codeInput.selectionStart = codeInput.selectionEnd = start + 2;
        }
      });

      $('sim-run-code-btn').addEventListener('click', function () {
        statusEl.classList.add('hidden');
        runLiveCyCode(codeInput.value);
      });

      $('sim-check-challenge-btn').addEventListener('click', function () {
        var ch = list.find(function (c) { return c.id === select.value; });
        if (!ch) return;
        statusEl.className = 'callout info';
        statusEl.classList.remove('hidden');
        statusEl.textContent = 'Выполняем команды и проверяем задание...';

        runLiveCyCode(codeInput.value, function (res) {
          var rules = ch.rules || ch;
          var errors = [];
          var requirePass = rules.requirePass !== false && ch.expectedSuccess !== false;
          var minSteps = rules.minSteps !== undefined ? rules.minSteps : (ch.minPassedSteps || 1);
          var expDisabled = rules.expectedButtonDisabled !== undefined ? rules.expectedButtonDisabled : ch.expectedDisabled;

          if (requirePass && !res.passed) {
            errors.push(res.errorMsg || 'Одна из команд или проверок завершилась с ошибкой.');
          }
          if (res.passedCount < minSteps) {
            errors.push('Выполнено слишком мало шагов (' + res.passedCount + ', ожидается минимум ' + minSteps + ').');
          }
          if (rules.expectedUrlIncludes && (!res.domState.url || res.domState.url.indexOf(rules.expectedUrlIncludes) === -1)) {
            errors.push('Ожидался URL с «' + rules.expectedUrlIncludes + '».');
          }
          if (rules.expectedModalVisible !== undefined && res.domState.modalVisible !== rules.expectedModalVisible) {
            errors.push(rules.expectedModalVisible ? 'Модальное окно результата должно быть открыто.' : 'Модальное окно результата должно быть закрыто.');
          }
          if (rules.expectedModalText && (!res.domState.modalText || res.domState.modalText.indexOf(rules.expectedModalText) === -1)) {
            errors.push('Ожидался текст результата «' + rules.expectedModalText + '».');
          }
          if (expDisabled !== undefined && res.isDisabled !== expDisabled) {
            errors.push(expDisabled ? 'Кнопка #loginButton должна оставаться disabled.' : 'Кнопка #loginButton должна быть активной.');
          }
          if (rules.expectedForgotVisible !== undefined && res.forgotVisible !== rules.expectedForgotVisible) {
            errors.push(rules.expectedForgotVisible ? 'Форма восстановления (#forgotForm) должна быть открыта.' : 'Форма восстановления (#forgotForm) должна быть закрыта.');
          }
          if (rules.expectedSite && res.site !== rules.expectedSite) {
            errors.push('Ожидался сайт «' + rules.expectedSite + '» (получен «' + res.site + '»).');
          }
          if (rules.expectedShopView && res.shopView !== rules.expectedShopView) {
            errors.push('Ожидался экран магазина «' + rules.expectedShopView + '» (получен «' + res.shopView + '»).');
          }
          if (rules.expectedStatusText && (!res.shopStatusTitle || res.shopStatusTitle.indexOf(rules.expectedStatusText) === -1)) {
            errors.push('Ожидался статус оплаты «' + rules.expectedStatusText + '».');
          }

          if (!errors.length) {
            if (state.challenges.indexOf(ch.id) === -1) {
              state.challenges.push(ch.id);
              safeStorageSet(STORAGE_CHALLENGES, JSON.stringify(state.challenges));
              updateChallengesProgressUI();
            }
            statusEl.className = 'callout tip';
            statusEl.textContent = '✓ Задание «' + ch.title + '» выполнено успешно!';
          } else {
            statusEl.className = 'callout warn';
            statusEl.textContent = 'Задание пока не пройдено: ' + errors.join(' ');
          }
        });
      });
    }

    function setSimMode(mode) {
      sim.simMode = mode;
      $('sim-mode-demo').classList.toggle('active', mode === 'demo');
      $('sim-mode-live').classList.toggle('active', mode === 'live');
      $('sim-demo-toolbar').classList.toggle('hidden', mode !== 'demo');
      $('sim-live-panel').classList.toggle('hidden', mode !== 'live');
      resetSim();
    }

    $('sim-mode-demo').addEventListener('click', function () { setSimMode('demo'); });
    $('sim-mode-live').addEventListener('click', function () { setSimMode('live'); });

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

    $('sim-reset-btn').addEventListener('click', function () {
      sim.manualOpen = false;
      resetSim();
    });

    $('sim-antipattern-toggle').addEventListener('change', function (e) {
      sim.antipattern = e.target.checked;
      sim.manualOpen = false;
      resetSim();
    });

    // ---------- Mini-Browser Interactive Wiring ----------
    $('sim-site-login').addEventListener('click', function () { setActiveSite('login', true); });
    $('sim-site-shop').addEventListener('click', function () { setActiveSite('shop', true); });
    $('sim-open-manual-btn').addEventListener('click', openManualSite);
    $('sim-reload-btn').addEventListener('click', openManualSite);

    // Manual login.qa.studio form
    $('sim-email-input').addEventListener('input', syncManualLoginSubmitState);
    $('sim-pass-input').addEventListener('input', syncManualLoginSubmitState);

    $('sim-login-btn').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      var email = $('sim-email-input').value.trim();
      var pass = $('sim-pass-input').value;
      var modalTitle = $('sim-modal-title');
      if (email.indexOf('@') === -1) {
        logNetwork('POST', 'https://login.qa.studio/login', 400, 74);
        modalTitle.textContent = 'Нужно исправить проблему валидации';
      } else if (email === 'german@dolnikov.ru' && (pass === 'iLoveqastudio1' || pass === 'qa_one_love1')) {
        logNetwork('POST', 'https://login.qa.studio/login', 200, 118);
        modalTitle.textContent = 'Авторизация прошла успешно';
      } else {
        logNetwork('POST', 'https://login.qa.studio/login', 400, 96);
        modalTitle.textContent = 'Такого логина или пароля нет';
      }
      $('sim-modal').classList.remove('hidden');
      $('sim-inspector-text').textContent = 'Отправлен виртуальный POST /login → «' + modalTitle.textContent + '».';
    });

    $('sim-forgot-btn').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      $('sim-login-form-card').classList.add('hidden');
      $('sim-forgot-card').classList.remove('hidden');
      $('sim-modal').classList.add('hidden');
    });

    $('sim-forgot-close').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      $('sim-forgot-card').classList.add('hidden');
      $('sim-login-form-card').classList.remove('hidden');
    });

    $('sim-restore-btn').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      var mail = $('sim-forgot-email').value.trim();
      if (mail.indexOf('@') === -1) {
        logNetwork('POST', 'https://login.qa.studio/restore', 400, 68);
        $('sim-modal-title').textContent = 'Нужно исправить проблему валидации';
      } else {
        logNetwork('POST', 'https://login.qa.studio/restore', 200, 105);
        $('sim-modal-title').textContent = 'Успешно отправили пароль на e-mail';
      }
      $('sim-modal').classList.remove('hidden');
    });

    $('sim-modal-close').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      $('sim-modal').classList.add('hidden');
    });

    document.querySelectorAll('a.sim-footer-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });

    // Manual pokemonbattle.ru/shop mock
    document.querySelectorAll('.shop-mock-buy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (sim.inspectorOn) return;
        sim.selectedAvatar = btn.getAttribute('data-avatar') || 'Аватар';
        var price = btn.getAttribute('data-price') || '';
        $('sim-pay-title').textContent = 'Оплата: ' + sim.selectedAvatar + (price ? ' (' + price + ')' : '');
        showShopView('sim-shop-pay-view');
      });
    });

    $('sim-shop-back').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      showShopView('sim-shop-list-view');
    });

    $('sim-pay-submit').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      var card = $('sim-card-number').value.replace(/\s+/g, '');
      var cvv = $('sim-card-cvv').value.trim();
      if (card.length < 16 || cvv !== '125') {
        logNetwork('POST', 'https://api.pokemonbattle.ru/v2/luhn_check', 400, 82);
        $('sim-shop-result-title').textContent = 'Ошибка оплаты (проверьте CVV = 125)';
        $('sim-shop-result-desc').textContent = 'Сервер вернул 400 Bad Request на проверке карты. Попробуйте тестовую карту 4276000000000009 и CVV 125.';
        showShopView('sim-shop-result-view');
        return;
      }
      logNetwork('POST', 'https://api.pokemonbattle.ru/v2/luhn_check', 200, 89);
      showShopView('sim-shop-3ds-view');
    });

    $('sim-3ds-submit').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      var code = $('sim-3ds-input').value.trim();
      if (code === '56456') {
        logNetwork('POST', 'https://api.pokemonbattle.ru/v2/payments', 200, 145);
        $('sim-shop-result-title').textContent = 'Покупка прошла успешно';
        $('sim-shop-result-desc').textContent = sim.selectedAvatar + ' добавлен в коллекцию тренера!';
      } else {
        logNetwork('POST', 'https://api.pokemonbattle.ru/v2/payments', 400, 112);
        $('sim-shop-result-title').textContent = 'Неверный код 3DS';
        $('sim-shop-result-desc').textContent = 'Подсказка из ДЗ: тестовый код подтверждения — 56456.';
      }
      showShopView('sim-shop-result-view');
    });

    $('sim-shop-done-btn').addEventListener('click', function () {
      if (sim.inspectorOn) return;
      showShopView('sim-shop-list-view');
    });

    // Viewport toggle (Desktop / Mobile 375px)
    $('sim-viewport-toggle').addEventListener('click', function () {
      sim.mobileViewport = !sim.mobileViewport;
      $('sim-viewport-frame').classList.toggle('mobile', sim.mobileViewport);
      $('sim-viewport-toggle').classList.toggle('active', sim.mobileViewport);
      $('sim-viewport-toggle').textContent = sim.mobileViewport ? 'Mobile 375px' : 'Desktop';
    });

    // Network panel toggle & clear
    $('sim-network-toggle').addEventListener('click', function () {
      var panel = $('sim-network-panel');
      var isHidden = panel.classList.toggle('hidden');
      $('sim-network-toggle').classList.toggle('active', !isHidden);
    });
    $('sim-network-clear-btn').addEventListener('click', function () {
      sim.networkLogs = [];
      renderNetworkLog();
    });

    // DevTools Locator Inspector
    var lastHoverEl = null;
    function clearInspectorHover() {
      if (lastHoverEl) {
        lastHoverEl.classList.remove('sim-inspect-hover');
        lastHoverEl = null;
      }
    }

    $('sim-inspector-toggle').addEventListener('click', function () {
      sim.inspectorOn = !sim.inspectorOn;
      $('sim-inspector-toggle').classList.toggle('active', sim.inspectorOn);
      $('sim-browser').classList.toggle('inspector-active', sim.inspectorOn);
      $('sim-devtools-bar').classList.toggle('hidden', !sim.inspectorOn);
      if (sim.inspectorOn && !sim.manualOpen && sim.phase === 'idle') {
        openManualSite();
      }
      if (!sim.inspectorOn) {
        clearInspectorHover();
      }
    });

    var viewportEl = $('sim-viewport');
    viewportEl.addEventListener('mouseover', function (e) {
      if (!sim.inspectorOn) return;
      var target = e.target.closest('[data-inspect-selector]');
      if (!target) {
        clearInspectorHover();
        return;
      }
      if (lastHoverEl !== target) {
        clearInspectorHover();
        lastHoverEl = target;
        target.classList.add('sim-inspect-hover');
        $('sim-devtools-tag').textContent = target.getAttribute('data-inspect-tag') || '';
        $('sim-devtools-selector').textContent = target.getAttribute('data-inspect-selector') || '';
      }
    });

    viewportEl.addEventListener('click', function (e) {
      if (!sim.inspectorOn) return;
      var target = e.target.closest('[data-inspect-selector]');
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      sim.selectedSelector = target.getAttribute('data-inspect-selector') || '';
      $('sim-devtools-tag').textContent = target.getAttribute('data-inspect-tag') || '';
      $('sim-devtools-selector').textContent = sim.selectedSelector;
      $('sim-copy-selector-btn').disabled = !sim.selectedSelector;
      $('sim-insert-selector-btn').disabled = !sim.selectedSelector;
    }, true);

    $('sim-copy-selector-btn').addEventListener('click', function () {
      if (!sim.selectedSelector) return;
      copyToClipboard("cy.get('" + sim.selectedSelector + "')", $('sim-copy-selector-btn'));
    });

    $('sim-insert-selector-btn').addEventListener('click', function () {
      if (!sim.selectedSelector) return;
      setSimMode('live');
      var ta = $('sim-code-input');
      var snippet = "cy.get('" + sim.selectedSelector + "')";
      ta.value = (ta.value ? ta.value.replace(/\s*$/, '') + '\n' : '') + snippet;
      ta.focus();
      showToast('Добавлено в редактор: ' + snippet);
    });

    initLiveChallenges();
    renderNetworkLog();
    resetSim();
  }


  app.updateChallengesProgressUI = updateChallengesProgressUI;
  app.initSimulator = initSimulator;

  // ---------- Bootstrap ----------
  // ---------- Real Cypress Local Runner Bridge ----------
  function initRealCypressRunner() {
    var panel = $('real-cypress-panel');
    var statusEl = $('real-cy-status');
    var hintEl = $('real-cy-hint');
    var specEl = $('real-cy-spec');
    var runBtn = $('real-cy-run-btn');
    var openBtn = $('real-cy-open-btn');
    var outputEl = $('real-cy-output');
    if (!panel || !statusEl || !runBtn || !openBtn || !specEl || !outputEl) return;

    var isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (!isHttp || typeof window.fetch !== 'function') {
      return;
    }

    var isLocalHost = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
    if (!isLocalHost) {
      return;
    }

    window.fetch('/api/health', { cache: 'no-store' })
      .then(function (resp) {
        if (!resp.ok) throw new Error('offline');
        return resp.json();
      })
      .then(function (data) {
        if (!data || !data.ok || data.mode !== 'local-runner') return;
        statusEl.textContent = 'Подключён локальный Cypress';
        statusEl.classList.add('connected');
        if (hintEl) {
          hintEl.textContent = 'Выберите реальный автотест и запустите его в локальном Cypress — вывод терминала появится ниже.';
        }
        runBtn.disabled = false;
        openBtn.disabled = false;

        openBtn.addEventListener('click', function () {
          openBtn.disabled = true;
          window.fetch('/api/open', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              if (app.showToast) app.showToast(res.message || 'Открывается Cypress UI...');
            })
            .catch(function () {
              if (app.showToast) app.showToast('Не удалось открыть Cypress UI.');
            })
            .finally(function () {
              openBtn.disabled = false;
            });
        });

        var shotsEl = $('real-cy-screenshots');

        function setStatus(text, stateCls) {
          statusEl.textContent = text;
          statusEl.classList.remove('connected', 'running', 'failed');
          if (stateCls) statusEl.classList.add(stateCls);
        }

        function renderScreenshots(files) {
          if (!shotsEl) return;
          shotsEl.innerHTML = '';
          if (!files || !files.length) {
            shotsEl.classList.add('hidden');
            return;
          }
          shotsEl.classList.remove('hidden');
          files.slice(0, 6).forEach(function (relPath) {
            var shotUrl = '/api/screenshot/' + relPath.split('/').map(encodeURIComponent).join('/');
            var card = document.createElement('button');
            card.type = 'button';
            card.className = 'real-cy-shot-card';
            var img = document.createElement('img');
            img.src = shotUrl;
            img.alt = relPath;
            img.className = 'real-cy-shot-img';
            var label = document.createElement('span');
            label.textContent = relPath.split('/').pop();
            card.appendChild(img);
            card.appendChild(label);
            card.addEventListener('click', function () {
              var lbImg = $('lightbox-img');
              var lbCap = $('lightbox-caption');
              var lbModal = $('lightbox-modal');
              if (lbImg && lbCap && lbModal) {
                lbImg.src = shotUrl;
                lbImg.alt = relPath;
                lbCap.textContent = relPath;
                if (app.openAccessibleModal) app.openAccessibleModal(lbModal, $('lightbox-close'));
                else lbModal.classList.remove('hidden');
              }
            });
            shotsEl.appendChild(card);
          });
        }

        function parseDoneMarker(rawText) {
          var marker = '\n__CYPRESS_DONE__:';
          var idx = rawText.lastIndexOf(marker);
          if (idx === -1) {
            return { cleanText: rawText, meta: null };
          }
          var clean = rawText.slice(0, idx).replace(/\s+$/, '') + '\n';
          var jsonStr = rawText.slice(idx + marker.length).trim().split('\n')[0];
          try {
            return { cleanText: clean, meta: JSON.parse(jsonStr) };
          } catch (_) {
            return { cleanText: clean, meta: null };
          }
        }

        runBtn.addEventListener('click', function () {
          var target = specEl.value;
          runBtn.disabled = true;
          outputEl.classList.remove('hidden');
          outputEl.textContent = 'Запуск реального Cypress...\n';
          if (shotsEl) {
            shotsEl.innerHTML = '';
            shotsEl.classList.add('hidden');
          }
          setStatus('Выполняется...', 'running');

          window.fetch('/api/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ target: target })
          })
            .then(function (resp) {
              if (!resp.ok) {
                return resp.json().then(function (e) {
                  throw new Error(e.error || ('HTTP ' + resp.status));
                });
              }
              if (!resp.body || !resp.body.getReader) {
                return resp.text();
              }
              var reader = resp.body.getReader();
              var decoder = new TextDecoder('utf-8');
              var fullText = '';

              function pump() {
                return reader.read().then(function (chunk) {
                  if (chunk.done) return fullText;
                  fullText += decoder.decode(chunk.value, { stream: true });
                  var preview = parseDoneMarker(fullText);
                  outputEl.textContent = preview.cleanText;
                  outputEl.scrollTop = outputEl.scrollHeight;
                  return pump();
                });
              }
              return pump();
            })
            .then(function (finalText) {
              var parsed = parseDoneMarker(String(finalText || ''));
              outputEl.textContent = parsed.cleanText;
              outputEl.scrollTop = outputEl.scrollHeight;

              if (parsed.meta && typeof parsed.meta.exitCode === 'number') {
                var sec = (Math.max(0, Number(parsed.meta.durationMs) || 0) / 1000).toFixed(1);
                if (parsed.meta.exitCode === 0) {
                  setStatus('Прошёл за ' + sec + ' с', 'connected');
                  renderScreenshots([]);
                } else {
                  setStatus('Упал (код ' + parsed.meta.exitCode + ') за ' + sec + ' с', 'failed');
                  window.fetch('/api/screenshots', { cache: 'no-store' })
                    .then(function (r) { return r.ok ? r.json() : { files: [] }; })
                    .then(function (d) { renderScreenshots(d.files || []); })
                    .catch(function () {});
                }
              } else {
                setStatus('Завершён', 'connected');
              }
            })
            .catch(function (err) {
              outputEl.textContent += '\n[Ошибка] ' + err.message + '\n';
              setStatus('Ошибка запуска', 'failed');
            })
            .finally(function () {
              runBtn.disabled = false;
            });
        });
      })
      .catch(function () {
        // Stay cleanly in offline mode when served without portal-server.js
      });
  }

  function init() {
    app.initTheme();
    app.initModeTabs();
    app.initDrawer();
    app.initProgressControls();
    app.initReadingScroll();
    app.initLightbox();
    app.initGlossary();
    app.initAchievements();
    app.initSearch();
    app.initSandbox();
    initSimulator();
    app.initExam();
    if (app.initReadiness) app.initReadiness();
    initRealCypressRunner();

    if (!modules.length) {
      $('reader-empty').classList.remove('hidden');
      $('lesson-article').classList.add('hidden');
      app.updateProgressUI();
      return;
    }

    var savedModule = safeStorageGet(STORAGE_ACTIVE_MODULE, modules[0].id);
    var exists = modules.some(function (m) { return m.id === savedModule; });
    app.selectModule(exists ? savedModule : modules[0].id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
