# UI-автотесты на Cypress

Учебный проект с UI-автотестами для сайта [login.qa.studio](https://login.qa.studio/). Тесты проверяют авторизацию, валидацию email и восстановление пароля.

## Что проверяется

- Вход с корректными данными.
- Ошибка при неверном пароле.
- Валидация email без символа `@`.
- Отправка запроса на восстановление пароля.

Основной набор включает четыре сценария в `new_cypress/cypress/e2e/lesson_locators.cy.js`.

## Технологии и требования

- JavaScript
- Cypress `16.5.0`
- Node.js `24.23.0`
- npm

Для запуска тестов нужен доступ к интернету и сайту `login.qa.studio`. Chrome требуется только при выборе Chrome в качестве браузера; Cypress также запускается в Electron.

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

## Запуск тестов

Открыть Cypress UI:

```powershell
npm run cy:open
```

Выберите **E2E Testing**, браузер и спецификацию `lesson_locators.cy.js`.

Запустить основной набор из терминала:

```powershell
npm run cy:run
```

Запустить его в Chrome:

```powershell
npm run cy:run -- --browser chrome
```

Запустить учебные спецификации, исключив незаполненный `skelet.cy.js`:

```powershell
npx cypress run --spec "cypress/e2e/lesson*.cy.js"
```

Без параметра `--spec` Cypress запускает все файлы `.cy.js`, включая `skelet.cy.js` с шаблонным адресом сайта. Пока этот файл не заполнен, используйте команды выше с выбором спецификаций.

## Структура

```text
new_cypress/
├── cypress/
│   ├── e2e/        # сценарии тестов
│   ├── fixtures/   # фикстуры
│   ├── helpers/    # тестовые данные
│   ├── locators/   # локаторы страниц
│   └── support/    # общие команды и настройки
├── cypress.config.js
└── package.json
```

`baseUrl` задан в `new_cypress/cypress.config.js`. В тестах можно использовать `cy.visit('/')`, а локаторы хранить в JSON-файлах `new_cypress/cypress/locators/`.

Подробнее об установке, запуске и добавлении тестов — в [инструкции проекта](new_cypress/README.md).

## Перед публикацией

Проверьте, что в репозитории нет реальных паролей, ключей и других секретов, а тестовые учётные данные предназначены для публичного учебного стенда. Не добавляйте в GitHub каталоги `node_modules` и локальные результаты запуска Cypress.
