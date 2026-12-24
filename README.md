# UI-автотесты на Cypress

Учебный проект UI-автотестов на Cypress `16.5.0` (Node.js `24.23.0`) для [login.qa.studio](https://login.qa.studio/) и [pokemonbattle.ru](https://pokemonbattle.ru/).

## Документация (HTML-only)

Вся документация и интерактивный курс ведутся **только в HTML** — откройте **[docs/index.html](docs/index.html)** напрямую в браузере (работает полностью офлайн через `file://`):

- **10 модулей (`00`–`09`)**: основы JavaScript, теория тестирования и архитектура Cypress, настройка и Cypress UI, разбор команд и тестов проекта, ограничения, 8 практических заданий, Pro QA (`cy.session()`, стабы, JWT, файлы, CI/CD), углублённый JS / TypeScript / Page Object и Best Practices.
- **Интерактив**: JS-песочница, симулятор Command Queue / Time Travel с **10 автопроверяемыми `cy.*`-заданиями**, кликабельные схемы, словарь терминов с 3D-флэш-карточками, квизы, достижения и итоговый экзамен (18 вопросов) с сертификатом.

## Быстрый старт (PowerShell)

> Требуемая версия Node.js: `24.23.0` (зафиксирована в `new_cypress/.node-version` и автоматически используется в CI).

```powershell
cd .\new_cypress
npm install
npx cypress verify

# В терминале IDE на Windows перед первым запуском Cypress:
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

npm run lint:static      # проверка синтаксиса конфига и скриптов учебника
npm run cy:open          # Cypress UI
npm run cy:run:docs      # smoke-тест интерактивного учебника (docs_smoke.cy.js)
npm run cy:run:tutorial  # 4 зелёных учебных теста (tutorial_basics.cy.js)
npm run cy:run:practice  # 6 готовых тестов + 3 шаблона it.skip (practice_real_world.cy.js)
npm run cy:run:ts        # пример автотеста на TypeScript (ts_example.cy.ts)
npm run cy:run:login     # 6 кейсов login.qa.studio (lesson_locators.cy.js)
npm run cy:run:data      # 6 кейсов с данными из default_data.json
npm run cy:run:lessons   # все lesson*.cy.js
npm run cy:run:poke      # E2E pokemonbattle.ru (секреты через cypress.env.json или --env)
```

## Структура

```text
.github/workflows/cypress.yml  # CI/CD workflow GitHub Actions
docs/index.html                # Единая HTML+CSS+JS документация и учебник
new_cypress/
├── cypress/
│   ├── e2e/                   # tutorial_basics, practice_real_world, ts_example, docs_smoke, lesson*, poke, skelet
│   ├── fixtures/              # example.json
│   ├── helpers/               # default_data.json, pokemon_data.json (плейсхолдеры)
│   ├── locators/              # JSON-селекторы страниц
│   └── support/               # commands.js, commands.d.ts и pages/LoginPage.js
├── .node-version              # зафиксированная версия Node.js (24.23.0) для локальной работы и CI
├── cypress.config.js          # baseUrl, viewport, blockHosts, excludeSpecPattern
├── tsconfig.json              # настройки TypeScript для Cypress
└── package.json               # зависимости и npm-скрипты
```
