# Настройка, конфигурация и интерфейс Cypress

> Эта глава поможет с нуля разобраться, как устроен проект [`new_cypress`](../new_cypress/), как устанавливать зависимости на Windows/macOS, как настраивать Cypress через `cypress.config.js` и работать с графическим интерфейсом Cypress UI.

---

## 1. Структура проекта

Весь учебный проект находится в папке [`new_cypress/`](../new_cypress/). Вот за что отвечает каждый файл и каталог:

```text
new_cypress/
├── .gitignore                 # Список файлов, которые Git не отслеживает
├── .node-version              # Рекомендуемая версия Node.js (24.23.0)
├── cypress.config.js          # Главный файл конфигурации Cypress
├── cypress.env.json           # Локальные секреты (создаётся вручную, в Git не попадает)
├── package.json               # Скрипты запуска (npm run ...) и зависимости (Cypress 16.5.0)
├── package-lock.json          # Зафиксированные точные версии npm-пакетов
├── README.md                  # Краткая памятка по проекту
├── static/                    # Скриншоты для документации
└── cypress/
    ├── e2e/                   # Файлы с тестами (*.cy.js)
    │   ├── lesson.cy.js
    │   ├── lesson_baseUrl.cy.js
    │   ├── lesson_before.cy.js
    │   ├── lesson_after.cy.js
    │   ├── lesson_locators.cy.js
    │   ├── lesson_data.cy.js
    │   ├── poke.cy.js
    │   ├── skelet.cy.js
    │   └── tutorial_basics.cy.js
    ├── fixtures/              # Статические фикстуры Cypress (например, example.json)
    ├── helpers/               # Тестовые данные (default_data.json, pokemon_data.json)
    ├── locators/              # CSS-селекторы страниц в JSON (main_page.json и др.)
    ├── support/               # Общие настройки (e2e.js) и свои команды (commands.js)
    ├── screenshots/           # Скриншоты упавших тестов (создаются автоматически)
    └── videos/                # Видеозаписи прогонов (если включено video: true)
```

> [!TIP]
> **Почему локаторы и данные лежат отдельно от тестов?**
> Когда селектор кнопки меняется на сайте, вы правите его **в одном месте** — в [`cypress/locators/`](../new_cypress/cypress/locators/), а не переписываете десять тестовых файлов. Точно так же тестовые данные вынесены в [`cypress/helpers/`](../new_cypress/cypress/helpers/).

---

## 2. Версия Node.js, `.node-version` и `.gitignore`

### Файл `.node-version`

В [`new_cypress/.node-version`](../new_cypress/.node-version) записана одна строка:

```text
24.23.0
```

Это подсказка для менеджеров версий Node.js (например, `fnm`), какую версию использовать в этом проекте. Чтобы переключиться на неё в PowerShell (Windows):

```powershell
cd .\new_cypress
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version
```

После этого `node --version` должна вывести `v24.23.0`. Далее устанавливаются зависимости и проверяется бинарный файл Cypress:

```powershell
npm install
npx cypress verify
```

### Файл `.gitignore`

Файл [`new_cypress/.gitignore`](../new_cypress/.gitignore) защищает репозиторий от временных артефактов и случайной утечки паролей:

```gitignore
node_modules/
.DS_Store
cypress/screenshots/
cypress/videos/
cypress.env.json
```

| Строка в `.gitignore` | Зачем игнорировать |
| :--- | :--- |
| `node_modules/` | Тысячи сторонних файлов библиотек — их каждый разработчик ставит локально через `npm install`. |
| `.DS_Store` | Служебный файл macOS для настроек папок. |
| `cypress/screenshots/` | Скриншоты ошибок, которые Cypress делает при падении тестов в `cypress run`. |
| `cypress/videos/` | Видео прогонов тестов — тяжёлые бинарные файлы. |
| `cypress.env.json` | Локальный файл с реальными логинами, паролями и токенами. |

---

## 3. Скрипты в `package.json`

В [`new_cypress/package.json`](../new_cypress/package.json) определена секция `"scripts"` и зависимость `"cypress": "^16.5.0"`:

