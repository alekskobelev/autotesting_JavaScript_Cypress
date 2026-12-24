// Учебный пример 04: Перехват и мок API-ответов (cy.intercept + @alias)
describe('Пример 04: Стабы 200 / 400 / 500 через cy.intercept()', () => {
  function mountApiPage() {
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><body>
          <button id="load">Загрузить профиль</button>
          <div id="status">Ожидание</div>
          <script>
            document.getElementById('load').addEventListener('click', () => {
              fetch('/mock-api/profile')
                .then(async (r) => {
                  const data = await r.json();
                  document.getElementById('status').textContent = r.ok ? data.name : 'Ошибка ' + r.status;
                })
                .catch(() => { document.getElementById('status').textContent = 'Сетевой сбой'; });
            });
          </script>
        </body></html>
      `);
      win.document.close();
    });
  }

  it('Обрабатывает успешный ответ 200', () => {
    mountApiPage();
    cy.intercept('GET', '**/mock-api/profile', { statusCode: 200, body: { name: 'QA Student' } }).as('getProfile');
    cy.get('#load').click();
    cy.wait('@getProfile').its('response.statusCode').should('eq', 200);
    cy.get('#status').should('have.text', 'QA Student');
  });

  it('Обрабатывает ошибку сервера 500', () => {
    mountApiPage();
    cy.intercept('GET', '**/mock-api/profile', { statusCode: 500, body: { error: 'fail' } }).as('getProfileFail');
    cy.get('#load').click();
    cy.wait('@getProfileFail').its('response.statusCode').should('eq', 500);
    cy.get('#status').should('have.text', 'Ошибка 500');
  });
});
