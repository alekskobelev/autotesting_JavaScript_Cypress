# Автотесты на Cypress

Проект содержит UI-автотесты для учебного сайта [login.qa.studio](https://login.qa.studio/).
Тесты проверяют вход с корректными и некорректными данными, валидацию email и восстановление пароля.

## Требования

- Node.js `24.23.0` — версия указана в `.node-version`.
- npm (устанавливается вместе с Node.js).
- Доступ к интернету и сайту `login.qa.studio`.
- Chrome нужен только для запуска тестов в Chrome. По умолчанию Cypress запускается в Electron; в Cypress 16 он помечен устаревающим браузером.

## Первая установка

Откройте PowerShell в папке проекта — там, где находятся `package.json` и `cypress.config.js`.
Если терминал открыт в родительской папке, перейдите в проект:

```powershell
cd .\new_cypress
```

Для переключения на версию Node.js из `.node-version` с помощью `fnm` выполните:

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version
```

Убедитесь, что вывод `node --version` — `v24.23.0`, затем установите зависимости:

```powershell
npm install
npx cypress verify
```

`npm install` устанавливает Cypress `16.5.0` и его бинарник. Повторно устанавливать Cypress через `npm install --save-dev` не нужно.

Если Cypress сообщает, что бинарник не установлен, выполните:

```powershell
npx cypress install
npx cypress verify
```

## Запуск тестов

### Cypress UI

```powershell
npm run cy:open
```

В Cypress выберите **E2E Testing**, браузер и спецификацию `lesson_locators.cy.js`.
В UI можно запускать отдельные тесты и видеть шаги выполнения.

### Из терминала

Запустить основной набор из четырёх тестов:

```powershell
npm run cy:run
```

Запустить тот же набор в установленном Chrome:

```powershell
npm run cy:run -- --browser chrome
```

Запустить отдельную спецификацию:

```powershell
npx cypress run --spec cypress/e2e/lesson_locators.cy.js
```

Запустить учебные спецификации `lesson*.cy.js`:

```powershell
npx cypress run --spec "cypress/e2e/lesson*.cy.js"
```

Команда `npx cypress run` без `--spec` запускает все файлы `.cy.js`, включая `skelet.cy.js`. Это шаблон с незаполненным адресом сайта, поэтому не запускайте все спецификации без фильтра, пока шаблон не будет реализован.

## Структура проекта

- `cypress/e2e/` — спецификации с тестами. Основной рабочий набор — `lesson_locators.cy.js`; остальные `lesson*.cy.js` — учебные варианты.
- `cypress/locators/` — JSON-файлы с локаторами элементов страниц.
- `cypress/helpers/default_data.json` — используемые тестовые данные.
- `cypress/fixtures/` — фикстуры Cypress.
- `cypress/support/commands.js` — пользовательские команды.
- `cypress.config.js` — настройки Cypress, включая `baseUrl`.

В основном наборе `cy.visit('/')` открывает адрес из `baseUrl` в `cypress.config.js`. Перед запуском убедитесь, что тестовый сайт доступен и его интерфейс не изменился.

## Добавление или изменение тестов

1. Создайте или измените файл `*.cy.js` в `cypress/e2e/`.
2. Используйте `describe()` для группы и `it()` для отдельного сценария.
3. Для поиска элементов переиспользуйте локаторы из `cypress/locators/`; при необходимости добавьте их в соответствующий JSON-файл.
4. Тестовые данные храните в `cypress/helpers/` или `cypress/fixtures/`, а не дублируйте в сценариях.
5. Запустите нужную спецификацию, например `npx cypress run --spec cypress/e2e/lesson_locators.cy.js`, либо выберите её в Cypress UI.

Используйте только тестовые учётные данные. Не сохраняйте реальные пароли и другие секреты в тестах или репозитории.

## Что проверяет основной набор

В `lesson_locators.cy.js` находятся проверки:

1. Успешная авторизация.
2. Авторизация с неверным паролем.
3. Валидация email без символа `@`.
4. Восстановление пароля.

## Иллюстрации

![Настройка baseUrl](https://raw.githubusercontent.com/German-D/new_cypress/main/static/baseUrl.png)
![Хуки beforeEach и afterEach](https://raw.githubusercontent.com/German-D/new_cypress/main/static/hooks.png)
![Тестовые данные](https://raw.githubusercontent.com/German-D/new_cypress/main/static/user_data.png)
![Локаторы](https://raw.githubusercontent.com/German-D/new_cypress/main/static/locators.png)
![Запуск в терминале](https://raw.githubusercontent.com/German-D/new_cypress/main/static/Cypress_cli.png)
![Запуск через Cypress UI](https://raw.githubusercontent.com/German-D/new_cypress/main/static/Cypress_UI.png)

## Автор

Герман Дольников ([@dolnikov](https://t.me/dolnikov))