```json
{
  "scripts": {
    "cy:open": "cypress open",
    "cy:run": "cypress run --spec cypress/e2e/lesson_locators.cy.js",
    "cy:run:login": "cypress run --spec cypress/e2e/lesson_locators.cy.js",
    "cy:run:data": "cypress run --spec cypress/e2e/lesson_data.cy.js",
    "cy:run:poke": "cypress run --spec cypress/e2e/poke.cy.js",
    "cy:run:lessons": "cypress run --spec \"cypress/e2e/lesson*.cy.js\"",
    "cy:run:tutorial": "cypress run --spec cypress/e2e/tutorial_basics.cy.js"
  },
  "devDependencies": {
    "cypress": "^16.5.0"
  },
  "allowScripts": {
    "cypress@16.5.0": true
  }
}
```

Разберём каждую команду:

| Команда | Что делает | Когда использовать |
| :--- | :--- | :--- |
| `npm run cy:open` | Запускает графический интерфейс **Cypress UI** (`cypress open`). | При разработке, отладке и пошаговом просмотре тестов. |
| `npm run cy:run` | Запускает [`lesson_locators.cy.js`](../new_cypress/cypress/e2e/lesson_locators.cy.js) в консольном режиме. | Быстрый прогон основного учебного набора (кейсы 1–5 проходят, кейс 6 ловит баг сайта). |
| `npm run cy:run:login` | То же, что и `cy:run`: запускает [`lesson_locators.cy.js`](../new_cypress/cypress/e2e/lesson_locators.cy.js). | Когда хотите явно указать набор проверки логина. |
| `npm run cy:run:data` | Запускает [`lesson_data.cy.js`](../new_cypress/cypress/e2e/lesson_data.cy.js) с тестовыми данными из [`default_data.json`](../new_cypress/cypress/helpers/default_data.json). | Проверка тех же 6 сценариев, но с внешним файлом данных. |
| `npm run cy:run:poke` | Запускает E2E-тест покупки аватара [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js) на `pokemonbattle.ru`. | Проверка сквозного платёжного сценария (требует логин/пароль через `cypress.env.json` или `--env`). |
| `npm run cy:run:lessons` | Запускает все учебные файлы по маске `lesson*.cy.js`. | Массовый прогон всех уроков. Шаблон [`skelet.cy.js`](../new_cypress/cypress/e2e/skelet.cy.js) и `poke.cy.js` сюда намеренно не попадают. |
| `npm run cy:run:tutorial` | Запускает учебную песочницу [`tutorial_basics.cy.js`](../new_cypress/cypress/e2e/tutorial_basics.cy.js). | Для обучения и выполнения практических заданий из [главы 6](./06_practice_tasks.md). |

> [!WARNING]
> **Не запускайте `npx cypress run` без `--spec`**
> Без флага `--spec` Cypress попытается выполнить **все** файлы `*.cy.js`, включая пустой шаблон [`skelet.cy.js`](../new_cypress/cypress/e2e/skelet.cy.js) с адресом `'ДОМЕН'`, который сразу упадёт.

### Передача дополнительных флагов в npm-скрипты

Чтобы передать параметры самому Cypress через `npm run`, поставьте `--` перед флагами Cypress:

```powershell
# Запустить в браузере Chrome вместо встроенного Electron
npm run cy:run:login -- --browser chrome

# Запустить с видимым окном браузера во время консольного прогона
npm run cy:run:login -- --headed

# Передать секреты для poke.cy.js прямо из командной строки
npm run cy:run:poke -- --env USER_LOGIN=your_email@example.com,USER_PASSWORD=your_password
```

---

## 4. Особенность запуска в терминале IDE на Windows (`ELECTRON_RUN_AS_NODE`)

Встроенный терминал VS Code (и некоторых других IDE на Windows) часто устанавливает переменную окружения `ELECTRON_RUN_AS_NODE=1`. Она заставляет процесс Electron вести себя как обычный Node.js вместо полноценного браузерного движка. Из-за этого запуск `cypress open` или `cypress run` падает с ошибкой запуска бинарника.

