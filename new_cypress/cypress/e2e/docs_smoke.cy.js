describe('Smoke-проверка интерактивного учебника docs/index.html', function () {
  it('Загружает все 12 модулей, JS-модули, ассеты, a11y, поиск, подсветку, 18 пресетов, 16 заданий, словарь, достижения и экзамен без JS-ошибок', function () {
    const pageErrors = [];

    cy.readFile('../docs/index.html').then((html) => {
      // В index.html не должно быть inline onclick= и ссылок на удалённый app.js
      expect(html).to.not.match(/\bonclick\s*=/i);
      expect(html).to.not.include('src="app.js"');

      cy.readFile('../docs/styles.css').then((css) => {
        cy.readFile('../docs/data_part1.js').then((part1) => {
          cy.readFile('../docs/data_part2.js').then((part2) => {
            // Все <img src="..."> в data_part1.js и data_part2.js ведут внутрь docs/ (без ../) и существуют на диске
            const imgRegex = /<img\b[^>]*\bsrc=["']([^"']+)["']/gi;
            const imgSources = [];
            for (const source of [part1, part2]) {
              let match;
              while ((match = imgRegex.exec(source)) !== null) {
                imgSources.push(match[1]);
              }
            }
            expect(imgSources).to.have.length(13);
            const screenshotSrcs = imgSources.filter((src) => src.startsWith('assets/screenshots/'));
            expect(screenshotSrcs).to.have.length(6);
            screenshotSrcs.forEach((src) => {
              expect(src, `screenshot ${src}`).to.match(/\.svg$/i);
            });
            imgSources.forEach((src) => {
              expect(src, `img src ${src}`).to.not.include('..');
              expect(src, `img src ${src}`).to.not.match(/^(https?:|data:|\/)/i);
              cy.readFile(`../docs/${src}`, null).its('length').should('be.greaterThan', 0);
            });

            cy.readFile('../docs/js/core.js').then((coreJs) => {
              cy.readFile('../docs/js/reader.js').then((readerJs) => {
                cy.readFile('../docs/js/sandbox.js').then((sandboxJs) => {
                  cy.readFile('../docs/js/simulator.js').then((simulatorJs) => {
                    cy.window().then((win) => {
                      win.addEventListener('error', (event) => {
                        pageErrors.push(event.message || String(event.error));
                      });

                      const strippedHtml = html
                        .replace('<link rel="stylesheet" href="styles.css">', `<style>${css}</style>`)
                        .replace('<script src="data_part1.js"></script>', '')
                        .replace('<script src="data_part2.js"></script>', '')
                        .replace('<script src="js/core.js"></script>', '')
                        .replace('<script src="js/reader.js"></script>', '')
                        .replace('<script src="js/sandbox.js"></script>', '')
                        .replace('<script src="js/simulator.js"></script>', '');

                      win.document.open();
                      win.document.write(strippedHtml);
                      win.document.close();

                      new win.Function(part1)();
                      new win.Function(part2)();
                      new win.Function(coreJs)();
                      new win.Function(readerJs)();
                      new win.Function(sandboxJs)();
                      new win.Function(simulatorJs)();
                    });
                  });
                });
              });
            });
          });
        });
      });
    });

    // Входной тест готовности: открытие, блокировка скролла, 12 вопросов, собственный скролл и результат
    cy.get('#readiness-cta-badge').should('contain', 'Не пройден');
    cy.get('#open-readiness-btn').click();
    cy.get('body').should('have.class', 'modal-open');
    cy.get('#readiness-questions .readiness-q-card').should('have.length', 12);
    cy.get('#readiness-body').should('have.css', 'overflow-y', 'auto').then(($b) => {
      expect($b[0].scrollHeight).to.be.greaterThan($b[0].clientHeight);
      $b[0].scrollTop = 200;
      expect($b[0].scrollTop).to.be.greaterThan(0);
    });
    for (let i = 0; i < 12; i++) {
      cy.get('#readiness-questions .readiness-q-card').eq(i).find('.quiz-option').eq(1).click();
    }
    cy.get('#readiness-progress').should('contain', '12 / 12 отвечено');
    cy.get('#readiness-submit-btn').click();
    cy.get('#readiness-result-pane').should('be.visible');
    cy.get('#readiness-breakdown .readiness-pillar-row').should('have.length', 4);
    cy.get('#readiness-close').click();
    cy.get('body').should('not.have.class', 'modal-open');
    cy.get('#readiness-cta-badge').should('contain', 'Пройдено:');

    // Базовые элементы курса и контролы экспорта/импорта прогресса
    cy.get('#module-list button').should('have.length', 12);
    cy.get('#progress-text').should('contain', '0 / 12');
    cy.get('.route-cards .route-card').should('have.length', 3);
    cy.get('.route-card[data-route-module="06-practice"]').click();
    cy.get('#lesson-number').should('contain', '06');
    cy.get('#module-list .module-num').contains('00').closest('button').click();

    // Переход к чек-листу локального окружения в модуле 03
    cy.get('.setup-jump-link[data-route-module="03-setup-ui"]').click();
    cy.get('#lesson-number').should('contain', '03');
    cy.get('[data-env-checklist] input[type="checkbox"]').should('have.length', 10);
    cy.get('#env-checklist-progress').should('contain', '0 / 10');
    cy.get('[data-env-step="node-fnm"]').check({ force: true });
    cy.get('#env-checklist-progress').should('contain', '1 / 10');
    cy.get('#lesson-content').should('contain', 'Живые грабли установки');
    cy.get('#module-list .module-num').contains('00').closest('button').click();
    cy.get('#module-list .module-num').contains('03').closest('button').click();
    cy.get('#env-checklist-progress').should('contain', '1 / 10');
    cy.get('#module-list .module-num').contains('00').closest('button').click();

    cy.get('#reading-progress-bar').should('exist');
    cy.get('#lesson-toc a').should('have.length.greaterThan', 0);
    cy.get('#export-progress-btn').should('exist');
    cy.get('#import-progress-btn').should('exist');
    cy.get('#import-progress-input').should('exist');

    // Исходное состояние aria-selected на верхних вкладках
    cy.get('#tab-reader').should('have.attr', 'aria-selected', 'true');
    cy.get('#tab-sandbox').should('have.attr', 'aria-selected', 'false');
    cy.get('#tab-simulator').should('have.attr', 'aria-selected', 'false');
    cy.get('#tab-exam').should('have.attr', 'aria-selected', 'false');

    // Поиск по урокам и очистка
    cy.get('#search-input').type('ts_example.cy.ts');
    cy.get('#search-results').should('be.visible');
    cy.get('#search-results .search-result-item').should('have.length.greaterThan', 0);
    cy.get('#search-clear-btn').should('be.visible').click();
    cy.get('#search-input').should('have.value', '');
    cy.get('#search-results').should('have.class', 'hidden');

    // Подсветка синтаксиса YAML (модуль 07) и TypeScript (модуль 08)
    cy.contains('#module-list .module-num', '07').closest('button').click();
    cy.get('#lesson-content pre code.language-yaml span[class^="tok-"]').should('have.length.greaterThan', 0);
    cy.contains('#module-list .module-num', '08').closest('button').click();
    cy.get('#lesson-content pre code.language-ts span[class^="tok-"]').should('have.length.greaterThan', 0);

    // Новые модули 10 (API / контракты / отчёты) и 11 (Playwright vs Cypress)
    cy.contains('#module-list .module-num', '10').closest('button').click();
    cy.get('#lesson-title').should('contain', 'API');
    cy.get('#lesson-content pre code.language-yaml span[class^="tok-"]').should('have.length.greaterThan', 0);
    cy.get('#quiz-questions .quiz-card').should('have.length.greaterThan', 0);
    cy.contains('#module-list .module-num', '11').closest('button').click();
    cy.get('#lesson-title').should('contain', 'Playwright');
    cy.get('#lesson-content table').should('have.length.greaterThan', 0);
    cy.get('#quiz-questions .quiz-card').should('have.length.greaterThan', 0);

    // JS-песочница и проверка aria-selected
    cy.get('#tab-sandbox').click().should('have.attr', 'aria-selected', 'true');
    cy.get('#tab-reader').should('have.attr', 'aria-selected', 'false');
    cy.get('#preset-select option').should('have.length', 18);
    cy.get('#sandbox-run-btn').click();
    cy.get('#sandbox-output .console-line').should('have.length.greaterThan', 0);
    cy.get('#preset-select').select('reduce-summary');
    cy.get('#sandbox-run-btn').click();
    cy.get('#sandbox-output .console-line').should('have.length.greaterThan', 0);

    // Симулятор Cypress, мини-браузер, инспектор локаторов и Network Log
    cy.get('#tab-simulator').click().should('have.attr', 'aria-selected', 'true');
    cy.get('#tab-sandbox').should('have.attr', 'aria-selected', 'false');
    cy.get('#sim-command-log').should('be.visible');
    cy.get('#sim-challenges-progress').should('contain', '/ 16');
    cy.get('#real-cypress-panel').should('be.visible');
    cy.get('#real-cy-spec option').should('have.length', 8);
    cy.get('#real-cy-status').should('exist');
    cy.get('#real-cy-screenshots').should('exist');
    cy.get('#sim-challenge-select option').should('have.length', 16);
    cy.get('#sim-challenge-select option[value="ch-forgot-valid"]').should('exist');
    cy.get('#sim-challenge-select option[value="ch-shop-success"]').should('exist');

    // Ручное открытие login.qa.skb и отправка формы
    cy.get('#sim-open-live-link').should('have.attr', 'href', 'https://login.qa.skb/');
    cy.get('#sim-open-live-link').should('have.attr', 'target', '_blank');
    cy.get('#sim-open-manual-btn').click();
    cy.get('#sim-login-page').should('be.visible');
    cy.get('#sim-email-input').type('student@qa.skb');
    cy.get('#sim-pass-input').type('SkbPass2026!');
    cy.get('#sim-login-btn').should('not.be.disabled').click();
    cy.get('#sim-modal').should('be.visible');
    cy.get('#sim-modal-title').should('contain', 'Авторизация прошла успешно');
    cy.get('#sim-modal-close').click();
    cy.get('#sim-modal').should('not.be.visible');

    // Ручной сценарий #forgotForm
    cy.get('#sim-forgot-btn').should('have.attr', 'data-inspect-selector', '#forgotEmailButton').click();
    cy.get('#sim-forgot-card').should('be.visible').and('have.attr', 'data-inspect-selector', '#forgotForm');
    cy.get('#sim-forgot-email').should('have.attr', 'data-inspect-selector', '#mailForgot').type('student@qa.skb');
    cy.get('#sim-restore-btn').should('have.attr', 'data-inspect-selector', '#restoreEmailButton').click();
    cy.get('#sim-modal').should('be.visible');
    cy.get('#sim-modal-title').should('contain', 'Успешно отправили пароль на e-mail');
    cy.get('#sim-modal-close').click();
    cy.get('#sim-forgot-close').click();
    cy.get('#sim-forgot-card').should('not.be.visible');

    // Network Log
    cy.get('#sim-network-toggle').click();
    cy.get('#sim-network-panel').should('be.visible');
    cy.get('#sim-network-list .net-row').should('have.length.greaterThan', 0);

    // Вкладка dinabots.skb/shop и оплата
    cy.get('#sim-site-shop').click();
    cy.get('#sim-open-live-link').should('have.attr', 'href', 'https://dinabots.skb/shop');
    cy.get('#sim-shop-page').should('be.visible');
    cy.get('.shop-mock-buy').first().click();
    cy.get('#sim-shop-pay-view').should('be.visible');
    cy.get('#sim-card-cvv').type('125');
    cy.get('#sim-pay-submit').click();
    cy.get('#sim-shop-3ds-view').should('be.visible');
    cy.get('#sim-3ds-input').type('56456');
    cy.get('#sim-3ds-submit').click();
    cy.get('#sim-shop-result-title').should('contain', 'Покупка прошла успешно');

    // Переключатель Desktop / Mobile 375px
    cy.get('#sim-viewport-toggle').click();
    cy.get('#sim-viewport-frame').should('have.class', 'mobile');
    cy.get('#sim-viewport-toggle').click();
    cy.get('#sim-viewport-frame').should('not.have.class', 'mobile');

    // Инспектор локаторов (DevTools) и вставка shop-селектора в редактор cy.*
    cy.get('#sim-inspector-toggle').click();
    cy.get('#sim-devtools-bar').should('be.visible');
    cy.get('#sim-shop-result-title').click();
    cy.get('#sim-devtools-selector').should('contain', '.payment_status_top_title');
    cy.get('#sim-copy-selector-btn').should('not.be.disabled');
    cy.get('#sim-insert-selector-btn').should('not.be.disabled').click();
    cy.get('#sim-inspector-toggle').click();
    cy.get('#sim-code-input').invoke('val').should('include', "cy.get('.payment_status_top_title')");

    // Живой режим cy.*: проверка задания ch-forgot-valid через #sim-check-challenge-btn
    cy.get('#sim-mode-live').click();
    cy.get('#sim-live-panel').should('be.visible');
    cy.get('#sim-challenge-select').select('ch-forgot-valid');
    cy.get('#sim-code-input')
      .invoke('val', [
        "cy.visit('/');",
        "cy.get('#forgotEmailButton').click();",
        "cy.get('#mailForgot').type('student@qa.skb');",
        "cy.get('#restoreEmailButton').click();",
        "cy.get('#messageHeader').should('contain', 'Успешно отправили пароль на e-mail');"
      ].join('\n'))
      .trigger('input');
    cy.get('#sim-check-challenge-btn').click();
    cy.get('#sim-challenge-status', { timeout: 8000 }).should('be.visible').and('have.class', 'tip');
    cy.get('#sim-forgot-card').should('be.visible');
    cy.get('#sim-modal').should('be.visible');

    // Живой режим cy.*: проверка задания ch-shop-success через #sim-check-challenge-btn
    cy.get('#sim-challenge-select').select('ch-shop-success');
    cy.get('#sim-code-input')
      .invoke('val', [
        "cy.visit('http://127.0.0.1:4173/stand/dinabots');",
        "cy.get('.shop__item.available > .shop__button').click();",
        "cy.get('.card_csv').type('125');",
        "cy.get('.payment_form_card_form .style_1_base_button_payment').click();",
        "cy.get('.threeds_number').type('56456');",
        "cy.get('.payment_form_card .style_1_base_button_payment').click();",
        "cy.get('.payment_status_top_title').should('contain', 'Покупка прошла успешно');",
        "cy.contains('Покупка прошла успешно');"
      ].join('\n'))
      .trigger('input');
    cy.get('#sim-check-challenge-btn').click();
    cy.get('#sim-challenge-status', { timeout: 10000 }).should('be.visible').and('have.class', 'tip');
    cy.get('#sim-shop-result-title').should('be.visible').and('contain', 'Покупка прошла успешно');
    cy.get('#sim-challenges-progress').should('contain', '2 / 16');

    // Негативный челлендж магазина: ch-shop-bad-cvv
    cy.get('#sim-challenge-select').select('ch-shop-bad-cvv');
    cy.get('#sim-code-input')
      .invoke('val', [
        "cy.visit('http://127.0.0.1:4173/stand/dinabots');",
        "cy.get('.shop__item.available > .shop__button').click();",
        "cy.get('.card_csv').type('123');",
        "cy.get('.payment_form_card_form .style_1_base_button_payment').click();",
        "cy.get('.payment_status_top_title').should('contain', 'Ошибка оплаты');",
        "cy.contains('Ошибка оплаты');"
      ].join('\n'))
      .trigger('input');
    cy.get('#sim-check-challenge-btn').click();
    cy.get('#sim-challenge-status', { timeout: 10000 }).should('be.visible').and('have.class', 'tip');
    cy.get('#sim-challenges-progress').should('contain', '3 / 16');

    // Негативный тест импорта битого JSON: прогресс сохраняется
    cy.get('#import-progress-input').selectFile(
      {
        contents: Cypress.Buffer.from('{invalid-json'),
        fileName: 'broken.json',
        mimeType: 'application/json'
      },
      { force: true }
    );
    cy.get('#toast-container .toast').should('be.visible');
    cy.get('#sim-challenges-progress').should('contain', '3 / 16');

    // Словарь терминов: блокировка прокрутки фона, собственный скролл списка, вёрстка на узком экране, фильтр и 68 терминов
    cy.get('#glossary-btn').click();
    cy.get('body').should('have.class', 'modal-open');
    cy.get('#glossary-list .glossary-card').should('have.length', 68);
    cy.get('#glossary-filters .glossary-filter-chip').should('have.length', 6);
    cy.get('#glossary-filters .glossary-filter-chip[data-group="js-ts"]').click();
    cy.get('#glossary-list .glossary-card').should('have.length.greaterThan', 0).and('have.length.lessThan', 68);
    cy.get('#glossary-filters .glossary-filter-chip[data-group="all"]').click();
    cy.get('#glossary-list .glossary-card').should('have.length', 68);
    cy.get('#glossary-list').should('have.css', 'overflow-y', 'auto').then(($list) => {
      expect($list[0].scrollHeight).to.be.greaterThan($list[0].clientHeight);
      $list[0].scrollTop = 250;
      expect($list[0].scrollTop).to.be.greaterThan(0);
    });
    cy.viewport(900, 700);
    cy.get('.glossary-tabs').should('not.have.css', 'order', '3');
    cy.viewport(1280, 720);
    cy.get('#glossary-mode-cards').click();
    cy.get('#flashcard-card').should('be.visible');
    cy.get('#glossary-close').click();
    cy.get('body').should('not.have.class', 'modal-open');

    // Модальное окно достижений
    cy.get('#achievements-btn').click();
    cy.get('#achievements-list .achievement-card').should('have.length', 8);
    cy.get('#achievements-close').click();

    // Итоговый экзамен: отправка и сброс
    cy.get('#tab-exam').click().should('have.attr', 'aria-selected', 'true');
    cy.get('#tab-simulator').should('have.attr', 'aria-selected', 'false');
    cy.get('#exam-questions .exam-q-card').should('have.length', 22);
    cy.get('#exam-score-title').should('contain', '0 / 22');
    cy.get('#exam-submit-btn').click();
    cy.get('#exam-results-panel').should('be.visible');
    cy.get('#exam-reset-btn').click();
    cy.get('#exam-results-panel').should('have.class', 'hidden');
    cy.get('#exam-score-title').should('contain', '0 / 22');
    cy.get('#cert-track-badge').should('contain', 'Трек: Теория + симулятор');

    // Кнопка подъёма вверх (#scroll-top-btn)
    cy.get('#scroll-top-btn').should('exist').and('not.have.class', 'visible');
    cy.scrollTo(0, 600);
    cy.get('#scroll-top-btn').should('have.class', 'visible').click();
    cy.window().its('scrollY').should('equal', 0);

    // Логотип возвращает на главную страницу (режим «Учебник», модуль 00)
    cy.get('link[rel="icon"]').should('have.attr', 'href', 'assets/logo.svg');
    cy.readFile('../docs/assets/logo.svg').should('include', '<svg');
    cy.get('#brand-home-link').should('have.attr', 'href', '#00-overview').click();
    cy.get('#tab-reader').should('have.attr', 'aria-selected', 'true');
    cy.get('#lesson-number').should('contain', '00');

    // Сброс прогресса возвращает счётчики к нулю
    cy.get('#reset-progress-btn').click();
    cy.get('#progress-text').should('contain', '0 / 12');
    cy.get('#sim-challenges-progress').should('contain', '0 / 16');
    cy.get('#exam-score-title').should('contain', '0 / 22');
    cy.get('#module-list .module-num').contains('03').closest('button').click();
    cy.get('#env-checklist-progress').should('contain', '0 / 10');
    cy.get('#brand-home-link').click();
    cy.get('#readiness-cta-badge').should('contain', 'Не пройден');

    cy.wrap(pageErrors).should('have.length', 0);
  });
});
