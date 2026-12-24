// Учебный пример 02: Формы, поля ввода, чекбоксы и выпадающий список
describe('Пример 02: Работа с формами', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.document.open();
      win.document.write(`
        <!doctype html><html lang="ru"><body>
          <form id="profile">
            <input id="email" type="email" placeholder="Введите email">
            <input id="pass" type="password" placeholder="Пароль">
            <select id="role">
              <option value="manual">Manual QA</option>
              <option value="auto">Automation QA</option>
              <option value="sdet">SDET</option>
            </select>
            <label><input id="agree" type="checkbox"> Согласен с правилами</label>
            <button id="submit" type="button" disabled>Сохранить</button>
            <div id="result"></div>
          </form>
          <script>
            const email = document.getElementById('email');
            const agree = document.getElementById('agree');
            const btn = document.getElementById('submit');
            const role = document.getElementById('role');
            const sync = () => { btn.disabled = !(email.value.includes('@') && agree.checked); };
            email.addEventListener('input', sync);
            agree.addEventListener('change', sync);
            btn.addEventListener('click', () => {
              document.getElementById('result').textContent = email.value + ' | ' + role.value;
            });
          </script>
        </body></html>
      `);
      win.document.close();
    });
  });

  it('Заполняет поля, выбирает роль, ставит чекбокс и отправляет форму', () => {
    cy.get('#submit').should('be.disabled');

    // Ввод, очистка и повторный ввод
    cy.get('#email').type('wrong').clear().type('qa@example.com');
    cy.get('#pass').type('SuperSecret!', { log: false }); // скрываем пароль в логе

    // Select и Checkbox
    cy.get('#role').select('auto').should('have.value', 'auto');
    cy.get('#agree').check().should('be.checked');

    // Кнопка разблокировалась — кликаем и проверяем результат
    cy.get('#submit').should('not.be.disabled').click();
    cy.get('#result').should('have.text', 'qa@example.com | auto');

    // Снятие чекбокса снова блокирует кнопку
    cy.get('#agree').uncheck().should('not.be.checked');
    cy.get('#submit').should('be.disabled');
  });
});