**Решение:** перед запуском Cypress в текущей сессии PowerShell сбросьте эту переменную:

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
```

После этого команды `npm run cy:open`, `npm run cy:run:login` и `npx cypress verify` будут работать штатно до закрытия этого окна терминала.

---

## 5. Разбор `cypress.config.js` и популярные настройки

Откройте [`new_cypress/cypress.config.js`](../new_cypress/cypress.config.js):

```javascript
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'b6k7dp',
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    viewportHeight: 1080,
    viewportWidth: 1920,
    blockHosts: ["*mc.yandex.ru"],
    baseUrl:"https://login.qa.studio"
  },
});

// Все параметры конфига: https://docs.cypress.io/guides/references/configuration
```

![Настройка baseUrl в cypress.config.js](../new_cypress/static/baseUrl.png)

Разберём каждую строку текущего конфига:

- `const { defineConfig } = require("cypress");` — подключает помощник `defineConfig` для автодополнения и проверки типов (здесь используется CommonJS `require`, так как конфиг выполняется в Node.js).
- `projectId: 'b6k7dp'` — идентификатор проекта для облачного сервиса Cypress Cloud (нужен, если вы захотите отправлять туда отчёты с параметром `--record`).
- `e2e: { ... }` — секция настроек для End-to-End тестов.
- `setupNodeEvents(on, config)` — функция-хук на стороне Node.js. Сюда подключают плагины, обработчики задач (`cy.task`) или чтение внешних файлов до старта браузера.
- `viewportWidth: 1920` и `viewportHeight: 1080` — размер виртуального окна браузера, в котором открывается тестируемый сайт (Full HD). По умолчанию в Cypress это `1000x660`.
- `blockHosts: ["*mc.yandex.ru"]` — блокирует запросы к счётчику Яндекс.Метрики. Внешние трекеры и аналитика часто тормозят загрузку страницы или вызывают лишние сетевые ошибки, поэтому их полезно отрезать на уровне конфига.
- `baseUrl: "https://login.qa.studio"` — базовый адрес сайта. Благодаря ему в тестах можно писать короткий путь `cy.visit('/')` вместо полного URL, а при переносе тестов на тестовый стенд (`https://staging.login.qa.studio`) достаточно поменять одну строку в конфиге.

### Практические настройки, которые часто добавляют в реальных проектах

Ниже показаны дополнительные параметры внутри `e2e: { ... }`, которые можно использовать при необходимости (для этого учебного репозитория оставляйте базовый конфиг без изменений):

```javascript
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'b6k7dp',
  e2e: {
    baseUrl: "https://login.qa.studio",
    viewportWidth: 1920,
    viewportHeight: 1080,
    blockHosts: ["*mc.yandex.ru"],

    // Сколько миллисекунд Cypress ждёт появления элемента / выполнения проверки (по умолчанию 4000)
    defaultCommandTimeout: 6000,

    // Повторные попытки упавшего теста: 2 раза в headless-режиме (runMode), 0 раз в UI (openMode)
    retries: {
      runMode: 2,
      openMode: 0,
    },

    // Запись видео при cypress run (по умолчанию false в Cypress 13+, можно включить явно)
    video: true,

    // Куда сохранять скриншоты при падении тестов или вызове cy.screenshot()
    screenshotsFolder: "cypress/screenshots",
  },
});
```

> [!NOTE]
> **Временная смена размера экрана для одного теста**
> Если глобально стоит `1920x1080`, но один тест должен проверить мобильную вёрстку, не меняйте `cypress.config.js` — вызовите `cy.viewport(375, 812)` или `cy.viewport('iphone-x')` прямо внутри `it(...)`.

---

## 6. Секреты и переменные окружения: `cypress.env.json` и `cy.env()`

**Золотое правило автоматизации:** никогда не храните реальные пароли, API-ключи и токены в коде тестов или в Git-репозитории.

Посмотрите, как это устроено в тесте покупки аватара [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js) и файле [`pokemon_data.json`](../new_cypress/cypress/helpers/pokemon_data.json):

В `pokemon_data.json` вместо настоящих данных лежат безопасные заглушки:

```json
{
  "url": "https://pokemonbattle.ru",
  "login": "USER_LOGIN",
  "password": "USER_PASSWORD",
  ...
}
```

