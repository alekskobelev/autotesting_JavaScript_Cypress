# 06. Практические задания

Перед выполнением заданий убедитесь, что вы изучили разделы [01](01_javascript_basics.md)–[05](05_limitations_and_pitfalls.md) и успешно запустили учебный тест:

```powershell
cd .\new_cypress
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:run:tutorial
```

> **Совет:** выполняйте задания по порядку — от простых правок готового теста к созданию собственного файла спецификации и пользовательских команд. После каждой правки прогоняйте тест, чтобы сразу видеть результат.

---

## Задание 1. Добавить проверку и новый кейс в `tutorial_basics.cy.js`

**Цель:** научиться работать с массивами тестовых данных, простыми проверками `.should()` и запускать изменённый файл.

**Файл:** [new_cypress/cypress/e2e/tutorial_basics.cy.js](../new_cypress/cypress/e2e/tutorial_basics.cy.js)

### Что нужно сделать

1. Откройте `tutorial_basics.cy.js`.
2. Внутри теста `Успешный вход для пользователя ...` (или в `beforeEach`) добавьте проверку ссылки `qa.studio` внизу страницы (`a.link`): убедитесь, что элемент видим (`be.visible`) и имеет атрибут `href` со значением `'https://qa.studio/'`.
3. В массив `negativeCases` добавьте ещё один объект — кейс с **неверным логином** (`wrong@dolnikov.ru`) и верным паролем (`credentials.validPasswords[0]`). Ожидаемое сообщение: `'Такого логина или пароля нет'`.
4. Запустите тест и убедитесь, что количество пройденных тестов увеличилось с 4 до 5.

<details>
<summary>Подсказка</summary>

- Для проверки ссылки используйте `.should('be.visible')` и `.and('have.attr', 'href', 'https://qa.studio/')`.
- Новый элемент массива `negativeCases` выглядит так:
  ```js
  {
      name: "неверный логин",
      email: "wrong@dolnikov.ru",
      password: credentials.validPasswords[0],
      expectedText: "Такого логина или пароля нет",
  },
  ```

</details>

### Самопроверка

```powershell
npm run cy:run:tutorial
```

Ожидаемый результат: `5 passing`, `0 failing`, код завершения `0`.

---

## Задание 2. Добавить новый локатор в JSON-файл и использовать его в тесте

**Цель:** понять, как выносить CSS-селекторы из теста в `cypress/locators/*.json` и переиспользовать их.

**Файлы:**
- [new_cypress/cypress/locators/recovery_password_page.json](../new_cypress/cypress/locators/recovery_password_page.json)
- [new_cypress/cypress/e2e/tutorial_basics.cy.js](../new_cypress/cypress/e2e/tutorial_basics.cy.js)

### Контекст

