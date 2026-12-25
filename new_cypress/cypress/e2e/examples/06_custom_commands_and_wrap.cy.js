// Учебный пример 06: cy.wrap(), .its(), .invoke() и .then()
describe('Пример 06: Цепочки Cypress для обычных JS-объектов', () => {
  it('Оборачивает объект и массив через cy.wrap() и обращается через .its()', () => {
    const response = { status: 200, body: { user: { name: 'Engineer' }, tags: ['qa', 'cypress'] } };

    cy.wrap(response).its('status').should('eq', 200);
    cy.wrap(response).its('body.user.name').should('eq', 'Engineer');
    cy.wrap(response).its('body.tags').should('have.length', 2).and('include', 'cypress');
  });

  it('Вызывает методы через .invoke() вместо прямого синхронного вызова', () => {
    const helper = {
      formatPrice: (num) => `${num} ₽`
    };
    cy.wrap(helper).invoke('formatPrice', 6000).should('eq', '6000 ₽');
  });
});
