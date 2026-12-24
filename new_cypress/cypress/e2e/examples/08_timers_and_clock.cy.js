// Учебный пример 08: Управление временем без жёстких пауз (cy.clock + cy.tick)
describe('Пример 08: Тестирование таймеров с cy.clock()', () => {
  it('Мгновенно перематывает 5-секундный таймер автоскрытия кнопки', () => {
    cy.clock();
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><body>
          <button id="toast">Уведомление</button>
          <script>
            setTimeout(() => {
              document.getElementById('toast').style.display = 'none';
            }, 5000);
          </script>
        </body></html>
      `);
      win.document.close();
    });

    cy.get('#toast').should('be.visible');
    cy.tick(4999);
    cy.get('#toast').should('be.visible');
    cy.tick(1);
    cy.get('#toast').should('not.be.visible');
  });
});
