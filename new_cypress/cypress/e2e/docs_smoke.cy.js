describe('Smoke-проверка интерактивного учебника docs/index.html', function () {
  it('Загружает все модули, ассеты, a11y, поиск, подсветку, симулятор, словарь, достижения и экзамен без JS-ошибок', function () {
    const pageErrors = [];

    cy.readFile('../docs/index.html').then((html) => {
      // В index.html не должно быть inline onclick=
      expect(html).to.not.match(/\bonclick\s*=/i);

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
            expect(imgSources.length).to.be.greaterThan(0);
            imgSources.forEach((src) => {
              expect(src, `img src ${src}`).to.not.include('..');
              expect(src, `img src ${src}`).to.not.match(/^(https?:|data:|\/)/i);
              cy.readFile(`../docs/${src}`, null).its('length').should('be.greaterThan', 0);
            });

            cy.readFile('../docs/app.js').then((appJs) => {
              cy.window().then((win) => {
                win.addEventListener('error', (event) => {
                  pageErrors.push(event.message || String(event.error));
                });

                const strippedHtml = html
                  .replace('<link rel="stylesheet" href="styles.css">', `<style>${css}</style>`)
                  .replace('<script src="data_part1.js"></script>', '')
                  .replace('<script src="data_part2.js"></script>', '')
                  .replace('<script src="app.js"></script>', '');

                win.document.open();
                win.document.write(strippedHtml);
                win.document.close();

                new win.Function(part1)();
                new win.Function(part2)();
                new win.Function(appJs)();
              });
            });
          });
        });
      });
    });

    // Базовые элементы курса и контролы экспорта/импорта прогресса
    cy.get('#module-list button').should('have.length', 10);
    cy.get('#progress-text').should('contain', '0 / 10');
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
    cy.contains('#module-list button', '07').click();
    cy.get('#lesson-content pre code.language-yaml span[class^="tok-"]').should('have.length.greaterThan', 0);
    cy.contains('#module-list button', '08').click();
    cy.get('#lesson-content pre code.language-ts span[class^="tok-"]').should('have.length.greaterThan', 0);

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
    cy.get('#sim-challenges-progress').should('contain', '/ 10');

    // Ручное открытие login.qa.studio и отправка формы
    cy.get('#sim-open-live-link').should('have.attr', 'href', 'https://login.qa.studio/');
    cy.get('#sim-open-live-link').should('have.attr', 'target', '_blank');
    cy.get('#sim-open-manual-btn').click();
    cy.get('#sim-login-page').should('be.visible');
    cy.get('#sim-email-input').type('german@dolnikov.ru');
    cy.get('#sim-pass-input').type('iLoveqastudio1');
    cy.get('#sim-login-btn').should('not.be.disabled').click();
    cy.get('#sim-modal').should('be.visible');
    cy.get('#sim-modal-title').should('contain', 'Авторизация прошла успешно');
    cy.get('#sim-modal-close').click();
    cy.get('#sim-modal').should('not.be.visible');

    // Ручной сценарий #forgotForm
    cy.get('#sim-forgot-btn').should('have.attr', 'data-inspect-selector', '#forgotEmailButton').click();
    cy.get('#sim-forgot-card').should('be.visible').and('have.attr', 'data-inspect-selector', '#forgotForm');
    cy.get('#sim-forgot-email').should('have.attr', 'data-inspect-selector', '#mailForgot').type('german@dolnikov.ru');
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

    // Вкладка pokemonbattle.ru/shop и оплата
    cy.get('#sim-site-shop').click();
    cy.get('#sim-open-live-link').should('have.attr', 'href', 'https://pokemonbattle.ru/shop');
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

    // Живой режим cy.*: сценарий #forgotForm
    cy.get('#sim-mode-live').click();
    cy.get('#sim-live-panel').should('be.visible');
    cy.get('#sim-code-input')
      .invoke('val', [
        "cy.visit('/');",
        "cy.get('#forgotEmailButton').click();",
        "cy.get('#forgotForm').should('be.visible');"
      ].join('\n'))
      .trigger('input');
    cy.get('#sim-run-code-btn').click();
    cy.get('#sim-phase-badge', { timeout: 6000 }).should('contain', 'Выполнено');
    cy.get('#sim-forgot-card').should('be.visible');
    cy.get('#sim-modal').should('not.be.visible');

    // Живой режим cy.*: сценарий pokemonbattle.ru/shop
    cy.get('#sim-code-input')
      .invoke('val', [
        "cy.visit('https://pokemonbattle.ru/shop');",
        "cy.get('.shop__item.available > .shop__button').click();",
        "cy.get('.card_csv').type('125');",
        "cy.get('.payment_form_card_form .style_1_base_button_payment').click();",
        "cy.get('.threeds_number').type('56456');",
        "cy.get('.payment_form_card .style_1_base_button_payment').click();",
        "cy.get('.payment_status_top_title').should('contain', 'Покупка прошла успешно');"
      ].join('\n'))
      .trigger('input');
    cy.get('#sim-run-code-btn').click();
    cy.get('#sim-shop-result-title', { timeout: 10000 }).should('be.visible').and('contain', 'Покупка прошла успешно');
    cy.get('#sim-phase-badge').should('contain', 'Выполнено');

    // Словарь терминов и режим флэш-карточек
    cy.get('#glossary-btn').click();
    cy.get('#glossary-list .glossary-card').should('have.length', 21);
    cy.get('#glossary-mode-cards').click();
    cy.get('#flashcard-card').should('be.visible');
    cy.get('#glossary-close').click();

    // Модальное окно достижений
    cy.get('#achievements-btn').click();
    cy.get('#achievements-list .achievement-card').should('have.length', 8);
    cy.get('#achievements-close').click();

    // Итоговый экзамен: отправка и сброс
    cy.get('#tab-exam').click().should('have.attr', 'aria-selected', 'true');
    cy.get('#tab-simulator').should('have.attr', 'aria-selected', 'false');
    cy.get('#exam-questions .exam-q-card').should('have.length', 18);
    cy.get('#exam-score-title').should('contain', '0 / 18');
    cy.get('#exam-submit-btn').click();
    cy.get('#exam-results-panel').should('be.visible');
    cy.get('#exam-reset-btn').click();
    cy.get('#exam-results-panel').should('have.class', 'hidden');
    cy.get('#exam-score-title').should('contain', '0 / 18');

    cy.wrap(pageErrors).should('have.length', 0);
  });
});
