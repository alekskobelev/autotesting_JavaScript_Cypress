# Курс «UI-автотесты на JavaScript и Cypress с нуля»

Полное пошаговое руководство по автоматизации тестирования веб-интерфейсов на базе этого репозитория: от базовых конструкций JavaScript и устройства DOM до разбора реальных тестов проекта (`login.qa.studio` и `pokemonbattle.ru`) и практических заданий.

> **Интерактивный веб-учебник (рекомендуется):** откройте файл [docs/index.html](index.html) прямо в браузере (Chrome, Edge или Firefox — работает полностью офлайн через `file://`). Внутри: поиск по урокам и коду, кликабельные интерактивные схемы в уроках, тёмная/светлая тема, сохранение прогресса и ответов на квизы, система достижений (ачивок), **Словарь терминов** с режимом **флэш-карточек**, встроенная песочница JavaScript (кнопка **«В песочницу»** у JS-примеров и запуск по `Ctrl+Enter`), симулятор очереди команд и Time Travel Cypress, а также **итоговый экзамен с сертификатом** (печать / сохранение в PDF).

---

## Рекомендуемый порядок изучения

Проходите разделы последовательно — каждый следующий опирается на предыдущий:

1. **[01. Основы JavaScript для автотестов](01_javascript_basics.md)**
   Переменные `const`/`let`, примитивы, шаблонные строки, объекты и JSON, массивы, функции и стрелочные функции, импорты `import`/`require`, условия, `||`, `?.`, а также почему в Cypress нельзя написать `const text = cy.get(...).text()`.
2. **[02. Теория тестирования и архитектура Cypress](02_testing_theory_and_cypress.md)**
   Зачем нужны автотесты и где место Cypress в пирамиде тестирования; HTML, DOM и CSS-селекторы; чем Cypress отличается от Selenium/Playwright; очередь команд (Command Queue) и авто-повторы (Retry-ability); анатомия теста (`describe`, `it`, `beforeEach`, `afterEach`, изоляция).
3. **[03. Установка, настройка и Cypress UI](03_setup_config_and_ui.md)**
   Структура проекта, npm-скрипты в `package.json`, `.node-version`, `.gitignore`, разбор `cypress.config.js`, хранение секретов в `cypress.env.json` и чтение через `cy.env()`, особенность Windows (`ELECTRON_RUN_AS_NODE`), подробный разбор интерфейса `npm run cy:open` и Time Travel.
4. **[04. Справочник команд и разбор примеров проекта](04_commands_and_examples.md)**
   Шпаргалка по основным командам Cypress (`cy.visit`, `cy.get`, `.type()`, `.click()`, `.should()`, `cy.intercept()`, `cy.wait()`, `cy.request()`, `Cypress.Commands.add`) и пошаговая эволюция тестов от простого `lesson.cy.js` к `lesson_locators.cy.js`, `lesson_data.cy.js` и сквозному E2E-тесту `poke.cy.js`.
5. **[05. Ограничения Cypress и частые ошибки новичков](05_limitations_and_pitfalls.md)**
   Работа с одной вкладкой (`target="_blank"`), `cy.origin()`, `<iframe>`, нативные диалоги, влияние прокси/антивируса на HTTPS (на реальном примере Chrome + Kaspersky с HTTP `499` в этом репозитории) и главные антипаттерны начинающих.
6. **[Разбор живого учебного теста `tutorial_basics.cy.js`](../new_cypress/cypress/e2e/tutorial_basics.cy.js)**
   Откройте файл в редакторе, прочитайте подробные комментарии на русском и запустите его в терминале (`npm run cy:run:tutorial`) или в Cypress UI (`npm run cy:open`).
7. **[06. Практические задания](06_practice_tasks.md)**
   8 прогрессивных задач с подсказками и чек-листами самопроверки: задания 1–5 в `tutorial_basics.cy.js` / `skelet.cy.js` и задания 6–8 в [practice_real_world.cy.js](../new_cypress/cypress/e2e/practice_real_world.cy.js) (`npm run cy:run:practice`).
8. **[07. От новичка к Pro QA: сессии, моки, анти-флаки и CI/CD](index.html)** *(модуль `07` в интерактивном учебнике)*
   Продвинутые практики: `cy.session()` и программный логин через `cy.request()`, JWT/Token-авторизация, стабы ответов в `cy.intercept()`, работа с файлами (`.selectFile()`, `cy.readFile()`), идемпотентность тестовых данных, отладка flaky-тестов и пайплайн GitHub Actions ([.github/workflows/cypress.yml](../.github/workflows/cypress.yml)).
9. **[08. Углублённый JS и TypeScript для QA: классы, async/await и Page Object](index.html)** *(модуль `08` в интерактивном учебнике)*
   Архитектура масштабируемых тестов: ES6-классы и паттерн Page Object Model, `Promise`/`async-await` vs очередь команд Cypress, а также основы TypeScript и типизация `Cypress.Chainable`.
10. **[09. Лучшие практики автоматизации тестирования (Best Practices)](index.html)** *(модуль `09` в интерактивном учебнике)*
   Изоляция тестов и паттерн AAA, стратегия локаторов (`data-qa`), отказ от жёстких пауз `cy.wait(5000)`, безопасность секретов и культура работы с флаками.

> **Совет для работы в веб-учебнике:** в `docs/index.html` нажимайте на узлы интерактивных схем прямо внутри уроков, открывайте **Словарь** в шапке (есть режим **«Флэш-карточки»**), отправляйте JS-примеры в тренажёр кнопкой **«В песочницу»** (`Ctrl+Enter` / `Cmd+Enter` для запуска), решайте **10 интерактивных `cy.*` заданий с автопроверкой** в **Живом редакторе `cy.*`** во вкладке **«Симулятор»**, собирайте **достижения** и в конце пройдите вкладку **«Экзамен»**, чтобы получить именной сертификат.

