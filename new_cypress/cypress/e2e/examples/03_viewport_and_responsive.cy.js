// Учебный пример 03: Адаптивная вёрстка и cy.viewport()
describe('Пример 03: Проверка адаптивности (viewport)', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><head><style>
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .menu-btn { display: none; }
          @media (max-width: 640px) {
            .grid { grid-template-columns: 1fr; }
            .menu-btn { display: inline-block; }
          }
        </style></head><body>
          <button id="burger" class="menu-btn">Меню</button>
          <div class="grid"><div>1</div><div>2</div><div>3</div></div>
        </body></html>
      `);
      win.document.close();
    });
  });

  it('Скрывает бургер-меню на десктопе и показывает на мобильном экране', () => {
    cy.viewport(1280, 720);
    cy.get('#burger').should('not.be.visible');

    cy.viewport('iphone-x'); // 375x812
    cy.get('#burger').should('be.visible');
  });
});
