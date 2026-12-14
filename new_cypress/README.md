# Автотесты на Cypress

Проект содержит UI-автотесты на Cypress `16.5.0`:
- проверки авторизации, валидации email и восстановления пароля для учебного сайта [login.qa.studio](https://login.qa.studio/) (`lesson_locators.cy.js`, `lesson_data.cy.js` и другие учебные спецификации `lesson*.cy.js`);
- сквозной E2E-сценарий покупки аватара тренера для [pokemonbattle.ru](https://pokemonbattle.ru/) (`poke.cy.js`);
- учебную спецификацию с подробными комментариями для новичков (`tutorial_basics.cy.js`).

## Обучение с нуля

Если вы изучаете JavaScript и Cypress с нуля:

- **Интерактивный учебник (HTML+CSS+JS):** откройте [docs/index.html](../docs/index.html) напрямую в браузере (работает офлайн через `file://`) — внутри все **10 модулей (`00`–`09`)** от основ JS до Page Object, TypeScript, CI/CD и Best Practices, JS-песочница, симулятор Cypress с **10 автопроверяемыми `cy.*`-заданиями**, словарь с 3D-флэш-карточками, достижения и экзамен с сертификатом.
- **Markdown-версия курса:** начните с оглавления [docs/README.md](../docs/README.md) (разделы `01`–`06` и 8 практических заданий в [06_practice_tasks.md](../docs/06_practice_tasks.md); модули `07`–`09` доступны в интерактивном учебнике `docs/index.html`).

Для первых шагов в коде используйте `cypress/e2e/tutorial_basics.cy.js` (базовые команды) и `cypress/e2e/practice_real_world.cy.js` (Page Object, `cy.session()`, стабы `cy.intercept`, фикстуры и 3 задания `it.skip`). Запуск из папки `new_cypress`:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:run:tutorial
npm run cy:run:practice
```

## Требования

- Node.js `24.23.0` — версия указана в `.node-version`.
- npm (устанавливается вместе с Node.js).
- Доступ к интернету и тестовым сайтам `login.qa.studio` и `pokemonbattle.ru`.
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

### Особенность запуска из терминала IDE на Windows (`ELECTRON_RUN_AS_NODE`)

Встроенный терминал VS Code и некоторых других IDE на Windows задаёт переменную окружения `ELECTRON_RUN_AS_NODE=1`, из-за чего запуск `cypress` завершается с ошибкой. Перед выполнением команд `npm run cy:*` или `npx cypress ...` сбросьте переменную в текущей сессии PowerShell:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
```

## Запуск тестов

### Cypress UI

```powershell
npm run cy:open
```

В Cypress выберите **E2E Testing**, браузер и нужную спецификацию (`lesson_locators.cy.js`, `lesson_data.cy.js` или `poke.cy.js`).
В UI можно запускать отдельные тесты и видеть шаги выполнения.

### npm-скрипты в `package.json`

- `npm run cy:open` — открыть Cypress UI.
- `npm run cy:run` — запустить основной набор `cypress/e2e/lesson_locators.cy.js`.
- `npm run cy:run:login` — запустить `cypress/e2e/lesson_locators.cy.js` (6 кейсов для `login.qa.studio`).
- `npm run cy:run:data` — запустить `cypress/e2e/lesson_data.cy.js` (те же 6 кейсов с тестовыми данными из `cypress/helpers/default_data.json`).
- `npm run cy:run:poke` — запустить E2E-тест `cypress/e2e/poke.cy.js` для `pokemonbattle.ru`.
- `npm run cy:run:lessons` — запустить все учебные спецификации `cypress/e2e/lesson*.cy.js` (исключая незаполненный шаблон `skelet.cy.js` и `poke.cy.js`).
- `npm run cy:run:tutorial` — запустить учебный зелёный набор `cypress/e2e/tutorial_basics.cy.js`.
- `npm run cy:run:practice` — запустить расширенную практику `cypress/e2e/practice_real_world.cy.js` (6 готовых тестов + 3 шаблона `it.skip`).

Примеры запуска из терминала:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:run:login
npm run cy:run:data
npm run cy:run:lessons
```

Запустить отдельную спецификацию напрямую:

```powershell
npx cypress run --spec cypress/e2e/lesson_locators.cy.js
```

Команда `npx cypress run` без `--spec` запускает все файлы `.cy.js`, включая `skelet.cy.js`. Это шаблон с незаполненным адресом сайта, поэтому не запускайте все спецификации без фильтра, пока шаблон не будет реализован.

### Запуск в Chrome (`--browser chrome`)

```powershell
npm run cy:run -- --browser chrome
```

> **Примечание для Windows:** при активном перехвате HTTPS-трафика локальным антивирусом (например, Kaspersky) запуск `--browser chrome` против `https://login.qa.studio/` может падать ещё в `beforeEach` с `rgb(0, 0, 0)` вместо `rgb(0, 85, 152)`: документ загружается, но статические ресурсы (`src/styles.css`, `src/normalize.css`, `src/script.js`, `static/cross.svg`) через прокси Cypress блокируются с HTTP `499` («Обнаружена проблема при проверке сертификата»). Настройки Cypress (включая `chromeWebSecurity: false`) на это не влияют — в таком окружении используйте запуск по умолчанию (`Electron`) либо среду без перехвата HTTPS-сертификата прокси Cypress.

## Учётные данные для `poke.cy.js` (`cypress.env.json` и `cy.env`)

Тест `cypress/e2e/poke.cy.js` проверяет авторизацию на `https://pokemonbattle.ru`, переход в лавку и покупку аватара с оплатой тестовой картой и 3DS-подтверждением.

В репозитории файл `cypress/helpers/pokemon_data.json` не содержит реальных паролей: в полях `login` и `password` указаны плейсхолдеры `"USER_LOGIN"` и `"USER_PASSWORD"`. Тест читает учётные данные через `cy.env(['USER_LOGIN', 'USER_PASSWORD'])` (в Cypress `16.5.0` синхронный метод `Cypress.env()` удалён в пользу асинхронного `cy.env()`) с запасным чтением из `pokemon_data.json`.

Способ 1 — создать локальный файл `new_cypress/cypress.env.json` (он добавлен в `.gitignore` и не попадёт в git):

```json
{
  "USER_LOGIN": "your_email@example.com",
  "USER_PASSWORD": "your_password"
}
```

Затем запустить:

```powershell
npm run cy:run:poke
```

Способ 2 — передать переменные через CLI-флаг `--env`:

```powershell
npm run cy:run:poke -- --env USER_LOGIN=your_email@example.com,USER_PASSWORD=your_password
```

## Структура проекта

- `cypress/e2e/` — спецификации с тестами (`tutorial_basics.cy.js`, `practice_real_world.cy.js`, `lesson_locators.cy.js`, `lesson_data.cy.js`, `poke.cy.js`, учебные `lesson*.cy.js`, шаблон `skelet.cy.js`).
- `cypress/locators/` — JSON-файлы с локаторами страниц (`main_page.json`, `recovery_password_page.json`, `result_page.json`, `pokemon_battle_page.json`).
- `cypress/helpers/` — тестовые данные (`default_data.json`, `pokemon_data.json`).
- `cypress/fixtures/` — фикстуры Cypress (`example.json`).
- `cypress/support/commands.js` — пользовательские команды.
- `cypress/support/pages/LoginPage.js` — пример Page Object Model (ES6-класс) для `login.qa.studio`.
- `../.github/workflows/cypress.yml` — CI/CD workflow GitHub Actions для автозапуска тестов.
- `cypress.config.js` — настройки Cypress, включая `baseUrl` (`https://login.qa.studio`).
- `cypress.env.json` — локальные переменные окружения для секретов (игнорируется в `.gitignore`).

В наборе для `login.qa.studio` вызов `cy.visit('/')` открывает адрес из `baseUrl` в `cypress.config.js`. Перед запуском убедитесь, что тестовые сайты доступны и их интерфейс не изменился.

## Добавление или изменение тестов

1. Создайте или измените файл `*.cy.js` в `cypress/e2e/`.
2. Используйте `describe()` для группы и `it()` для отдельного сценария.
3. Для поиска элементов переиспользуйте локаторы из `cypress/locators/`; при необходимости добавьте их в соответствующий JSON-файл.
4. Тестовые данные храните в `cypress/helpers/` или `cypress/fixtures/`, а чувствительные данные передавайте через `cypress.env.json` или `--env` и читайте через `cy.env(...)`.
5. Запустите нужную спецификацию, например `npm run cy:run:login`, либо выберите её в Cypress UI.

Не сохраняйте реальные пароли и другие секреты в тестах или репозитории.

## Что проверяют тесты

### Наборы для `login.qa.studio` (`lesson_locators.cy.js` и `lesson_data.cy.js`)

Оба файла содержат 6 кейсов и общие хуки `beforeEach` (проверка цвета кнопки «Забыли пароль?») и `afterEach` (клик по `result_page.close` для закрытия модального окна результата и проверка, что `result_page.title` скрыт):

1. Верный пароль и верный логин (`Авторизация прошла успешно`).
2. Верный логин и неверный пароль (`Такого логина или пароля нет`).
3. Неверный логин и верный пароль (`Такого логина или пароля нет`).
4. Валидация email без символа `@` (`Нужно исправить проблему валидации`).
5. Восстановление пароля (`Успешно отправили пароль на e-mail`).
6. Приведение логина к строчным буквам (`GerMan@Dolnikov.ru`) — негативный кейс на баг сайта: тест ожидает `Авторизация прошла успешно` и намеренно падает, фиксируя ошибку `Такого логина или пароля нет`, так как сайт не нормализует регистр email (кейсы 1–5 проходят).

### E2E-набор для `pokemonbattle.ru` (`poke.cy.js`)

1. Сквозной сценарий покупки нового аватара тренера: авторизация через `cy.env(['USER_LOGIN', 'USER_PASSWORD'])`, переход в лавку, ввод тестовой карты (`pokemon_data.json`), ожидание валидации `/luhn_check`, подтверждение 3DS и проверка перехода на `/payment_success` («Покупка прошла успешно»).

## Иллюстрации

![Настройка baseUrl](https://raw.githubusercontent.com/German-D/new_cypress/main/static/baseUrl.png)
![Хуки beforeEach и afterEach](https://raw.githubusercontent.com/German-D/new_cypress/main/static/hooks.png)
![Тестовые данные](https://raw.githubusercontent.com/German-D/new_cypress/main/static/user_data.png)
![Локаторы](https://raw.githubusercontent.com/German-D/new_cypress/main/static/locators.png)
![Запуск в терминале](https://raw.githubusercontent.com/German-D/new_cypress/main/static/Cypress_cli.png)
![Запуск через Cypress UI](https://raw.githubusercontent.com/German-D/new_cypress/main/static/Cypress_UI.png)

## Автор

Александр Скобелев
