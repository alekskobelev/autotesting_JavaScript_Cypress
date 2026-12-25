# UI-автотесты на Cypress

Учебный проект UI-автотестов на Cypress `16.5.0` (Node.js `24.23.0`) для [login.qa.studio](https://login.qa.studio/) и [pokemonbattle.ru](https://pokemonbattle.ru/).

## Документация (HTML-only)

Вся документация и интерактивный курс ведутся **только в HTML** — откройте **[docs/index.html](docs/index.html)** напрямую в браузере (работает полностью офлайн через `file://`):

- **12 модулей (`00`–`11`)**: основы JavaScript, теория тестирования и архитектура Cypress, настройка и Cypress UI (с интерактивным чек-листом локального стенда и таблицей граблей), разбор команд и тестов проекта, ограничения, 8 практических заданий, Pro QA (`cy.session()`, стабы, JWT, файлы, CI/CD), углублённый JS / TypeScript / Page Object, Best Practices, API / JSON Schema / `cy.task()` / отчёты и сравнение Playwright vs Cypress.
- **Интерактив**: **входной тест готовности** (12 вопросов для новичков с персональным маршрутом), JS-песочница (**18** примеров), симулятор Command Queue / Time Travel с мини-браузером (`login.qa.studio` + `#forgotForm` + `pokemonbattle.ru/shop`), DevTools-инспектором локаторов и **16 автопроверяемыми `cy.*`-заданиями**, словарь на **68 терминов** с фильтрами и 3D-флэш-карточками, **45** вопросов мини-тестов, **8** достижений и итоговый экзамен (**22** вопроса) с сертификатом.
- **Запуск настоящего Cypress прямо из портала:** локальный мост `npm run portal` (`http://127.0.0.1:4173`) с защитой `Origin`, живым выводом терминала, честным статусом прогона и просмотром скриншотов падений.

## Быстрый старт (PowerShell)

> Требуемая версия Node.js: `24.23.0` (зафиксирована в `new_cypress/.node-version` и автоматически используется в CI).

```powershell
cd .\new_cypress
npm install
npx cypress verify

# В терминале IDE на Windows перед первым запуском Cypress:
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

npm run portal           # портал + локальный мост запуска реального Cypress (http://127.0.0.1:4173)
npm run lint:static      # проверка синтаксиса конфига, моста и всех JS-файлов учебника
npm run typecheck        # проверка типов TypeScript (tsc --noEmit)
npm run cy:open          # Cypress UI
npm run cy:run:docs      # smoke-тест интерактивного учебника (docs_smoke.cy.js)
npm run cy:run:examples  # 10 автономных учебных примеров (examples/*.cy.js, 17 тестов)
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
.github/workflows/
├── cypress.yml                # CI/CD workflow GitHub Actions (lint, typecheck, docs, examples, E2E)
└── pages.yml                  # Автоматическая публикация docs/ на GitHub Pages
docs/
├── index.html                 # Единая HTML+CSS+JS документация и учебник (100% офлайн)
├── styles.css                 # Стили, светлая/тёмная темы, адаптив и a11y
├── data_part1.js / part2.js   # 12 модулей, 18 JS-пресетов, 16 заданий, 68 терминов, тесты и экзамен
├── js/                        # core.js, reader.js, sandbox.js, simulator.js (window.QAApp)
└── assets/                    # hero_banner.jpg, 6 SVG-схем и 6 сжатых скриншотов JPG
new_cypress/
├── scripts/portal-server.js   # Локальный мост запуска реального Cypress (127.0.0.1:4173)
├── cypress/
│   ├── e2e/                   # docs_smoke, tutorial_basics, practice_real_world, ts_example, lesson*, poke
│   │   └── examples/          # 10 автономных учебных спеков (01..10)
│   ├── fixtures/              # example.json
│   ├── helpers/               # default_data.json, pokemon_data.json (плейсхолдеры)
│   ├── locators/              # JSON-селекторы страниц
│   └── support/               # commands.js, commands.d.ts и pages/LoginPage.js
├── .node-version              # зафиксированная версия Node.js (24.23.0) для локальной работы и CI
├── cypress.config.js          # baseUrl, viewport, blockHosts, excludeSpecPattern
├── tsconfig.json              # настройки TypeScript для Cypress
└── package.json               # зависимости и npm-скрипты
```
