// Учебный пример 07: Алиасы (.as), область видимости (.within) и навигация по спискам
describe('Пример 07: Алиасы и .within()', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><body>
          <section class="card" id="card-1"><h3>Дина-бот #1</h3><span class="price">6000</span><button>Купить</button></section>
          <section class="card" id="card-2"><h3>Дина-бот #2</h3><span class="price">1400</span><button>Купить</button></section>
          <section class="card" id="card-3"><h3>Дина-бот #3</h3><span class="price">3200</span><button>Купить</button></section>
        </body></html>
      `);
      win.document.close();
    });
  });

  it('Ищет элементы строго внутри нужной карточки через .within()', () => {
    cy.get('.card').as('cards').should('have.length', 3);

    cy.get('#card-2').within(() => {
      cy.get('h3').should('have.text', 'Дина-бот #2');
      cy.get('.price').should('have.text', '1400');
      cy.get('button').should('contain', 'Купить');
    });

    cy.get('@cards').first().should('have.id', 'card-1');
    cy.get('@cards').eq(1).should('have.id', 'card-2');
    cy.get('@cards').last().should('have.id', 'card-3');
  });
});
