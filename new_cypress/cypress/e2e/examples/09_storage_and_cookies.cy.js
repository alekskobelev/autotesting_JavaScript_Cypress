// Учебный пример 09: Cookies и LocalStorage
describe('Пример 09: Работа с localStorage и cookies', () => {
  it('Записывает, проверяет и очищает localStorage', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('cypress_theme', 'dark');
      expect(win.localStorage.getItem('cypress_theme')).to.eq('dark');
    });

    cy.clearLocalStorage('cypress_theme');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('cypress_theme')).to.be.null;
    });
  });

  it('Устанавливает, проверяет и очищает cookie', () => {
    cy.setCookie('session_role', 'qa');
    cy.getCookie('session_role').should('have.property', 'value', 'qa');
    cy.clearCookie('session_role');
    cy.getCookie('session_role').should('be.null');
  });
});