А тест [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L6-L13) читает учётные данные через **`cy.env(...)`**:

```javascript
cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(({ USER_LOGIN, USER_PASSWORD }) => {
    const login = USER_LOGIN || poke_data.login;
    const password = USER_PASSWORD || poke_data.password;

    cy.visit(poke_data.url);

    cy.get(poke_page.email).type(login);
    cy.get(poke_page.password).type(password, { log: false });
    // ...
});
```

> [!IMPORTANT]
> **Важное изменение в Cypress 16.5.0: `Cypress.env()` удалён!**
> В старых статьях и видеоуроках вы часто встретите синхронный вызов `Cypress.env('USER_LOGIN')`. В Cypress `16.5.0` этот метод **удалён** — вместо него используется асинхронная команда **`cy.env(['KEY1', 'KEY2']).then(...)`**, которая работает через цепочку команд Cypress. Если написать `Cypress.env(...)` в этом проекте, тест упадёт с ошибкой.

### Два способа передать секреты локально

**Способ 1 — файл `new_cypress/cypress.env.json` (удобно при постоянной работе)**

Создайте файл `cypress.env.json` рядом с `cypress.config.js`. Он уже добавлен в [`.gitignore`](../new_cypress/.gitignore), поэтому Git его не увидит:

```json
{
  "USER_LOGIN": "your_email@example.com",
  "USER_PASSWORD": "your_password"
}
```

После этого можно запускать тест обычной командой:

```powershell
npm run cy:run:poke
```

**Способ 2 — флаг `--env` в командной строке (удобно для разового запуска или CI/CD)**

```powershell
npm run cy:run:poke -- --env USER_LOGIN=your_email@example.com,USER_PASSWORD=your_password
```

---

## 7. Пошаговый гид по Cypress UI (`npm run cy:open`)

Графический интерфейс Cypress — главное оружие инженера при написании и отладке тестов. Запустите его:

```powershell
cd .\new_cypress
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:open
```

### Шаг 1. Выбор типа тестирования
На стартовом экране Cypress предложит выбрать режим:
- **E2E Testing** — сквозные тесты всего приложения в реальном браузере (именно этот режим настроен в нашем проекте).
- **Component Testing** — модульное тестирование отдельных UI-компонентов (React, Vue и др., в данном проекте не используется).

Нажмите **E2E Testing**.

### Шаг 2. Выбор браузера
Cypress покажет список найденных на компьютере браузеров:
- **Electron** — встроенный браузер на базе Chromium, идёт в комплекте с Cypress и выбран по умолчанию. В Cypress 16 он помечен как устаревающий (deprecated), но работает максимально стабильно даже за корпоративным прокси/антивирусом.
- **Chrome / Edge / Firefox** — внешние браузеры, установленные в вашей ОС.

Выберите **Electron** (или **Chrome**, если нужно проверить именно его) и нажмите **Start E2E Testing in ...**.

### Шаг 3. Экран Specs (список тестовых файлов)
Откроется окно со списком всех файлов из `cypress/e2e/`:
- `lesson.cy.js`, `lesson_baseUrl.cy.js`, `lesson_before.cy.js`, `lesson_after.cy.js`
- `lesson_locators.cy.js`, `lesson_data.cy.js`
- `poke.cy.js`, `tutorial_basics.cy.js`, `skelet.cy.js`

Кликните по нужному файлу (например, `lesson_locators.cy.js`) — браузер сразу откроется и начнёт выполнять тесты.

### Шаг 4. Разбор окна Test Runner (выполнение тестов)

![Окно Cypress UI при выполнении тестов](../new_cypress/static/Cypress_UI.png)

Посмотрите на скриншот [`Cypress_UI.png`](../new_cypress/static/Cypress_UI.png) — окно разделено на несколько зон:

1. **Левая узкая панель навигации**:
   - **Specs** — вернуться к списку файлов с тестами.
   - **Runs** — история прогонов (при подключении Cypress Cloud).
   - **Settings** — просмотр текущей конфигурации (`baseUrl`, `viewportWidth`, подключённые переменные и др.).
