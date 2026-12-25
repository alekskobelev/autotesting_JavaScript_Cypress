// Учебный пример 01: Базовые проверки (Assertions) — should, and, expect
describe('Пример 01: Базовые проверки Cypress', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><body>
          <h1 id="title" class="heading main" data-qa="page-title">Магазин аватаров</h1>
          <ul id="items">
            <li class="item available">Дина-бот #1</li>
            <li class="item available">Дина-бот #2</li>
            <li class="item owned">Дина-бот #3</li>
          </ul>
          <button id="buy" disabled>Купить</button>
          <p id="secret" style="display:none">Скрытый текст</p>
        </body></html>
      `);
      win.document.close();
    });
  });

  it('Проверяет видимость, текст, классы, атрибуты и количество элементов', () => {
    // Цепочка implicit assertions через .should() и .and()
    cy.get('[data-qa="page-title"]')
      .should('be.visible')
      .and('have.text', 'Магазин аватаров')
      .and('have.class', 'heading')
      .and('have.attr', 'id', 'title');

    // Проверка количества элементов в списке
    cy.get('#items .item').should('have.length', 3);
    cy.get('#items .available').should('have.length', 2);

    // Разница между exist (есть в DOM) и be.visible (виден пользователю)
    cy.get('#secret').should('exist').and('not.be.visible');

    // Проверка состояния кнопки
    cy.get('#buy').should('be.disabled').and('contain', 'Купить');

    // Явная (explicit) проверка Chai expect() внутри .then()
    cy.get('#items .available').then(($els) => {
      expect($els).to.have.length(2);
      expect($els.first().text()).to.include('#1');
    });
  });
});
