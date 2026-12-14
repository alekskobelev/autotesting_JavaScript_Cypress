# UI-автотесты на Cypress

Учебный проект с UI-автотестами на Cypress `16.5.0`:
- 6 сценариев авторизации, валидации email и восстановления пароля для [login.qa.studio](https://login.qa.studio/) (`lesson_locators.cy.js`, `lesson_data.cy.js`);
- сквозной E2E-тест покупки аватара тренера для [pokemonbattle.ru](https://pokemonbattle.ru/) (`poke.cy.js`).

## Что проверяется

В `new_cypress/cypress/e2e/lesson_locators.cy.js` и `new_cypress/cypress/e2e/lesson_data.cy.js` реализованы 6 кейсов (с проверкой закрытия модального окна результата в `afterEach`):

1. Вход с верным логином и верным паролем (`Авторизация прошла успешно`).
2. Ошибка при верном логине и неверном пароле (`Такого логина или пароля нет`).
3. Ошибка при неверном логине и верном пароле (`Такого логина или пароля нет`).
4. Валидация email без символа `@` (`Нужно исправить проблему валидации`).
5. Отправка запроса на восстановление пароля (`Успешно отправили пароль на e-mail`).
6. Приведение логина к строчным буквам (`GerMan@Dolnikov.ru`) — тест намеренно фиксирует баг сайта (ожидает `Авторизация прошла успешно`, но сайт возвращает `Такого логина или пароля нет`; кейсы 1–5 проходят).

В `new_cypress/cypress/e2e/poke.cy.js` проверяется сквозная покупка аватара тренера на `https://pokemonbattle.ru` с передачей учётных данных через `new_cypress/cypress.env.json` или флаг `--env` (`cy.env(['USER_LOGIN', 'USER_PASSWORD'])`).

## Обучение с нуля

Если вы только начинаете работать с JavaScript и Cypress:

- **Интерактивный учебник (HTML+CSS+JS):** откройте [docs/index.html](docs/index.html) напрямую в браузере (работает без сервера и интернета через `file://`) — внутри все **10 модулей (`00`–`09`)** от основ JS и устройства DOM до Page Object, TypeScript, CI/CD и Best Practices, встроенная JS-песочница, симулятор Cypress с **10 автопроверяемыми `cy.*`-заданиями**, словарь с 3D-флэш-карточками, достижения и экзамен с сертификатом.
- **Текстовая версия в Markdown:** оглавление и маршрут обучения находятся в [docs/README.md](docs/README.md) (разделы `01`–`06` и 8 практических заданий в [docs/06_practice_tasks.md](docs/06_practice_tasks.md); модули `07`–`09` доступны в интерактивном учебнике `docs/index.html`).

Для практики в репозитории подготовлены две зелёные учебные спецификации с подробными русскоязычными комментариями: `new_cypress/cypress/e2e/tutorial_basics.cy.js` (базовая) и `new_cypress/cypress/e2e/practice_real_world.cy.js` (Page Object, `cy.session()`, стабы `cy.intercept`, фикстуры и 3 задания `it.skip`). Запустить их из папки `new_cypress`:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:run:tutorial
npm run cy:run:practice
```

## Технологии и требования

- JavaScript
- Cypress `16.5.0`
- Node.js `24.23.0`
- npm

Для запуска тестов нужен доступ к интернету и сайтам `login.qa.studio` и `pokemonbattle.ru`. Chrome требуется только при выборе Chrome в качестве браузера; по умолчанию Cypress запускается в Electron.

## Установка

Откройте PowerShell в корне репозитория и перейдите в каталог проекта Cypress:

```powershell
cd .\new_cypress
```

Для переключения на Node.js, указанную в `new_cypress/.node-version`, используйте `fnm`:

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version
```

Убедитесь, что команда вывела `v24.23.0`, затем установите зависимости и проверьте Cypress:

```powershell
npm install
npx cypress verify
```

> **Совет для Windows / IDE:** если терминал запускает Node под `ELECTRON_RUN_AS_NODE=1` (например, в VS Code), перед запуском Cypress выполните:
> `Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue`

## Запуск тестов

Открыть Cypress UI:

```powershell
npm run cy:open
```

Запустить тесты из терминала:

```powershell
npm run cy:run          # lesson_locators.cy.js (основной набор)
npm run cy:run:tutorial # tutorial_basics.cy.js (учебный зелёный набор с комментариями)
npm run cy:run:practice # practice_real_world.cy.js (6 готовых тестов + 3 шаблона it.skip)
npm run cy:run:login    # lesson_locators.cy.js
npm run cy:run:data     # lesson_data.cy.js (данные из default_data.json)
npm run cy:run:lessons  # все lesson*.cy.js без skelet.cy.js и poke.cy.js
npm run cy:run:poke -- --env USER_LOGIN=...,USER_PASSWORD=...
```

Для `poke.cy.js` можно также создать файл `new_cypress/cypress.env.json` (добавлен в `.gitignore`) с ключами `USER_LOGIN` и `USER_PASSWORD` и запускать `npm run cy:run:poke` без флага `--env`.

Без параметра `--spec` команда `npx cypress run` запускает все файлы `.cy.js`, включая незаполненный шаблон `skelet.cy.js`. Используйте перечисленные npm-скрипты или явно передавайте `--spec`.

## Структура

```text
.github/workflows/ # CI/CD workflow GitHub Actions (cypress.yml)
docs/               # интерактивный курс HTML+CSS+JS (index.html, модули 00–08) + Markdown (01–06)
new_cypress/
├── cypress/
│   ├── e2e/        # сценарии тестов (tutorial_basics.cy.js, practice_real_world.cy.js, lesson*.cy.js, poke.cy.js, skelet.cy.js)
│   ├── fixtures/   # фикстуры
│   ├── helpers/    # тестовые данные (default_data.json, pokemon_data.json)
│   ├── locators/   # локаторы страниц
│   └── support/    # общие команды (commands.js) и Page Object (pages/LoginPage.js)
├── .gitignore      # игнорирует node_modules, скриншоты, видео и cypress.env.json
├── cypress.config.js
└── package.json
```

`baseUrl` задан в `new_cypress/cypress.config.js`. В тестах для `login.qa.studio` можно использовать `cy.visit('/')`, а локаторы хранить в JSON-файлах `new_cypress/cypress/locators/`.

Подробнее об установке, запуске, переменных окружения и диагностике запуска в Chrome — в [инструкции проекта](new_cypress/README.md).