2. **Command Log (журнал команд, левая колонка)**:
   - Сверху показана статистика: сколько тестов прошло (зелёная галочка `✓`), сколько упало (красный крестик `×`), общее время (`00:04`) и кнопка перезапуска прогона (`↻`).
   - Ниже — дерево `describe` → `it` → шаги (`VISIT`, `GET`, `TYPE`, `CLICK`, `ASSERT`).
   - Любое ожидание или сетевой запрос (`XHR` / `FETCH`) также отображается здесь.
3. **Верхняя панель над сайтом**:
   - **Иконка прицела (Selector Playground)** — крайняя слева от адресной строки. Позволяет кликнуть по любому элементу на странице и сразу получить готовый `cy.get('...')` селектор.
   - **Адресная строка** (`https://login.qa.studio/`) — текущий URL тестируемого приложения.
   - **Переключатель браузера** (на скриншоте `Chrome 124`) — можно на лету сменить браузер.
   - **Индикатор Viewport и масштаба** (`1920x1080 (66%)`) — показывает разрешение виртуального экрана и процент масштабирования, чтобы весь макет `1920x1080` помещался в окно ноутбука.
4. **Правая область (AUT — Application Under Test)**:
   - Здесь в реальном времени открыт ваш тестируемый сайт и выполняются клики и ввод текста.

### Шаг 5. Time Travel (машина времени) и DOM-снимки
Одна из самых удобных фич Cypress:
1. После завершения теста раскройте любой кейс `it(...)` в **Command Log**.
2. Наведите курсор (или кликните) на любую строку — например, `TYPE german@dolnikov.ru` или `CLICK`.
3. Правое окно мгновенно покажет **DOM-снимок** (снимок страницы) ровно в тот момент, когда выполнялась эта команда!
4. Для событий вроде `CLICK` можно переключаться между состоянием **Before** (до клика) и **After** (после клика), а красная точка покажет точное место, куда попал курсор.

### Шаг 6. Selector Playground (подбор локаторов)
Если вы пишете новый тест и не хотите вручную искать селектор в DevTools:
1. Нажмите иконку прицела в верхней панели над сайтом.
2. Наведите курсор на кнопку или поле ввода на странице — Cypress подсветит элемент и покажет подсказку с селектором.
3. Кликните по элементу: селектор скопируется в поле сверху, а рядом появится количество найденных элементов (в идеале `1 element`).
4. Нажмите кнопку копирования и вставьте селектор в ваш JSON-файл в `cypress/locators/`.

### Шаг 7. DevTools, `cy.log()` и скрытие секретов

Поскольку тест работает внутри реального браузера, вы можете в любой момент нажать **`F12`** (или `Ctrl + Shift + I` / `Cmd + Option + I`) прямо в окне Cypress:
- Клик по команде в **Command Log** выводит в вкладку **Console** полную техническую информацию: какой DOM-элемент нашёл `cy.get()`, сколько их было, какое тело запроса отправилось на сервер.
- Вкладка **Network** показывает все реальные HTTP-запросы сайта (очень помогает при настройке `cy.intercept()`).

Для собственных заметок в журнале команд используйте `cy.log()`:

```javascript
cy.log('Начинаем оформление тестового заказа');
```

А для паролей и токенов в `.type()` обязательно передавайте `{ log: false }` (как сделано в [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L13)), чтобы в **Command Log** и на скриншотах вместо пароля отображались звёздочки:

```javascript
cy.get(poke_page.password).type(password, { log: false });
```

### Шаг 8. Консольный режим (`cypress run`)

Когда тесты отлажены в UI, их запускают в консоли (или на сервере CI/CD) без графического окна:

![Вывод Cypress в терминале при запуске cypress run](../new_cypress/static/Cypress_cli.png)

В терминале (см. [`Cypress_cli.png`](../new_cypress/static/Cypress_cli.png)) вы видите прогресс по каждому `it(...)`, итоговую таблицу `(Results)` с количеством прошедших/упавших тестов, путь к сохранённому видео (если включено `video: true`) и скриншотам ошибок.

---

**Что дальше?** Переходите к [главе 4: Справочник команд Cypress и разбор реальных тестов проекта](./04_commands_and_examples.md).