---

## Быстрый старт (Windows PowerShell)

Все команды выполняются из папки `new_cypress`:

```powershell
cd .\new_cypress
```

### 1. Проверка Node.js и установка зависимостей (один раз)

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version          # ожидается v24.23.0
npm install
npx cypress verify
```

### 2. Сброс `ELECTRON_RUN_AS_NODE` в терминале IDE на Windows

Если вы запускаете команды из встроенного терминала VS Code или другой IDE на базе Electron, перед первым запуском Cypress в текущей сессии выполните:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
```

### 3. Основные команды запуска

```powershell
# Запустить учебный зелёный тест с комментариями (для обучения)
npm run cy:run:tutorial

# Запустить расширенную реальную практику (4 готовых теста + 3 шаблона для заданий 6–8)
npm run cy:run:practice

# Открыть графический интерфейс Cypress UI (удобно смотреть шаги и Time Travel)
npm run cy:open

# Запустить основной набор с локаторами (5 тестов проходят, 6-й ловит баг сайта с регистром)
npm run cy:run:login

# Запустить набор с тестовыми данными из default_data.json
npm run cy:run:data

# Запустить все учебные спецификации lesson*.cy.js (без skelet.cy.js и poke.cy.js)
npm run cy:run:lessons

# Запустить E2E-тест покупки аватара на pokemonbattle.ru (нужны реальные креды)
npm run cy:run:poke -- --env USER_LOGIN=your_email@example.com,USER_PASSWORD=your_password
```

> **Важно:** не запускайте `npx cypress run` без флага `--spec` — иначе Cypress попытается выполнить незаполненный шаблон `skelet.cy.js`.

---

## Карта файлов курса и проекта

### Документация (`docs/`)

| Файл | Назначение |
| :--- | :--- |
| [docs/index.html](index.html) | Интерактивный офлайн веб-учебник (HTML + CSS + JS, открывается напрямую в браузере) |
| [docs/README.md](README.md) | Оглавление курса, маршрут обучения и быстрый старт |
| [docs/01_javascript_basics.md](01_javascript_basics.md) | Основы JavaScript для автотестов |
| [docs/02_testing_theory_and_cypress.md](02_testing_theory_and_cypress.md) | Теория тестирования, DOM, селекторы и архитектура Cypress |
| [docs/03_setup_config_and_ui.md](03_setup_config_and_ui.md) | Установка, `cypress.config.js`, секреты и интерфейс Cypress UI |
| [docs/04_commands_and_examples.md](04_commands_and_examples.md) | Справочник команд и разбор реальных тестов проекта |
| [docs/05_limitations_and_pitfalls.md](05_limitations_and_pitfalls.md) | Ограничения Cypress и типичные ошибки новичков |
| [docs/06_practice_tasks.md](06_practice_tasks.md) | 8 практических заданий с подсказками и самопроверкой |

### Проект Cypress (`new_cypress/`)

| Путь | Что внутри |
| :--- | :--- |
| [new_cypress/package.json](../new_cypress/package.json) | Зависимости и npm-скрипты (`cy:open`, `cy:run:*`, `cy:run:tutorial`) |
| [new_cypress/cypress.config.js](../new_cypress/cypress.config.js) | Конфигурация Cypress (`baseUrl`, размер окна `1920x1080`, `blockHosts`) |
| [new_cypress/cypress/e2e/tutorial_basics.cy.js](../new_cypress/cypress/e2e/tutorial_basics.cy.js) | Учебный полностью проходящий тест с подробными комментариями |
| [new_cypress/cypress/e2e/practice_real_world.cy.js](../new_cypress/cypress/e2e/practice_real_world.cy.js) | Расширенная практика: 6 готовых тестов (`LoginPage`, `cy.session()`, стаб `500`, фикстура) + 3 шаблона `it.skip` для заданий 6–8 |
| [new_cypress/cypress/support/pages/LoginPage.js](../new_cypress/cypress/support/pages/LoginPage.js) | Пример Page Object Model (ES6-класс) для `login.qa.studio` |
| [.github/workflows/cypress.yml](../.github/workflows/cypress.yml) | Готовый CI/CD workflow GitHub Actions для автозапуска тестов |
| [new_cypress/cypress/e2e/lesson_locators.cy.js](../new_cypress/cypress/e2e/lesson_locators.cy.js) | 6 кейсов для `login.qa.studio` с локаторами из JSON и `afterEach` |
| [new_cypress/cypress/e2e/lesson_data.cy.js](../new_cypress/cypress/e2e/lesson_data.cy.js) | Те же 6 кейсов с данными из `default_data.json` |
| [new_cypress/cypress/e2e/poke.cy.js](../new_cypress/cypress/e2e/poke.cy.js) | E2E-покупка аватара на `pokemonbattle.ru` с `cy.intercept` и `cy.env` |
| [new_cypress/cypress/e2e/skelet.cy.js](../new_cypress/cypress/e2e/skelet.cy.js) | Минимальный шаблон для создания новой спецификации |
| [new_cypress/cypress/locators/](../new_cypress/cypress/locators/) | JSON-файлы с CSS-селекторами (`main_page.json`, `recovery_password_page.json`, `result_page.json`, `pokemon_battle_page.json`) |
| [new_cypress/cypress/helpers/](../new_cypress/cypress/helpers/) | Тестовые данные (`default_data.json`, `pokemon_data.json`) |
| [new_cypress/cypress/support/commands.js](../new_cypress/cypress/support/commands.js) | Пользовательские команды (`Cypress.Commands.add`) |
| [new_cypress/README.md](../new_cypress/README.md) | Техническая документация проекта `new_cypress` |