На странице [login.qa.studio](https://login.qa.studio/) при нажатии на «Забыли пароль?» открывается форма `#forgotForm`, у которой есть кнопка закрытия (крестик) с id `#exitRestoreButton`. Сейчас в `recovery_password_page.json` описаны только `email` и `send_button`.

### Что нужно сделать

1. Откройте `new_cypress/cypress/locators/recovery_password_page.json` и добавьте ключ `"close_button": "#exitRestoreButton"` (не забудьте запятую после предыдущей строки — в JSON запятая после последнего элемента запрещена!).
2. Импортируйте `recovery_password_page.json` в `tutorial_basics.cy.js`:
   ```js
   import * as recovery_password_page from "../locators/recovery_password_page.json";
   ```
3. Добавьте новый тест `it("Открытие и закрытие формы восстановления пароля", () => { ... })`, который:
   - нажимает `main_page.forgot_pass_btn`;
   - проверяет, что `recovery_password_page.email` видим (`should("be.visible")`);
   - нажимает `recovery_password_page.close_button`;
   - проверяет, что форма входа снова доступна (например, `main_page.email` снова `be.visible`, а `recovery_password_page.email` скрыт — `not.be.visible`).

<details>
<summary>Подсказка</summary>

Содержимое `recovery_password_page.json` должно оставаться валидным JSON:
```json
{
  "email": "#mailForgot",
  "send_button": "#restoreEmailButton",
  "close_button": "#exitRestoreButton"
}
```

</details>

### Самопроверка

1. Проверьте, что JSON синтаксически валиден (можно через PowerShell):
   ```powershell
   Get-Content .\cypress\locators\recovery_password_page.json -Raw | ConvertFrom-Json
   ```
2. Запустите `npm run cy:run:tutorial` и убедитесь, что новый тест прошёл.

---

## Задание 3. Перехватить сетевой запрос через `cy.intercept()`

**Цель:** научиться отслеживать сетевые запросы браузера с помощью `cy.intercept()`, алиаса `.as()` и ожидания `cy.wait()`.

**Файл:** [new_cypress/cypress/e2e/tutorial_basics.cy.js](../new_cypress/cypress/e2e/tutorial_basics.cy.js)

### Что нужно сделать

1. В `tutorial_basics.cy.js` уже есть пример перехвата `GET /` при загрузке страницы. По аналогии добавьте тест, который перехватывает запрос за файлом стилей `/src/styles.css` с алиасом `stylesCss`.
2. Чтобы браузер не отдавал файл из кэша памяти при повторном открытии страницы, инициируйте свежий запрос после `cy.intercept(...)` через `cy.window().then((win) => win.fetch('/src/styles.css', { cache: 'no-store' }))`.
3. Дождитесь завершения запроса с помощью `cy.wait('@stylesCss')` и проверьте:
   - HTTP-статус ответа равен `200`;
   - в заголовках ответа (`response.headers`) у ключа `content-type` содержится `'text/css'`.
4. По желанию: откройте `npm run cy:open`, запустите `tutorial_basics.cy.js` и посмотрите в Command Log записи о перехваченном маршруте `stylesCss`.

<details>
<summary>Подсказка</summary>

```js
it("Перехват загрузки CSS-стилей страницы", () => {
    cy.intercept("GET", "/src/styles.css").as("stylesCss");
    cy.window().then((win) => win.fetch("/src/styles.css", { cache: "no-store" }));
    cy.wait("@stylesCss").then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.headers["content-type"]).to.include("text/css");
    });
});
```

</details>

### Самопроверка

```powershell
npm run cy:run:tutorial
```

Убедитесь, что в логе прогона нет зависших `cy.wait` по таймауту и все тесты зелёные.

---

## Задание 4. Создать пользовательскую команду в `commands.js`

**Цель:** научиться выносить повторяющиеся действия в переиспользуемую команду `cy.<имя>()`.

**Файлы:**
- [new_cypress/cypress/support/commands.js](../new_cypress/cypress/support/commands.js)
- [new_cypress/cypress/e2e/tutorial_basics.cy.js](../new_cypress/cypress/e2e/tutorial_basics.cy.js)

### Что нужно сделать

1. Откройте `new_cypress/cypress/support/commands.js`. **Не удаляйте** существующую команду `logout`.
2. Импортируйте локаторы `main_page.json` в начало `commands.js` (или передайте селекторы, но импорт JSON чище):
   ```js
   import * as main_page from "../locators/main_page.json";
   ```
3. Добавьте новую команду `login`:
   ```js
   Cypress.Commands.add("login", (email, password) => {
       cy.get(main_page.email).type(email);
       cy.get(main_page.password).type(password, { log: false });
       cy.get(main_page.login_button).click();
   });
   ```
4. В `tutorial_basics.cy.js` добавьте короткий тест, который вызывает `cy.login(credentials.email, credentials.validPasswords[0])` и проверяет текст `'Авторизация прошла успешно'` в `result_page.title`.

<details>
<summary>Подсказка</summary>

- Файл `cypress/support/e2e.js` автоматически импортирует `./commands`, поэтому отдельно импортировать `commands.js` в тесте не нужно.
- Опция `{ log: false }` в `.type(password, { log: false })` скрывает пароль в логах Cypress UI — это хорошая практика безопасности из `poke.cy.js`.
- Если передавать пустой email или пароль, кнопка `#loginButton` останется `disabled` и `.click()` упадёт — учитывайте это при вызове команды.

</details>

### Самопроверка

```powershell
npm run cy:run:tutorial
```

Убедитесь, что тест с вызовом `cy.login(...)` проходит, а в Command Log отображается шаг `login` и звёздочки вместо пароля.

---

## Задание 5. Собрать собственный файл теста из шаблона `skelet.cy.js`

**Цель:** пройти полный цикл создания новой спецификации с нуля по стандарту проекта.

**Файлы:**
- Шаблон (источник): [new_cypress/cypress/e2e/skelet.cy.js](../new_cypress/cypress/e2e/skelet.cy.js)
- Новый файл (создаёте вы): `new_cypress/cypress/e2e/my_recovery.cy.js`

### Что нужно сделать

1. Скопируйте содержимое `skelet.cy.js` в новый файл `new_cypress/cypress/e2e/my_recovery.cy.js` (сам `skelet.cy.js` оставьте нетронутым, чтобы он оставался чистым шаблоном).
2. Импортируйте локаторы `main_page.json`, `recovery_password_page.json`, `result_page.json` и данные `default_data.json`.
3. Напишите внутри `describe("Проверка восстановления пароля", () => { ... })`:
   - `beforeEach` с `cy.visit("/")` и проверкой заголовка формы входа (`h2.header` содержит `'Форма логина'`);
   - **Тест 1 (позитивный):** восстановление пароля для `data.login` → проверка текста `'Успешно отправили пароль на e-mail'`;
   - **Тест 2 (негативный):** ввод некорректного email без `@` (`data.invalid_email`) в форму восстановления → проверка текста `'Нужно исправить проблему валидации'`;
   - `afterEach`, который закрывает модальное окно результата по `result_page.close` и проверяет `result_page.title` на `not.be.visible`.
4. Запустите только ваш новый файл через `--spec`.

<details>
<summary>Подсказка</summary>

Посмотреть, какие именно элементы есть на форме восстановления пароля, можно в [recovery_password_page.json](../new_cypress/cypress/locators/recovery_password_page.json) или в [lesson_data.cy.js](../new_cypress/cypress/e2e/lesson_data.cy.js) (кейс «Восстановление пароля»).

</details>

### Самопроверка

```powershell
npx cypress run --spec cypress/e2e/my_recovery.cy.js
```

Ожидаемый результат: `2 passing`, `0 failing`. Дополнительно проверьте, что существующий набор `npm run cy:run:tutorial` по-прежнему полностью зелёный.
