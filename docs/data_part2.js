window.COURSE_MODULES = window.COURSE_MODULES || [];
window.COURSE_QUIZZES = window.COURSE_QUIZZES || {};
window.JS_PRESETS = window.JS_PRESETS || [];

window.COURSE_MODULES.push(
    {
        id: "03-setup-ui",
        number: "03",
        title: "Настройка, конфиги и Cypress UI",
        subtitle: "Структура проекта new_cypress, скрипты package.json, разбор cypress.config.js, секреты через cy.env() и интерфейс Test Runner",
        readingTime: "15 мин",
        html: `
<h2>1. Структура проекта new_cypress</h2>
<p>Весь учебный проект автотестов находится в папке <code>new_cypress/</code>. Локаторы страниц и тестовые данные отделены от сценариев: если изменится селектор кнопки или тестовый пароль, правка вносится в одном JSON-файле, а не во всех тестах сразу.</p>
<pre><code class="language-bash">new_cypress/
├── .gitignore                 # Игнорирует node_modules, скриншоты, видео и cypress.env.json
├── .node-version              # Рекомендуемая версия Node.js (24.23.0)
├── cypress.config.js          # Главный файл конфигурации Cypress
├── cypress.env.json           # Локальные секреты (создаётся вручную, в Git не попадает)
├── package.json               # Скрипты запуска (npm run ...) и зависимость Cypress 16.5.0
├── static/                    # Скриншоты для учебника и документации
└── cypress/
    ├── e2e/                   # Файлы с тестами (*.cy.js)
    │   ├── lesson.cy.js ... lesson_data.cy.js
    │   ├── poke.cy.js         # Сквозной E2E-тест покупки аватара
    │   ├── skelet.cy.js       # Пустой шаблон для нового теста
    │   └── tutorial_basics.cy.js  # Учебный зелёный тест с комментариями
    ├── fixtures/              # Статические фикстуры (example.json)
    ├── helpers/               # Тестовые данные (default_data.json, pokemon_data.json)
    ├── locators/              # CSS-селекторы страниц в JSON
    └── support/               # Общие настройки (e2e.js) и свои команды (commands.js)</code></pre>

<h2>2. Версия Node.js, .node-version и .gitignore</h2>
<p>В файле <code>new_cypress/.node-version</code> зафиксирована версия <code>24.23.0</code>. На Windows удобно переключаться на неё через менеджер версий <code>fnm</code>:</p>
<pre><code class="language-bash">cd .\\new_cypress
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version   # ожидается v24.23.0
npm install
npx cypress verify</code></pre>

<p>Файл <code>new_cypress/.gitignore</code> защищает репозиторий от временных файлов и утечки паролей:</p>
<table>
  <thead>
    <tr><th>Строка в .gitignore</th><th>Зачем игнорировать</th></tr>
  </thead>
  <tbody>
    <tr><td><code>node_modules/</code></td><td>Тысячи файлов установленных библиотек — каждый разработчик ставит их локально через <code>npm install</code>.</td></tr>
    <tr><td><code>.DS_Store</code></td><td>Служебный файл macOS.</td></tr>
    <tr><td><code>cypress/screenshots/</code></td><td>Скриншоты, которые Cypress автоматически делает при падении теста в <code>cypress run</code>.</td></tr>
    <tr><td><code>cypress/videos/</code></td><td>Видеозаписи прогонов.</td></tr>
    <tr><td><code>cypress.env.json</code></td><td>Локальный файл с реальными логинами и паролями.</td></tr>
  </tbody>
</table>

<h2>3. Скрипты в package.json</h2>
<p>В <code>new_cypress/package.json</code> настроены готовые команды запуска:</p>
<pre><code class="language-json">{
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
  }
}</code></pre>

<table>
  <thead>
    <tr><th>Команда</th><th>Что запускает</th><th>Когда использовать</th></tr>
  </thead>
  <tbody>
    <tr><td><code>npm run cy:open</code></td><td>Графический интерфейс Cypress UI</td><td>При написании, отладке и пошаговом разборе тестов.</td></tr>
    <tr><td><code>npm run cy:run:tutorial</code></td><td><code>tutorial_basics.cy.js</code></td><td>Для обучения и самопроверки заданий 1–5 (все 4 теста зелёные).</td></tr>
    <tr><td><code>npm run cy:run:practice</code></td><td><code>practice_real_world.cy.js</code></td><td>Расширенная практика (6 готовых тестов + 3 шаблона <code>it.skip</code> для заданий 6–8).</td></tr>
    <tr><td><code>npm run cy:run</code> / <code>cy:run:login</code></td><td><code>lesson_locators.cy.js</code></td><td>Основной набор для <code>login.qa.studio</code> (5 проходят, 6-й ловит баг сайта).</td></tr>
    <tr><td><code>npm run cy:run:data</code></td><td><code>lesson_data.cy.js</code></td><td>Те же 6 кейсов с данными из <code>default_data.json</code>.</td></tr>
    <tr><td><code>npm run cy:run:lessons</code></td><td>Все файлы <code>lesson*.cy.js</code></td><td>Массовый прогон уроков без <code>skelet.cy.js</code> и <code>poke.cy.js</code>.</td></tr>
    <tr><td><code>npm run cy:run:poke</code></td><td><code>poke.cy.js</code></td><td>Сквозная покупка аватара на <code>pokemonbattle.ru</code> (нужны креды).</td></tr>
  </tbody>
</table>

<div class="callout info">
  <strong>Зачем передавать <code>--spec</code> или использовать npm-скрипты?</strong><br>
  Хотя шаблон <code>skelet.cy.js</code> уже исключён через <code>excludeSpecPattern</code> в <code>cypress.config.js</code>, без фильтра Cypress запустит сразу все наборы (и учебные, и <code>lesson_locators</code> с намеренно падающим кейсом №6, и <code>poke.cy.js</code>). Дополнительные флаги передаются через <code>--</code>, например: <code>npm run cy:run:login -- --headed</code>.
</div>

<h2>4. Особенность терминала IDE на Windows (ELECTRON_RUN_AS_NODE)</h2>
<p>Встроенный терминал VS Code и некоторых других IDE на Windows часто задаёт переменную <code>ELECTRON_RUN_AS_NODE=1</code>. Из-за неё бинарник Electron запускается как обычный Node.js и Cypress падает при старте.</p>
<pre><code class="language-bash">Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue</code></pre>
<p>Выполняйте эту строку один раз в новой сессии PowerShell перед первым запуском <code>npm run cy:*</code> или <code>npx cypress ...</code>.</p>

<h2>5. Разбор cypress.config.js и полезные опции</h2>
<pre><code class="language-js">const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: "b6k7dp",
  e2e: {
    setupNodeEvents(on, config) {
      // Обработчики событий на стороне Node.js
    },
    viewportHeight: 1080,
    viewportWidth: 1920,
    blockHosts: ["*mc.yandex.ru"],
    baseUrl: "https://login.qa.studio",
    excludeSpecPattern: ["**/skelet.cy.js"],
  },
});</code></pre>

<img src="assets/screenshots/baseUrl.jpg" alt="Настройка baseUrl в cypress.config.js" class="guide-img">

<ul>
  <li><code>baseUrl</code> — базовый URL сайта. Позволяет писать короткий вызов <code>cy.visit('/')</code> и переключать стенды в одном месте.</li>
  <li><code>viewportWidth</code> и <code>viewportHeight</code> — виртуальное разрешение экрана браузера (<code>1920x1080</code>). Для одного мобильного теста можно локально вызвать <code>cy.viewport('iphone-x')</code>.</li>
  <li><code>blockHosts</code> — блокировка сторонних доменов вроде счётчиков аналитики (<code>*mc.yandex.ru</code>), чтобы они не замедляли тесты.</li>
  <li><code>excludeSpecPattern</code> — исключает файлы по шаблону из автоматического поиска (например, незаполненный <code>**/skelet.cy.js</code>).</li>
</ul>

<p>Дополнительные опции внутри <code>e2e: { ... }</code> для реальных проектов:</p>
<pre><code class="language-js">defaultCommandTimeout: 6000,            // Время ожидания элементов и .should() (по умолчанию 4000 мс)
retries: { runMode: 2, openMode: 0 },   // Повторы упавшего теста в headless CI (runMode)
video: true,                            // Запись видео при cypress run
screenshotsFolder: "cypress/screenshots" // Папка для скриншотов ошибок</code></pre>

<h2>6. Секреты: cypress.env.json и cy.env()</h2>
<p>Никогда не коммитьте реальные пароли в Git. В файле <code>cypress/helpers/pokemon_data.json</code> лежат только безопасные заглушки <code>"USER_LOGIN"</code> и <code>"USER_PASSWORD"</code>.</p>

<div class="callout info">
  <strong>Изменение в Cypress 16.5.0:</strong> синхронный метод <code>Cypress.env('KEY')</code> удалён! Вместо него используется асинхронная команда <code>cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(...)</code>.
</div>

<pre><code class="language-js">cy.env(["USER_LOGIN", "USER_PASSWORD"]).then(({ USER_LOGIN, USER_PASSWORD }) =&gt; {
  const login = USER_LOGIN || poke_data.login;
  const password = USER_PASSWORD || poke_data.password;
  // ...
});</code></pre>

<p>Передать реальные значения можно двумя способами:</p>
<ol>
  <li>Создать локальный файл <code>new_cypress/cypress.env.json</code> (он уже в <code>.gitignore</code>) с ключами <code>USER_LOGIN</code> и <code>USER_PASSWORD</code> и запускать <code>npm run cy:run:poke</code>.</li>
  <li>Передать через CLI: <code>npm run cy:run:poke -- --env USER_LOGIN=mail@example.com,USER_PASSWORD=secret</code>.</li>
</ol>

<h2>7. Пошаговый гид по Cypress UI (npm run cy:open)</h2>
<ol>
  <li><strong>Выбор типа тестирования:</strong> выберите <strong>E2E Testing</strong>.</li>
  <li><strong>Выбор браузера:</strong> выберите <strong>Electron</strong> (встроенный браузер, работает стабильнее за антивирусами/прокси, хоть и помечен в Cypress 16 как устаревающий) или внешний <strong>Chrome</strong>.</li>
  <li><strong>Экран Specs:</strong> кликните на <code>tutorial_basics.cy.js</code> или <code>lesson_locators.cy.js</code>.</li>
</ol>

<img src="assets/screenshots/Cypress_UI.jpg" alt="Интерфейс Cypress UI Test Runner" class="guide-img">

<ul>
  <li><strong>Command Log (слева):</strong> дерево <code>describe</code> → <code>it</code> → шаги (<code>VISIT</code>, <code>GET</code>, <code>TYPE</code>, <code>CLICK</code>, <code>ASSERT</code>) и перехваченные запросы.</li>
  <li><strong>Time Travel (машина времени):</strong> кликните на любой шаг в Command Log, чтобы увидеть DOM-снимок страницы ровно в момент выполнения команды (с состояниями <em>Before</em> и <em>After</em> для клика).</li>
  <li><strong>Selector Playground (иконка прицела):</strong> позволяет кликнуть по элементу на сайте справа и сразу скопировать готовый <code>cy.get('...')</code>.</li>
  <li><strong>Viewport и масштаб:</strong> сверху видно размер виртуального экрана (<code>1920x1080</code>) и коэффициент масштабирования под ваше окно.</li>
  <li><strong>DevTools и <code>cy.log()</code>:</strong> нажмите <code>F12</code> внутри окна Cypress — клик по команде в логе выведет в консоль DevTools найденный DOM-элемент или тело сетевого запроса. Свои подсказки выводите через <code>cy.log('текст')</code>, а пароли скрывайте через <code>{ log: false }</code>.</li>
</ul>

<div class="callout tip">
  <strong>Запуск настоящего Cypress прямо из портала:</strong> выполните <code>npm run portal</code> в папке <code>new_cypress</code> и откройте <code>http://127.0.0.1:4173</code> — во вкладке <strong>«Симулятор Cypress»</strong> активируется панель реального запуска (с живым выводом, статусом прогона и просмотром скриншотов падений).
</div>
<p>Для отчётности и CI/CD используется консольный прогон <code>cypress run</code>:</p>
<img src="assets/screenshots/Cypress_cli.jpg" alt="Вывод Cypress в терминале при запуске cypress run" class="guide-img">

<h2>8. Чек-лист настройки локального окружения</h2>
<p>Интерактивный симулятор учит основам, но настоящую специфику автоматизации (терминал, пути, переменные окружения, прокси и логи) можно освоить только на локально настроенном проекте. Отмечайте шаги по мере выполнения — прогресс сохраняется в браузере:</p>
<div class="env-checklist-card" data-env-checklist>
  <div class="env-check-header">
    <strong>Мой локальный стенд</strong>
    <div class="env-check-actions">
      <span id="env-checklist-progress" class="lesson-badge">0 / 10 готово</span>
      <button id="env-checklist-reset" class="btn btn-ghost btn-sm" type="button">Сбросить</button>
    </div>
  </div>
  <div class="env-checklist-items">
    <label class="env-check-item"><input type="checkbox" data-env-step="git-clone"><span>Установлен <strong>Git</strong> и репозиторий склонирован локально</span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="vscode"><span>Установлена IDE (VS Code / аналог) и открыта папка <code>autotesting_JavaScript_Cypress</code></span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="node-fnm"><span>Установлен Node.js <code>v24.23.0</code> (из <code>new_cypress/.node-version</code> через <code>fnm</code> или установщик)</span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="cd-new-cypress"><span>В терминале выполнен переход <code>cd new_cypress</code> (там лежит <code>package.json</code>)</span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="npm-ci"><span>Выполнен <code>npm ci</code> (или <code>npm install</code>) и <code>npx cypress verify</code></span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="unset-electron"><span>На Windows сброшена переменная <code>Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue</code></span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="env-json"><span>Создан локальный <code>new_cypress/cypress.env.json</code> (в <code>.gitignore</code>) с <code>USER_LOGIN</code> и <code>USER_PASSWORD</code></span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="cy-open"><span>Запущен Cypress UI через <code>npm run cy:open</code> и открыт Time Travel + Selector Playground</span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="green-runs"><span>Успешно пройдены локальные проверки: <code>lint:static</code>, <code>typecheck</code>, <code>cy:run:docs</code>, <code>cy:run:tutorial</code> и <code>cy:run:ts</code></span></label>
    <label class="env-check-item"><input type="checkbox" data-env-step="ci-check"><span>Проверен запуск workflow <code>.github/workflows/cypress.yml</code> во вкладке Actions на GitHub</span></label>
  </div>
</div>

<h2>9. Живые грабли установки (из опыта этого проекта)</h2>
<table>
  <thead>
    <tr><th>Ошибка / симптом</th><th>Причина</th><th>Как исправить</th></tr>
  </thead>
  <tbody>
    <tr><td><code>ENOENT: Could not read package.json</code></td><td>Команда запущена из корня репозитория, а не из <code>new_cypress</code></td><td>Выполните <code>cd new_cypress</code> перед <code>npm run ...</code></td></tr>
    <tr><td><code>bad option: --smoke-test</code> при запуске Cypress</td><td>Терминал Electron-IDE пробросил <code>ELECTRON_RUN_AS_NODE=1</code></td><td>Выполните <code>Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue</code></td></tr>
    <tr><td>HTTP <code>499</code> на стилях/скриптах в Chrome</td><td>Локальный антивирус/прокси (например, Kaspersky HTTPS-инспекция) обрывает запросы Chrome</td><td>Запускайте локально в <strong>Electron</strong> (в CI на <code>ubuntu-latest</code> Chrome работает чисто)</td></tr>
    <tr><td><code>No version of Cypress is installed</code></td><td>Бинарник Cypress не скачан в локальный кэш</td><td>Выполните <code>npx cypress install</code> и проверьте через <code>npx cypress verify</code></td></tr>
    <tr><td><code>502 Bad Gateway</code> на <code>pokemonbattle.ru</code></td><td>Временная недоступность внешнего учебного сервера</td><td>Повторите прогон позже или отрабатывайте сценарии на <code>cy.intercept()</code> / мини-браузере</td></tr>
    <tr><td>Логин/пароль попали в <code>default_data.json</code> или git</td><td>Хранение секретов в отслеживаемых файлах</td><td>Храните реальные учётные данные только в gitignored <code>cypress.env.json</code> и читайте через <code>cy.env([...])</code></td></tr>
  </tbody>
</table>
`
    },
    {
        id: "04-commands",
        number: "04",
        title: "Команды Cypress и разбор тестов проекта",
        subtitle: "Справочник команд и проверок, кастомные команды, эволюция от lesson.cy.js к lesson_data.cy.js и разбор E2E-теста poke.cy.js",
        readingTime: "15 мин",
        html: `
<h2>1. Справочник основных команд Cypress</h2>
<table>
  <thead>
    <tr><th>Команда</th><th>Что делает</th><th>Пример из проекта</th></tr>
  </thead>
  <tbody>
    <tr><td><code>cy.visit(url)</code></td><td>Открывает страницу (относительно <code>baseUrl</code>).</td><td><code>cy.visit('/')</code></td></tr>
    <tr><td><code>cy.url()</code></td><td>Возвращает текущий URL для проверки переходов.</td><td><code>cy.url().should('include', '/shop')</code></td></tr>
    <tr><td><code>cy.get(selector)</code></td><td>Ищет элементы по CSS-селектору и ждёт их появления.</td><td><code>cy.get(main_page.email)</code></td></tr>
    <tr><td><code>cy.contains(text)</code></td><td>Ищет текст или проверяет его наличие внутри элемента.</td><td><code>cy.get(result_page.title).contains('Авторизация прошла успешно')</code></td></tr>
    <tr><td><code>.first()</code></td><td>Выбирает первый элемент из найденного списка.</td><td><code>cy.get(poke_page.available_avatar_buy).first().click()</code></td></tr>
    <tr><td><code>.type(text, opts)</code></td><td>Печатает текст. Поддерживает <code>{ log: false }</code> и <code>{ delay: 60 }</code>.</td><td><code>cy.get(poke_page.password).type(password, { log: false })</code></td></tr>
    <tr><td><code>.click()</code></td><td>Ждёт готовности элемента и кликает по нему.</td><td><code>cy.get(main_page.login_button).click()</code></td></tr>
    <tr><td><code>.blur()</code></td><td>Снимает фокус с поля (запускает валидацию по потере фокуса).</td><td><code>cy.get(poke_page.card_name).type(poke_data.card_name).blur()</code></td></tr>
  </tbody>
</table>

<h3>Проверки (.should() и .and())</h3>
<p><code>.should()</code> (и его синоним в цепочке <code>.and()</code>) автоматически повторяет проверку до истечения <code>defaultCommandTimeout</code>:</p>
<table>
  <thead>
    <tr><th>Утверждение</th><th>Значение</th><th>Пример</th></tr>
  </thead>
  <tbody>
    <tr><td><code>be.visible</code></td><td>Элемент отображается пользователю.</td><td><code>cy.get(result_page.title).should('be.visible')</code></td></tr>
    <tr><td><code>not.be.visible</code></td><td>Элемент скрыт.</td><td><code>cy.get(result_page.title).should('not.be.visible')</code></td></tr>
    <tr><td><code>have.css</code></td><td>Проверка CSS-свойства.</td><td><code>cy.get(main_page.forgot_pass_btn).should('have.css', 'color', 'rgb(0, 85, 152)')</code></td></tr>
    <tr><td><code>not.have.class</code></td><td>Отсутствует указанный CSS-класс.</td><td><code>cy.get(poke_page.pay_button).should('not.have.class', 'disable')</code></td></tr>
    <tr><td><code>contain</code></td><td>Элемент содержит подстроку текста.</td><td><code>cy.get(poke_page.success_title).should('be.visible').and('contain', 'Покупка прошла успешно')</code></td></tr>
    <tr><td><code>eq</code></td><td>Строгое равенство (удобно для HTTP-статусов).</td><td><code>cy.wait('@payments').its('response.statusCode').should('eq', 200)</code></td></tr>
  </tbody>
</table>

<h3>Сеть, ожидания и пользовательские команды</h3>
<ul>
  <li><code>cy.intercept(method, url)</code> + <code>.as('alias')</code> — перехват HTTP-запроса браузера и присвоение ему имени.</li>
  <li><code>cy.wait('@alias')</code> — ожидание завершения именно этого сетевого запроса (вместо слепого <code>cy.wait(5000)</code>).</li>
  <li><code>cy.request(...)</code> — прямой HTTP-запрос на API из теста (без браузерного UI).</li>
  <li><code>Cypress.Commands.add(name, fn)</code> — регистрация собственной команды в <code>cypress/support/commands.js</code> (файл <code>e2e.js</code> автоматически импортирует <code>./commands</code>).</li>
</ul>

<div class="interactive-diagram" data-diagram-title="Поток перехвата сети cy.intercept()">
  <div class="diagram-nodes">
    <button type="button" class="diagram-node active" data-title="1. Регистрация шпиона: cy.intercept()" data-desc="Перехватчик объявляется ДО действия, которое вызовет запрос. Cypress запоминает шаблон URL и вешает на него алиас через .as('payments')." data-code="cy.intercept('POST', 'https://lavka.pokemonbattle.ru/payments').as('payments');">1. Регистрация cy.intercept()</button>
    <button type="button" class="diagram-node" data-title="2. Действие пользователя: .click()" data-desc="Тест нажимает кнопку отправки формы или оплаты. В этот момент браузер формирует и отправляет сетевой запрос на сервер." data-code="cy.get(poke_page.threeds_submit)&#10;  .should('not.have.class', 'disable')&#10;  .click();">2. Действие .click()</button>
    <button type="button" class="diagram-node" data-title="3. Перехват XHR / Fetch в прокси Cypress" data-desc="Локальный прокси Cypress перехватывает подходящий запрос, может проверить тело req.body, подменить ответ (stub) или просто пропустить его к реальному серверу." data-code="cy.intercept('POST', '**/luhn_check', (req) =&gt; {&#10;  if (req.body?.card_number === poke_data.card_number) {&#10;    req.alias = 'luhnCheckValid';&#10;  }&#10;});">3. Перехват XHR/Fetch</button>
    <button type="button" class="diagram-node" data-title="4. Синхронизация и проверка: cy.wait('@alias')" data-desc="Вместо ненадёжной паузы cy.wait(5000) тест ждёт ровно завершения нужного запроса и проверяет HTTP-статус ответа сервера." data-code="cy.wait('@payments')&#10;  .its('response.statusCode')&#10;  .should('eq', 200);">4. Ожидание cy.wait('@alias')</button>
  </div>
  <div class="diagram-detail"></div>
</div>

<pre><code class="language-js">// cypress/support/commands.js
Cypress.Commands.add("logout", () =&gt; {
  cy.request("GET", "https://api.pokemonbattle.me/v2/pokemons?page=1").then((response) =&gt; {
    expect(response.status).to.eq(200);
  });
});</code></pre>

<h2>2. Эволюция тестов login.qa.studio: от простого к поддерживаемому</h2>
<div class="callout tip">
  <strong>Путь рефакторинга в папке <code>cypress/e2e/</code>:</strong><br>
  <code>lesson.cy.js</code> (всё внутри <code>it</code>) → <code>lesson_baseUrl.cy.js</code> (домен вынесен в конфиг) → <code>lesson_before.cy.js</code> (старт в <code>beforeEach</code>) → <code>lesson_after.cy.js</code> (общий финал в <code>afterEach</code>) → <code>lesson_locators.cy.js</code> (локаторы в JSON + 6 кейсов) → <code>lesson_data.cy.js</code> (данные в JSON).
</div>

<ol>
  <li><strong><code>lesson.cy.js</code>:</strong> 4 теста, в каждом повторяется полный URL <code>https://login.qa.studio</code>, проверка цвета кнопки и финал с крестиком.</li>
  <li><strong><code>lesson_baseUrl.cy.js</code>:</strong> адрес вынесен в <code>cypress.config.js</code>, везде используется <code>cy.visit('/')</code>.</li>
  <li><strong><code>lesson_before.cy.js</code>:</strong> открытие сайта и проверка цвета ссылки <code>#forgotEmailButton</code> вынесены в <code>beforeEach</code>.</li>
  <li><strong><code>lesson_after.cy.js</code>:</strong> проверка видимости кнопки закрытия вынесена в <code>afterEach</code>.</li>
  <li><strong><code>lesson_locators.cy.js</code>:</strong> селекторы разложены по файлам <code>main_page.json</code>, <code>recovery_password_page.json</code>, <code>result_page.json</code>, в <code>afterEach</code> модальное окно закрывается кликом по <code>result_page.close</code> и проверяется <code>not.be.visible</code> у <code>result_page.title</code>, добавлены ещё 2 кейса (итого 6).</li>
  <li><strong><code>lesson_data.cy.js</code>:</strong> все тестовые логины и пароли вынесены в <code>cypress/helpers/default_data.json</code>.</li>
</ol>

<img src="assets/screenshots/hooks.jpg" alt="Хуки beforeEach и afterEach в lesson_locators.cy.js" class="guide-img">
<img src="assets/screenshots/locators.jpg" alt="Локаторы в JSON-файлах" class="guide-img">
<img src="assets/screenshots/user_data.jpg" alt="Тестовые данные в default_data.json" class="guide-img">

<h3>Почему 6-й кейс (GerMan@Dolnikov.ru) падает?</h3>
<p>По стандарту email не чувствителен к регистру: сайт должен приводить <code>GerMan@Dolnikov.ru</code> к строчным буквам и пускать пользователя. На учебном стенде <code>login.qa.studio</code> в этом месте намеренно оставлен баг — сервер отвечает <em>«Такого логина или пароля нет»</em>, поэтому 6-й тест падает и подтверждает, что автотест ловит реальную ошибку.</p>

<h2>3. Разбор сквозного E2E-теста poke.cy.js</h2>
<p>Файл <code>cypress/e2e/poke.cy.js</code> проверяет покупку аватара тренера на <code>https://pokemonbattle.ru</code>:</p>
<ol>
  <li><strong>Секреты через <code>cy.env</code>:</strong> читает <code>USER_LOGIN</code> и <code>USER_PASSWORD</code>, а если они не заданы — берёт заглушки через <code>||</code>. Пароль вводится с <code>{ log: false }</code>.</li>
  <li><strong>Выбор аватара:</strong> переход по <code>[data-qa="shop"]</code>, проверка URL <code>/shop</code> и клик по первой доступной кнопке <code>.first().click()</code>.</li>
  <li><strong>Защита от гонки запросов <code>/luhn_check</code>:</strong> при вводе номера карты фронтенд шлёт <code>POST /luhn_check</code> на каждую цифру. Ранние ответы <code>400</code> для неполного номера могут прийти позже ответа <code>200</code> для 16 цифр и снова заблокировать кнопку оплаты. Поэтому тест вводит номер с <code>{ delay: 60 }</code>, вешает условный алиас <code>req.alias = 'luhnCheckValid'</code> только на запрос с полным номером карты (проверка <code>body?.card_number === poke_data.card_number</code>), вызывает <code>.blur()</code> на имени держателя карты и дожидается ответа <code>200</code>.</li>
  <li><strong>3DS и финал <code>/payments</code>:</strong> ввод 3DS-кода <code>56456</code>, ожидание <code>cy.wait('@payments').its('response.statusCode').should('eq', 200)</code>, проверка URL <code>/payment_success</code> и текста <em>«Покупка прошла успешно»</em>.</li>
</ol>
<pre><code class="language-js">cy.intercept("POST", "https://lavka.pokemonbattle.ru/luhn_check", (req) =&gt; {
  const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  if (body?.card_number === poke_data.card_number) {
    req.alias = "luhnCheckValid";
  }
});
cy.intercept("POST", "https://lavka.pokemonbattle.ru/payments").as("payments");

cy.get(poke_page.card_number).type(poke_data.card_number, { delay: 60 });
cy.wait("@luhnCheckValid").its("response.statusCode").should("eq", 200);
cy.get(poke_page.card_date).type(poke_data.card_date);
cy.get(poke_page.card_csv).type(poke_data.card_csv);
cy.get(poke_page.card_name).type(poke_data.card_name).blur();
cy.wait("@luhnCheckValid").its("response.statusCode").should("eq", 200);
cy.get(poke_page.pay_button).should("not.have.class", "disable").click();</code></pre>
`
    },
    {
        id: "05-limitations",
        number: "05",
        title: "Ограничения Cypress и ошибки новичков",
        subtitle: "Архитектурные границы (одна вкладка, cross-origin, iframe, диалоги, TLS-прокси) и 4 частых антипаттерна",
        readingTime: "10 мин",
        html: `
<h2>1. Архитектурные ограничения Cypress</h2>
<figure class="guide-figure">
  <img src="assets/fig_cypress_limits.svg" alt="4 главных ограничения Cypress и способы обхода" class="guide-img">
  <figcaption>Четыре ключевых ограничения Cypress (одна вкладка, Cross-Origin, iframe/OS-окна, TLS-прокси) и типовые решения.</figcaption>
</figure>

<h3>1.1. Одна вкладка браузера (target="_blank")</h3>
<p>Cypress выполняется внутри одной вкладки и не умеет переключаться на новые вкладки или окна. Если у ссылки указан атрибут <code>target="_blank"</code>, перед кликом его удаляют через <code>.invoke('removeAttr', 'target')</code>:</p>
<pre><code class="language-js">cy.get("a.terms-link").invoke("removeAttr", "target").click();
cy.url().should("include", "/terms");</code></pre>

<h3>1.2. Разные домены (Cross-Origin) и cy.origin()</h3>
<p>Из-за политики Same-Origin один тест по умолчанию привязан к одному источнику (протокол + домен + порт). Если пользователь переходит на другой домен (например, внешний OAuth-логин), команды для второго домена оборачивают в <code>cy.origin()</code>:</p>
<pre><code class="language-js">cy.origin("https://auth.partner.example", () =&gt; {
  cy.get("#email").type("user@example.com");
  cy.get("#submit").click();
});</code></pre>
<p>В <code>poke.cy.js</code> интерфейс остаётся на <code>pokemonbattle.ru</code>, а запросы на <code>lavka.pokemonbattle.ru</code> идут в фоне, поэтому <code>cy.origin()</code> там не нужен.</p>

<h3>1.3. Встроенные фреймы (&lt;iframe&gt;) и CAPTCHA</h3>
<ul>
  <li><code>cy.get()</code> ищет только в основном документе и не заглядывает внутрь <code>&lt;iframe&gt;</code>. Для same-origin фрейма приходится добираться до <code>its('0.contentDocument.body')</code> и оборачивать через <code>.then(cy.wrap)</code>.</li>
  <li>Автоматизировать и обходить CAPTCHA (reCAPTCHA, Turnstile и др.) нельзя — на тестовых стендах их отключают или включают тестовый режим.</li>
</ul>

<h3>1.4. Нативные окна ОС и мобильные приложения</h3>
<ul>
  <li><strong><code>alert()</code> / <code>confirm()</code>:</strong> Cypress закрывает их автоматически; текст или ответ проверяют через <code>cy.on('window:alert', ...)</code> и <code>cy.on('window:confirm', () =&gt; false)</code>.</li>
  <li><strong>Окно выбора файла (File Picker):</strong> системный диалог Windows/macOS недоступен браузеру — файлы передают через <code>cy.get('input[type="file"]').selectFile('cypress/fixtures/example.json')</code>.</li>
  <li><strong>Нативные мобильные и десктопные приложения:</strong> Cypress тестирует только веб-сайты в браузере (для мобильной вёрстки есть <code>cy.viewport('iphone-x')</code>).</li>
</ul>

<h3>1.5. Прокси Cypress и перехват HTTPS антивирусом (реальный случай проекта)</h3>
<div class="callout warn">
  <strong>Кейс из этого репозитория (Chrome + Kaspersky на Windows):</strong><br>
  При запуске <code>npm run cy:run:login -- --browser chrome</code> тесты падали ещё в <code>beforeEach</code> с ошибкой <code>expected rgb(0, 0, 0) to equal rgb(0, 85, 152)</code>. HTML-документ <code>login.qa.studio</code> приходил со статусом <code>200</code>, но CSS и JS (<code>src/styles.css</code>, <code>src/script.js</code>) через локальный прокси Cypress блокировались антивирусом с HTTP <strong>499</strong> («Обнаружена проблема при проверке сертификата»).<br>
  Флаг <code>chromeWebSecurity: false</code> здесь не помогает — используйте встроенный <strong>Electron</strong> по умолчанию или добавьте исключение для прокси Cypress.
</div>

<h2>2. Частые ошибки новичков</h2>

<h3>Ошибка 1. Сохранение результата cy.get() в переменную</h3>
<pre><code class="language-js">// ❌ Неправильно: команды Cypress асинхронны и ставятся в очередь
const text = cy.get("#messageHeader").text();

// ✅ Правильно: проверяйте через .should() или читайте внутри .then()
cy.get("#messageHeader").should("contain", "Авторизация прошла успешно");
cy.get("#messageHeader").then(($el) =&gt; {
  const text = $el.text();
  expect(text).to.include("Авторизация прошла успешно");
});</code></pre>

<h3>Ошибка 2. Жёсткое ожидание по времени cy.wait(5000)</h3>
<pre><code class="language-js">// ❌ Неправильно: тест зря ждёт 5 секунд или падает, если сеть медленнее
cy.wait(5000);

// ✅ Правильно: ждите событие DOM через .should() или сетевой запрос через cy.intercept()
cy.intercept("POST", "https://lavka.pokemonbattle.ru/payments").as("payments");
cy.get(poke_page.threeds_submit).click();
cy.wait("@payments").its("response.statusCode").should("eq", 200);</code></pre>

<h3>Ошибка 3. Хрупкие селекторы</h3>
<p>Не используйте длинные цепочки от <code>body &gt; div:nth-child(2) &gt; ...</code> и автогенерируемые классы вроде <code>.sc-dkzDqf</code>. Предпочитайте тестовые атрибуты (<code>[data-qa="shop"]</code>), уникальные <code>#id</code> и семантические классы, вынося их в <code>cypress/locators/*.json</code>.</p>

<h3>Ошибка 4. Секреты в коде и репозитории</h3>
<p>Не пишите реальные пароли в тестах и отслеживаемых JSON-файлах. Используйте <code>cypress.env.json</code> (в <code>.gitignore</code>) или флаг <code>--env</code>, читайте через <code>cy.env(...)</code> и скрывайте ввод пароля опцией <code>{ log: false }</code>.</p>
`
    },
    {
        id: "06-practice",
        number: "06",
        title: "Живой пример и 8 практических заданий",
        subtitle: "Разбор tutorial_basics.cy.js, practice_real_world.cy.js, 10 примеров examples/*.cy.js и 8 пошаговых задач для самостоятельной практики",
        readingTime: "20 мин",
        html: `
<div class="callout info">
  <strong>Дополнительно — 10 готовых автономных примеров:</strong> в папке <code>new_cypress/cypress/e2e/examples/</code> собраны короткие эталонные спеки (проверки, формы, <code>cy.viewport()</code>, стабы <code>cy.intercept()</code>, фикстуры, <code>cy.wrap()</code>, алиасы/<code>.within()</code>, <code>cy.clock()</code>, cookies/localStorage и JSON-контракт). Запустить все сразу: <code>npm run cy:run:examples</code> (или выбрать в панели <code>npm run portal</code>).
</div>
<h2>1. Разбор учебного теста tutorial_basics.cy.js</h2>
<figure class="guide-figure">
  <img src="assets/fig_practice_roadmap.svg" alt="Маршрут практических заданий" class="guide-img">
  <figcaption>Пошаговый маршрут практики: от симулятора в браузере до реального E2E и TypeScript.</figcaption>
</figure>
<p>Файл <code>new_cypress/cypress/e2e/tutorial_basics.cy.js</code> написан специально для старта с нуля: все 4 теста в нём полностью проходят (без падающего кейса с регистром) и наглядно показывают ключевые приёмы JS и Cypress:</p>
<ul>
  <li><code>const</code> и объект <code>credentials</code> — хранение email, массива подходящих паролей <code>validPasswords</code> и неверного пароля;</li>
  <li>массив объектов <code>negativeCases</code> и цикл <code>.forEach((testCase) =&gt; { ... })</code>, создающий 2 отдельных теста <code>it(...)</code> из одного шаблона;</li>
  <li>шаблонные строки <code>\`...\${credentials.email}\`</code> в названиях тестов и <code>cy.log(...)</code>;</li>
  <li>стрелочные функции <code>() =&gt; { ... }</code> в <code>describe</code>, <code>beforeEach</code>, <code>it</code> и <code>.then()</code>;</li>
  <li><code>beforeEach</code> с <code>cy.visit('/')</code> и проверкой состояния <code>be.disabled</code> у кнопки «Войти» до ввода данных;</li>
  <li><code>cy.intercept("GET", "/").as("mainPage")</code> + <code>cy.wait("@mainPage")</code> с проверкой <code>statusCode</code> (<code>200</code> или <code>304</code>) и заголовка <code>content-type</code>.</li>
</ul>

<pre><code class="language-bash">cd .\\new_cypress
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
npm run cy:run:tutorial</code></pre>

<h2>2. Восемь практических заданий</h2>
<p>Задания 1–5 выполняются на базе <code>tutorial_basics.cy.js</code> (проверка: <code>npm run cy:run:tutorial</code>), а задания 6–8 — на реальных заготовках <code>it.skip(...)</code> в файле <code>practice_real_world.cy.js</code> (проверка: <code>npm run cy:run:practice</code>).</p>

<h3>Задание 1. Добавить проверку и новый кейс в tutorial_basics.cy.js</h3>
<p><strong>Файл:</strong> <code>new_cypress/cypress/e2e/tutorial_basics.cy.js</code></p>
<ol>
  <li>В тесте успешного входа (или в <code>beforeEach</code>) проверьте ссылку <code>a.link</code> внизу страницы: она должна быть видима (<code>be.visible</code>) и иметь атрибут <code>href</code> со значением <code>'https://qa.studio/'</code>.</li>
  <li>В массив <code>negativeCases</code> добавьте ещё один кейс — неверный логин <code>wrong@dolnikov.ru</code> с верным паролем <code>credentials.validPasswords[0]</code> и ожидаемым текстом <code>'Такого логина или пароля нет'</code>.</li>
  <li>Запустите <code>npm run cy:run:tutorial</code> и убедитесь, что прошли уже 5 тестов.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">// Проверка ссылки:
cy.get("a.link").should("be.visible").and("have.attr", "href", "https://qa.studio/");

// Новый объект в массиве negativeCases:
{
  name: "неверный логин",
  email: "wrong@dolnikov.ru",
  password: credentials.validPasswords[0],
  expectedText: "Такого логина или пароля нет",
}</code></pre>
</details>

<h3>Задание 2. Добавить новый локатор в JSON и использовать его в тесте</h3>
<p><strong>Файлы:</strong> <code>cypress/locators/recovery_password_page.json</code> и <code>tutorial_basics.cy.js</code></p>
<ol>
  <li>На форме восстановления пароля есть кнопка-крестик закрытия <code>#exitRestoreButton</code>. Добавьте в <code>recovery_password_page.json</code> ключ <code>"close_button": "#exitRestoreButton"</code> (не забудьте запятую после <code>send_button</code> и не ставьте её после последнего поля!).</li>
  <li>Импортируйте <code>recovery_password_page.json</code> в <code>tutorial_basics.cy.js</code>.</li>
  <li>Напишите тест: клик по <code>main_page.forgot_pass_btn</code> → проверка видимости <code>recovery_password_page.email</code> → клик по <code>recovery_password_page.close_button</code> → проверка, что <code>main_page.email</code> снова видим, а <code>recovery_password_page.email</code> скрыт (<code>not.be.visible</code>).</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-json">{
  "email": "#mailForgot",
  "send_button": "#restoreEmailButton",
  "close_button": "#exitRestoreButton"
}</code></pre>
  <pre><code class="language-js">import * as recovery_password_page from "../locators/recovery_password_page.json";

it("Открытие и закрытие формы восстановления пароля", () =&gt; {
  cy.get(main_page.forgot_pass_btn).click();
  cy.get(recovery_password_page.email).should("be.visible");
  cy.get(recovery_password_page.close_button).click();
  cy.get(main_page.email).should("be.visible");
  cy.get(recovery_password_page.email).should("not.be.visible");
});</code></pre>
</details>

<h3>Задание 3. Перехватить сетевой запрос через cy.intercept()</h3>
<p><strong>Файл:</strong> <code>new_cypress/cypress/e2e/tutorial_basics.cy.js</code></p>
<ol>
  <li>Зарегистрируйте перехват <code>cy.intercept("GET", "/src/styles.css").as("stylesCss")</code>.</li>
  <li>Чтобы браузер не отдал файл из кэша памяти, вызовите запрос в обход кэша: <code>cy.window().then((win) =&gt; win.fetch("/src/styles.css", { cache: "no-store" }))</code>.</li>
  <li>Дождитесь <code>cy.wait("@stylesCss")</code> и проверьте статус <code>200</code> и наличие <code>'text/css'</code> в заголовке <code>content-type</code>.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">it("Перехват загрузки CSS-стилей страницы", () =&gt; {
  cy.intercept("GET", "/src/styles.css").as("stylesCss");
  cy.window().then((win) =&gt; win.fetch("/src/styles.css", { cache: "no-store" }));
  cy.wait("@stylesCss").then((interception) =&gt; {
    expect(interception.response.statusCode).to.eq(200);
    expect(interception.response.headers["content-type"]).to.include("text/css");
  });
});</code></pre>
</details>

<h3>Задание 4. Написать пользовательскую команду в commands.js</h3>
<p><strong>Файлы:</strong> <code>cypress/support/commands.js</code> и <code>tutorial_basics.cy.js</code></p>
<ol>
  <li>Откройте <code>commands.js</code> (оставьте существующую команду <code>logout</code> нетронутой).</li>
  <li>Импортируйте <code>main_page.json</code> и добавьте команду <code>login(email, password)</code>, которая вводит email, вводит пароль с <code>{ log: false }</code> и нажимает кнопку входа.</li>
  <li>Вызовите <code>cy.login(credentials.email, credentials.validPasswords[0])</code> в новом тесте внутри <code>tutorial_basics.cy.js</code> и проверьте сообщение об успешной авторизации.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">// В начале cypress/support/commands.js:
import * as main_page from "../locators/main_page.json";

Cypress.Commands.add("login", (email, password) =&gt; {
  cy.get(main_page.email).type(email);
  cy.get(main_page.password).type(password, { log: false });
  cy.get(main_page.login_button).click();
});</code></pre>
</details>

<h3>Задание 5. Собрать собственный файл теста из шаблона skelet.cy.js</h3>
<p><strong>Файлы:</strong> шаблон <code>cypress/e2e/skelet.cy.js</code> → новый файл <code>cypress/e2e/my_recovery.cy.js</code></p>
<ol>
  <li>Скопируйте <code>skelet.cy.js</code> в новый файл <code>my_recovery.cy.js</code> (сам <code>skelet.cy.js</code> не изменяйте).</li>
  <li>Подключите локаторы <code>main_page.json</code>, <code>recovery_password_page.json</code>, <code>result_page.json</code> и данные <code>default_data.json</code>.</li>
  <li>Реализуйте <code>beforeEach</code> с <code>cy.visit('/')</code>, позитивный тест восстановления пароля (<code>'Успешно отправили пароль на e-mail'</code>), негативный тест с <code>data.invalid_email</code> (<code>'Нужно исправить проблему валидации'</code>) и <code>afterEach</code> с закрытием модального окна.</li>
  <li>Запустите только новый файл: <code>npx cypress run --spec cypress/e2e/my_recovery.cy.js</code> (ожидается <code>2 passing</code>).</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">import * as main_page from "../locators/main_page.json";
import * as recovery_password_page from "../locators/recovery_password_page.json";
import * as result_page from "../locators/result_page.json";
import * as data from "../helpers/default_data.json";

describe("Проверка восстановления пароля", () =&gt; {
  beforeEach(() =&gt; {
    cy.visit("/");
    cy.get("h2.header").should("contain.text", "Форма логина");
  });

  afterEach(() =&gt; {
    cy.get(result_page.close).should("be.visible").click();
    cy.get(result_page.title).should("not.be.visible");
  });

  it("Успешная отправка письма на валидный e-mail", () =&gt; {
    cy.get(main_page.forgot_pass_btn).click();
    cy.get(recovery_password_page.email).type(data.login);
    cy.get(recovery_password_page.send_button).click();
    cy.get(result_page.title).should("be.visible").and("contain.text", "Успешно отправили пароль на e-mail");
  });

  it("Ошибка валидации при восстановлении без символа @", () =&gt; {
    cy.get(main_page.forgot_pass_btn).click();
    cy.get(recovery_password_page.email).type(data.invalid_email);
    cy.get(recovery_password_page.send_button).click();
    cy.get(result_page.title).should("be.visible").and("contain.text", "Нужно исправить проблему валидации");
  });
});</code></pre>
</details>

<h3>Задание 6. Мобильный viewport и закрытие формы восстановления (practice_real_world.cy.js)</h3>
<p><strong>Файл:</strong> <code>new_cypress/cypress/e2e/practice_real_world.cy.js</code> (команда проверки: <code>npm run cy:run:practice</code>)</p>
<ol>
  <li>Замените <code>it.skip</code> на <code>it</code> в <code>Задании 6</code>.</li>
  <li>Установите размер экрана <code>cy.viewport(375, 812)</code>, откройте форму восстановления по <code>main_page.forgot_pass_btn</code> и проверьте <code>#forgotForm &gt; .header</code>.</li>
  <li>Закройте форму кликом по <code>#exitRestoreButton</code> и проверьте видимость <code>main_page.email</code>.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">it("Задание 6: Проверка мобильного viewport (375x812) и закрытия формы восстановления", () =&gt; {
  cy.viewport(375, 812);
  cy.get(main_page.forgot_pass_btn).click();
  cy.get("#forgotForm &gt; .header").should("be.visible");
  cy.get("#exitRestoreButton").click();
  cy.get(main_page.email).should("be.visible");
});</code></pre>
</details>

<h3>Задание 7. Массовая проверка невалидных email-адресов через цикл</h3>
<p><strong>Файл:</strong> <code>new_cypress/cypress/e2e/practice_real_world.cy.js</code></p>
<ol>
  <li>Снимите <code>.skip</code> с <code>Задания 7</code>.</li>
  <li>Переберите массив <code>["plainaddress", "user@", "@domain.ru"]</code> через <code>forEach</code>: введите адрес и пароль, нажмите <code>main_page.login_button</code>, проверьте текст <code>'Нужно исправить проблему валидации'</code> и закройте модальное окно через <code>result_page.close</code>.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">it("Задание 7: Массовая проверка невалидных email-адресов через цикл", () =&gt; {
  const badEmails = ["plainaddress", "user@", "@domain.ru"];
  badEmails.forEach((badEmail) =&gt; {
    cy.get(main_page.email).type(badEmail);
    cy.get(main_page.password).type("iLoveqastudio1");
    cy.get(main_page.login_button).click();
    cy.get(result_page.title).should("be.visible").and("contain.text", "Нужно исправить проблему валидации");
    cy.get(result_page.close).click();
  });
});</code></pre>
</details>

<h3>Задание 8. Стаб ответа API с фикстурой example.json</h3>
<p><strong>Файл:</strong> <code>new_cypress/cypress/e2e/practice_real_world.cy.js</code></p>
<ol>
  <li>Снимите <code>.skip</code> с <code>Задания 8</code>.</li>
  <li>Зарегистрируйте <code>cy.intercept("GET", "/api/profile", { fixture: "example.json" }).as("profileStub")</code>.</li>
  <li>Инициируйте <code>win.fetch("/api/profile")</code>, дождитесь <code>cy.wait("@profileStub")</code> и проверьте <code>statusCode === 200</code> и <code>body.email === "hello@cypress.io"</code>.</li>
</ol>
<details>
  <summary>Подсказка и решение</summary>
  <pre><code class="language-js">it("Задание 8: Стаб API-ответа с фикстурой example.json", () =&gt; {
  cy.intercept("GET", "/api/profile", { fixture: "example.json" }).as("profileStub");
  cy.window().then((win) =&gt; win.fetch("/api/profile"));
  cy.wait("@profileStub").then((interception) =&gt; {
    expect(interception.response.statusCode).to.eq(200);
    expect(interception.response.body.email).to.eq("hello@cypress.io");
  });
});</code></pre>
</details>

<h2>3. Дополнительные проверки в репозитории (TypeScript, Docs Smoke и Lint)</h2>
<p>Помимо учебных спецификаций, в проекте настроены автотест на TypeScript (<code>new_cypress/cypress/e2e/ts_example.cy.ts</code> с конфигурацией <code>new_cypress/tsconfig.json</code> и типами команд в <code>new_cypress/cypress/support/commands.d.ts</code>), smoke-тест самого учебника (<code>new_cypress/cypress/e2e/docs_smoke.cy.js</code>) и статические проверки перед запуском CI:</p>
<pre><code class="language-bash">cd .\\new_cypress
npm run lint:static      # проверка синтаксиса cypress.config.js и docs/*.js
npm run typecheck        # tsc --noEmit по tsconfig.json и commands.d.ts
npm run cy:run:docs      # smoke-проверка docs/index.html (docs_smoke.cy.js)
npm run cy:run:ts        # запуск примера на TypeScript (ts_example.cy.ts)</code></pre>
`
    }
);

window.COURSE_QUIZZES["03-setup-ui"] = [
    {
        question: "Зачем в проекте нужен файл new_cypress/.gitignore со строкой cypress.env.json?",
        options: [
            "Чтобы ускорить запуск Electron",
            "Чтобы реальные пароли и токены из cypress.env.json не попали в Git-репозиторий",
            "Чтобы Cypress не запускал skelet.cy.js",
            "Чтобы отключить запись скриншотов"
        ],
        correctIndex: 1,
        explanation: "Локальный файл cypress.env.json предназначен для секретов (USER_LOGIN, USER_PASSWORD), поэтому он добавлен в .gitignore и не отслеживается Git."
    },
    {
        question: "Как правильно прочитать переменные окружения в Cypress 16.5.0?",
        options: [
            "Синхронно через Cypress.env('USER_LOGIN')",
            "Асинхронно через cy.env(['USER_LOGIN']).then(({ USER_LOGIN }) => ...)",
            "Через process.env прямо внутри it()",
            "Через window.env()"
        ],
        correctIndex: 1,
        explanation: "В Cypress 16.5.0 синхронный метод Cypress.env() удалён; вместо него используется асинхронная команда cy.env([...]).then(...)."
    },
    {
        question: "Зачем в PowerShell на Windows перед запуском Cypress выполняют Remove-Item Env:ELECTRON_RUN_AS_NODE?",
        options: [
            "Чтобы обновить Node.js до версии 24.23.0",
            "Чтобы очистить кэш скриншотов",
            "Чтобы встроенный терминал IDE не запускал Electron в режиме обычного Node.js",
            "Чтобы автоматически открыть браузер Chrome"
        ],
        correctIndex: 2,
        explanation: "Терминалы IDE на базе Electron часто выставляют ELECTRON_RUN_AS_NODE=1, из-за чего бинарник Cypress не может стартовать как браузер."
    },
    {
        question: "Что позволяет делать функция Time Travel в Cypress UI?",
        options: [
            "Переносить дату на сервере тестирования",
            "Просматривать DOM-снимок страницы на момент каждого выполненного шага",
            "Ускорять выполнение тестов в 10 раз",
            "Запускать тесты параллельно на разных ОС"
        ],
        correctIndex: 1,
        explanation: "Клик по строке в Command Log показывает точный снимок DOM в момент выполнения команды (включая состояния Before и After для кликов)."
    }
];

window.COURSE_QUIZZES["04-commands"] = [
    {
        question: "Для чего в poke.cy.js при вводе пароля передают опцию { log: false }?",
        options: [
            "Чтобы ускорить ввод символов",
            "Чтобы скрыть значение пароля в Command Log и на скриншотах",
            "Чтобы отключить проверку клавиатуры",
            "Чтобы очистить поле перед вводом"
        ],
        correctIndex: 1,
        explanation: "Опция { log: false } маскирует чувствительные данные в журнале команд Cypress и на скриншотах ошибок."
    },
    {
        question: "Зачем в poke.cy.js при вводе номера карты используют { delay: 60 } и условный алиас luhnCheckValid?",
        options: [
            "Чтобы обойти CAPTCHA на странице оплаты",
            "Чтобы избежать гонки запросов /luhn_check на каждое нажатие клавиши и дождаться ответа 200 для полного номера",
            "Чтобы автоматически заполнить 3DS-код",
            "Чтобы Cypress сохранил номер карты в cookies"
        ],
        correctIndex: 1,
        explanation: "Ранние ответы 400 от неполного номера карты могут прийти позже ответа 200 от полного номера и заблокировать кнопку оплаты; delay и проверка полного номера устраняют эту гонку."
    },
    {
        question: "Почему 6-й кейс («Приведение логина к строчным буквам») в lesson_locators.cy.js падает?",
        options: [
            "В тесте перепутан селектор поля пароля",
            "Cypress не поддерживает заглавные буквы в .type()",
            "На учебном сайте login.qa.studio есть баг: email не приводится к нижнему регистру, и тест честно его ловит",
            "Не настроен baseUrl в cypress.config.js"
        ],
        correctIndex: 2,
        explanation: "Тест ожидает успешный вход для GerMan@Dolnikov.ru, но сайт возвращает ошибку «Такого логина или пароля нет», что фиксирует реальный баг."
    },
    {
        question: "Что делает команда cy.wait('@payments') после cy.intercept(...).as('payments')?",
        options: [
            "Всегда ждёт ровно 5 секунд",
            "Останавливает тест для ручного ввода",
            "Ждёт завершения конкретного перехваченного HTTP-запроса по алиасу @payments",
            "Повторяет запрос на сервер 3 раза"
        ],
        correctIndex: 2,
        explanation: "cy.wait('@alias') синхронизирует тест с реальным сетевым ответом вместо слепой паузы в миллисекундах."
    }
];

window.COURSE_QUIZZES["05-limitations"] = [
    {
        question: "Как в Cypress перейти по ссылке с target=\"_blank\", если новая вкладка не поддерживается?",
        options: [
            "Вызвать cy.switchTab(1)",
            "Удалить атрибут через .invoke('removeAttr', 'target') перед .click()",
            "Использовать cy.viewport('tab-2')",
            "Включить chromeWebSecurity: true"
        ],
        correctIndex: 1,
        explanation: "Удаление атрибута target заставляет ссылку открыться в той же вкладке браузера, где работает Cypress."
    },
    {
        question: "Почему нельзя написать const text = cy.get('#messageHeader').text()?",
        options: [
            "В JavaScript запрещено слово const для строк",
            "Команды cy.* не возвращают DOM-текст синхронно — они ставят команды в очередь Command Queue",
            "Селектор #messageHeader работает только с let",
            "Метод .text() работает только в Chrome"
        ],
        correctIndex: 1,
        explanation: "Команды Cypress возвращают объект-цепочку (Chainer) и выполняются асинхронно по очереди; значение элемента нужно читать через .should() или .then()."
    },
    {
        question: "Что вызвало ошибку rgb(0, 0, 0) при запуске --browser chrome в этом проекте на Windows?",
        options: [
            "Опечатка в main_page.json",
            "Перехват HTTPS-трафика антивирусом Kaspersky через прокси Cypress (HTTP 499 на CSS/JS)",
            "Отсутствие baseUrl в cypress.config.js",
            "Слишком маленькое разрешение viewport"
        ],
        correctIndex: 1,
        explanation: "Антивирус блокировал загрузку styles.css и script.js через прокси Cypress со статусом 499, поэтому стили не применялись и кнопка оставалась чёрной."
    },
    {
        question: "Какой способ передачи файла в <input type=\"file\"> правильный в Cypress?",
        options: [
            "Кликнуть по кнопке и выбрать файл в окне Windows",
            "Вызвать .selectFile('путь/к/файлу') на элементе input",
            "Записать путь к файлу через .type()",
            "Передать файл через cy.origin()"
        ],
        correctIndex: 1,
        explanation: "Cypress не управляет нативным диалогом выбора файла ОС, поэтому файл прикрепляется напрямую командой .selectFile()."
    }
];

window.COURSE_QUIZZES["06-practice"] = [
    {
        question: "Почему в tutorial_basics.cy.js все 4 теста проходят без падений?",
        options: [
            "Там отключены все проверки .should()",
            "В учебном файле намеренно не включён падающий баг-кейс с верхним регистром email",
            "Тест не открывает реальный сайт",
            "Cypress автоматически игнорирует ошибки в учебном файле"
        ],
        correctIndex: 1,
        explanation: "tutorial_basics.cy.js создан как полностью зелёный стартовый пример (4 passing); кейс с багом регистра разбирается отдельно в lesson_locators.cy.js и lesson_data.cy.js."
    },
    {
        question: "Зачем в Задании 3 при проверке /src/styles.css в fetch передают { cache: 'no-store' }?",
        options: [
            "Чтобы удалить файл стилей со страницы",
            "Чтобы браузер отправил свежий HTTP-запрос вместо чтения CSS из кэша памяти",
            "Чтобы превратить GET-запрос в POST",
            "Чтобы отключить CORS на сервере"
        ],
        correctIndex: 1,
        explanation: "При повторном запросе к статическому ресурсу браузер может взять его из кэша без выхода в сеть, и cy.wait() не дождётся перехвата."
    },
    {
        question: "Где нужно регистрировать новую команду cy.login(...), чтобы она стала доступна во всех тестах?",
        options: [
            "В файле cypress.config.js",
            "В файле cypress/support/commands.js через Cypress.Commands.add",
            "В файле package.json в разделе scripts",
            "В файле default_data.json"
        ],
        correctIndex: 1,
        explanation: "cypress/support/e2e.js автоматически подключает commands.js перед каждым тестовым файлом, делая команды доступными глобально через cy."
    }
];

window.COURSE_MODULES.push(
    {
        id: "07-pro-qa",
        number: "07",
        title: "От новичка к Pro QA: сессии, моки, анти-флаки и CI/CD",
        subtitle: "Практики уровня Middle/Senior QA для быстрых и стабильных автотестов",
        readingTime: "15 мин",
        html: `
<h2>1. Быстрая авторизация: cy.session() и программный логин через cy.request()</h2>
<figure class="guide-figure">
  <img src="assets/fig_cicd_pipeline.svg" alt="CI/CD пайплайн GitHub Actions" class="guide-img">
  <figcaption>Как устроен реальный пайплайн проверок в <code>.github/workflows/cypress.yml</code>.</figcaption>
</figure>
<p>В реальных проектах десятки тестов начинаются с одного и того же входа через UI. Если каждый <code>it(...)</code> открывает форму, печатает логин/пароль и ждёт редиректа, прогон раздувается на минуты.</p>
<p>Вместо этого используют <strong><code>cy.session()</code></strong> (кэширует cookies, <code>localStorage</code> и <code>sessionStorage</code> между тестами) в паре с программным запросом <code>cy.request()</code> в <code>cypress/support/commands.js</code> (по аналогии с командой <code>logout</code> в этом проекте):</p>

<pre><code class="language-js">// cypress/support/commands.js
Cypress.Commands.add("loginBySession", (email, password) =&gt; {
  cy.session([email], () =&gt; {
    // 1. Авторизуемся напрямую через HTTP-запрос (в разы быстрее UI)
    cy.request({
      method: "POST",
      url: "https://api.example.qa/auth/login",
      body: { email, password },
      log: false,
    }).then((response) =&gt; {
      expect(response.status).to.eq(200);
      window.localStorage.setItem("auth_token", response.body.token);
    });
  }, {
    // Проверяем, что кэшированная сессия всё ещё валидна
    validate() {
      expect(window.localStorage.getItem("auth_token")).to.be.a("string");
    },
  });
});</code></pre>

<div class="callout tip">
  <strong>Как сочетать UI- и API-логин:</strong> один отдельный тест проверяет саму форму входа через UI (как в <code>lesson_locators.cy.js</code>), а остальные 30 тестов профиля, корзины и оплаты используют <code>cy.loginBySession(...)</code> в <code>beforeEach</code>.
</div>

<h2>2. Моки и стабы сети (Stubbing) через cy.intercept()</h2>
<p>Команду <code>cy.intercept()</code> можно использовать не только для прослушивания реального бэкенда (как в <code>poke.cy.js</code>), но и для <strong>подмены (stubbing)</strong> ответа сервера. Это незаменимо, когда нужно проверить редкую ошибку <code>500</code>, таймаут или готовый JSON из <code>cypress/fixtures/example.json</code> без падения реального сервера.</p>

<pre><code class="language-js">// 1. Имитация ошибки сервера 500 при оплате
cy.intercept("POST", "https://lavka.pokemonbattle.ru/payments", {
  statusCode: 500,
  body: { status: "error", message: "Платёжный шлюз временно недоступен" },
}).as("paymentsError");

cy.get("#payButton").click();
cy.wait("@paymentsError").its("response.statusCode").should("eq", 500);
cy.contains("Платёжный шлюз временно недоступен").should("be.visible");

// 2. Подмена ответа готовым файлом из cypress/fixtures/example.json
cy.intercept("GET", "**/api/v2/profile", {
  fixture: "example.json",
}).as("profileStub");</code></pre>

<div class="callout warn">
  <strong>Граница применения моков:</strong> моки отлично тестируют реакцию фронтенда (спиннеры, алерты, ошибки <code>400/500</code>), но не заменяют сквозные E2E-тесты против реального API, которые проверяют контракт между фронтом и бэкендом.
</div>

<h2>3. Идемпотентность тестовых данных (почему важен чистый стейт)</h2>
<p><strong>Идемпотентный тест</strong> можно запускать 100 раз подряд — и каждый раз он даст одинаковый результат, не ломая окружение для следующего запуска.</p>
<p>Посмотрите на <code>new_cypress/cypress/e2e/poke.cy.js</code>: локатор <code>available_avatar_buy</code> выбирает доступный для покупки аватар (<code>.shop__item.available &gt; .shop__button</code>). Как только тест успешно покупает аватар, этот аватар перестаёт быть <code>.available</code> — состояние аккаунта мутировало! Если на тестовом аккаунте закончатся доступные аватары или баланс, следующий запуск упадёт не из-за бага, а из-за истощённых данных.</p>
<ul>
  <li><strong>Создавайте и очищайте данные через API</strong> в <code>beforeEach</code> / <code>afterEach</code> (или через <code>cy.request</code>), чтобы каждый прогон начинался с предсказуемого состояния.</li>
  <li><strong>Выделяйте отдельных тестовых пользователей</strong> для параллельных или ночных CI-прогонов, чтобы тесты не конфликтовали за один аккаунт.</li>
  <li><strong>Не привязывайтесь к конкретному «первому элементу»</strong>, если его статус меняется навсегда — либо сбрасывайте состояние стенда перед прогоном.</li>
</ul>

<h2>4. Борьба с нестабильными тестами (Flaky tests) и таймауты</h2>
<p>Flaky-тест — это тест, который на одном и том же коде то проходит, то падает. Главная причина флаков у новичков — жёсткие задержки <code>cy.wait(5000)</code> вместо синхронизации с DOM и сетью.</p>
<ul>
  <li><strong>Почему <code>cy.wait(5000)</code> — антипаттерн:</strong> на быстром локальном компьютере тест зря ждёт 5 секунд на каждом шаге, а на нагруженном CI-сервере ответ приходит за 5.2 секунды — и тест случайно падает.</li>
  <li><strong>Используйте Retry-ability и точечные таймауты:</strong> глобально <code>defaultCommandTimeout</code> по умолчанию равен <code>4000</code> мс в <code>cypress.config.js</code>, а для одного медленного элемента можно передать локальный таймаут <code>cy.get('#report', { timeout: 10000 }).should('be.visible')</code> — Cypress пойдёт дальше сразу, как только элемент появится.</li>
  <li><strong>Используйте <code>retries</code> для CI:</strong> в <code>cypress.config.js</code> настройка <code>retries: { runMode: 2, openMode: 0 }</code> спасает ночной прогон от разового сетевого сбоя, но помечает тест как <em>flaky</em>, чтобы команда разобрала причину.</li>
  <li><strong>Разбирайте артефакты падений:</strong> в <code>cypress run</code> Cypress автоматически сохраняет скриншоты в <code>cypress/screenshots/</code> (и видео в <code>cypress/videos/</code> при <code>video: true</code>). Смотрите точный шаг, где разошлись ожидание и реальный DOM.</li>
</ul>

<h2>5. Запуск в CI/CD (пример для GitHub Actions)</h2>
<p>На сервере непрерывной интеграции (CI/CD) тесты запускаются в headless-режиме при каждом Pull Request. Секреты передаются через переменные окружения с префиксом <code>CYPRESS_</code> — Cypress автоматически подхватывает их в <code>cy.env(['USER_LOGIN', 'USER_PASSWORD'])</code> без файла <code>cypress.env.json</code>:</p>

<pre><code class="language-yaml"># .github/workflows/cypress.yml (реальный фрагмент CI-пайплайна репозитория)
jobs:
  cypress-run:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      - name: Setup Node.js (from new_cypress/.node-version)
        uses: actions/setup-node@v4
        with:
          node-version-file: new_cypress/.node-version
      - name: Install dependencies
        working-directory: new_cypress
        run: npm ci
      - name: Static syntax &amp; TypeScript check
        working-directory: new_cypress
        run: |
          npm run lint:static
          npm run typecheck
      - name: Run docs smoke, tutorial, practice, and TypeScript specs in Chrome
        working-directory: new_cypress
        run: |
          npm run cy:run:docs -- --browser chrome
          npm run cy:run:tutorial -- --browser chrome
          npm run cy:run:practice -- --browser chrome
          npm run cy:run:ts -- --browser chrome
      - name: Run Pokemon Battle E2E in Chrome (when secrets are configured)
        working-directory: new_cypress
        env:
          CYPRESS_USER_LOGIN: \${{ secrets.POKE_USER_LOGIN }}
          CYPRESS_USER_PASSWORD: \${{ secrets.POKE_USER_PASSWORD }}
        run: |
          if [ -n "$CYPRESS_USER_LOGIN" ] &amp;&amp; [ -n "$CYPRESS_USER_PASSWORD" ]; then
            npm run cy:run:poke -- --browser chrome
          else
            echo "Skipping poke.cy.js: POKE_USER_LOGIN / POKE_USER_PASSWORD secrets are not set."
          fi
      - name: Upload screenshots and videos on failure
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: cypress-artifacts
          path: |
            new_cypress/cypress/screenshots
            new_cypress/cypress/videos
          if-no-files-found: ignore</code></pre>

<ul>
  <li><strong>Коды возврата (Exit codes):</strong> если все тесты прошли, Cypress завершается с кодом <code>0</code> (пайплайн зелёный); при любом падении возвращает ненулевой код (например, <code>1</code>), блокируя мерж сломанного кода.</li>
  <li><strong>Артефакты при падении (<code>if: failure()</code>):</strong> скриншоты и видео прикрепляются к сборке CI, чтобы баг можно было расследовать без воспроизведения вручную.</li>
  <li><strong>Готовый рабочий пример в репозитории:</strong> смотрите реальный workflow в <code>.github/workflows/cypress.yml</code> (проверяет <code>tsconfig.json</code>, <code>commands.d.ts</code>, <code>docs_smoke.cy.js</code> и <code>ts_example.cy.ts</code>), а также живой пример Page Object + <code>cy.session()</code> + стабов в <code>new_cypress/cypress/support/pages/LoginPage.js</code> и <code>new_cypress/cypress/e2e/practice_real_world.cy.js</code>.</li>
</ul>

<h3>6. Токен-авторизация (JWT/OAuth) и работа с файлами (<code>.selectFile</code>, <code>cy.readFile</code>)</h3>
<p>В современных SPA-приложениях вход часто завязан на JWT-токен в <code>localStorage</code> или <code>cookie</code>, а в формах есть загрузка/скачивание файлов:</p>
<pre><code class="language-js">// 1. Программный вход через API + запись JWT-токена в localStorage до cy.visit()
cy.session("jwt-user", () =&gt; {
  cy.request("POST", "/api/auth/login", { email, password }).then((res) =&gt; {
    window.localStorage.setItem("access_token", res.body.token);
  });
});

// 2. Загрузка файла в input[type="file"]
cy.get('input[type="file"]').selectFile("cypress/fixtures/example.json", { force: true });

// 3. Проверка локального файла или скачанного отчёта
cy.readFile("cypress/fixtures/example.json").then((data) =&gt; {
  expect(data.email).to.eq("hello@cypress.io");
});</code></pre>
`
    }
);

window.COURSE_QUIZZES["07-pro-qa"] = [
    {
        question: "Зачем в тестах используют cy.session() вместе с программным входом через cy.request()?",
        options: [
            "Чтобы отключить все проверки .should() на странице",
            "Чтобы не тратить время на вход через UI перед каждым it() и безопасно переиспользовать сохранённую сессию",
            "Чтобы обходить CORS без cy.origin()",
            "Чтобы автоматически записывать видео прогона"
        ],
        correctIndex: 1,
        explanation: "cy.request() авторизуется напрямую через HTTP, а cy.session() кэширует cookies и storage между тестами, резко ускоряя прогон."
    },
    {
        question: "Как с помощью cy.intercept() проверить поведение фронтенда при ошибке сервера 500?",
        options: [
            "Передать { statusCode: 500, body: { ... } } третьим аргументом в cy.intercept()",
            "Вызвать cy.wait(5000) перед кликом",
            "Указать statusCode: 500 в cypress.config.js",
            "Удалить атрибут target через .invoke()"
        ],
        correctIndex: 0,
        explanation: "Передача объекта ответа { statusCode: 500, body: ... } превращает cy.intercept() в стаб и возвращает браузеру нужную ошибку без реального падения бэкенда."
    },
    {
        question: "Почему тест poke.cy.js не является полностью идемпотентным при многократных запусках на одном аккаунте?",
        options: [
            "Потому что в нём используется cy.env()",
            "Потому что покупка аватара меняет состояние аккаунта — купленный аватар перестаёт быть .available",
            "Потому что в нём используется стрелочная функция",
            "Потому что baseUrl не задан для pokemonbattle.ru"
        ],
        correctIndex: 1,
        explanation: "Каждая успешная покупка мутирует стейт аккаунта; без очистки или пополнения данных доступные аватары рано или поздно закончатся."
    },
    {
        question: "Как безопасно передать USER_LOGIN в GitHub Actions, чтобы cy.env(['USER_LOGIN']) увидел переменную?",
        options: [
            "Записать пароль прямо в pokemon_data.json и закоммитить",
            "Задать переменную окружения CYPRESS_USER_LOGIN из secrets репозитория",
            "Передать её в .gitignore",
            "Записать в package.json в блок allowScripts"
        ],
        correctIndex: 1,
        explanation: "Cypress автоматически считывает переменные окружения ОС с префиксом CYPRESS_ и делает их доступными через cy.env(['USER_LOGIN'])."
    }
];

window.COURSE_GLOSSARY = [
    {
        term: "DOM",
        category: "Веб-платформа",
        definition: "Document Object Model — объектное дерево HTML-элементов в памяти браузера, с которым взаимодействует JavaScript и команды Cypress.",
        example: "cy.get('#mail') ищет узел с id='mail' именно в текущем DOM."
    },
    {
        term: "CSS-селектор",
        category: "Локаторы",
        definition: "Шаблон для поиска элементов в DOM по ID (#mail), классу (.exitIcon), атрибуту ([data-qa='shop']) или вложенности (#exitMessageButton > .exitIcon).",
        example: "\"email\": \"#mail\" в main_page.json"
    },
    {
        term: "Command Queue",
        category: "Архитектура Cypress",
        definition: "Очередь асинхронных команд Cypress. Вызовы cy.* не выполняются мгновенно в момент чтения JS-строки, а ставятся в очередь и исполняются последовательно.",
        example: "cy.visit('/'); cy.get('#mail').type('a@b.ru');"
    },
    {
        term: "Retry-ability",
        category: "Архитектура Cypress",
        definition: "Встроенная способность запросов (cy.get, cy.contains) и проверок (.should) автоматически повторяться до defaultCommandTimeout, пока условие не станет истинным.",
        example: "cy.get('#messageHeader').should('be.visible')"
    },
    {
        term: "Chainer",
        category: "Архитектура Cypress",
        definition: "Объект цепочки, который возвращают команды Cypress. Именно из-за него нельзя присвоить const x = cy.get('#id').text(), а нужно использовать .then().",
        example: "cy.get('#mail').should('be.visible').type('german@dolnikov.ru')"
    },
    {
        term: "Assertion",
        category: "Тестирование",
        definition: "Утверждение (проверка), сравнивающее фактическое состояние элемента, URL или ответа API с ожидаемым результатом.",
        example: "cy.get(result_page.title).should('contain', 'Авторизация прошла успешно')"
    },
    {
        term: "Hook",
        category: "Структура теста",
        definition: "Служебная функция жизненного цикла теста: before, beforeEach, afterEach, after. Помогает вынести общую подготовку и очистку за пределы it().",
        example: "beforeEach(() => { cy.visit('/'); })"
    },
    {
        term: "Fixture",
        category: "Тестовые данные",
        definition: "Статический файл (обычно JSON в cypress/fixtures/), хранящий эталонные данные или заготовленные ответы сервера для подмены в тестах.",
        example: "cy.intercept('GET', '/api/user', { fixture: 'example.json' })"
    },
    {
        term: "Stub / Intercept",
        category: "Сеть",
        definition: "Перехват HTTP-запроса браузера через cy.intercept() для прослушивания (шпионажа) или подмены ответа сервера заранее заданным стабом.",
        example: "cy.intercept('POST', '**/payments').as('payments')"
    },
    {
        term: "Headless",
        category: "Запуск тестов",
        definition: "Режим запуска браузера без видимого графического окна (используется в cypress run и на серверах CI/CD для скорости).",
        example: "npm run cy:run:tutorial"
    },
    {
        term: "Time Travel",
        category: "Cypress UI",
        definition: "Функция Test Runner, позволяющая кликнуть на любой шаг в Command Log и увидеть точный DOM-снимок страницы в момент выполнения команды (Before/After).",
        example: "Открывается при запуске npm run cy:open"
    },
    {
        term: "Flaky-тест",
        category: "Качество тестов",
        definition: "Нестабильный тест, который периодически падает и проходит на неизменном коде из-за гонок запросов, анимаций или жёстких пауз cy.wait(5000).",
        example: "В poke.cy.js гонка /luhn_check решена через { delay: 60 } и условный алиас."
    },
    {
        term: "cy.session()",
        category: "Pro QA",
        definition: "Команда Cypress для кэширования и повторного восстановления cookies, localStorage и sessionStorage между тестами без повторного логина через UI.",
        example: "cy.session([email], () => { cy.request('POST', '/login', ...); })"
    },
    {
        term: "CI/CD",
        category: "DevOps / QA",
        definition: "Непрерывная интеграция и доставка: автоматический прогон автотестов в облаке (GitHub Actions, GitLab CI) на каждый коммит или Pull Request.",
        example: "Запуск npm run cy:run:tutorial в .github/workflows/e2e.yml"
    }
];

window.JS_PRESETS.push({
    id: "try-catch-api",
    title: "5. try/catch, JSON.parse и проверка API",
    description: "Безопасный разбор JSON-строки ответа сервера и обработка ошибок через try / catch",
    code: `// Имитируем сырую JSON-строку, которая могла прийти в теле HTTP-ответа
const rawResponse = '{"status":"ok","user":{"email":"german@dolnikov.ru","role":"student"}}';
const brokenResponse = "{status: broken json";

function parseApiResponse(rawText) {
  try {
    const data = JSON.parse(rawText);
    console.log("Успешно разобрали JSON:", data);
    console.log("Email пользователя:", data.user?.email);
    return data;
  } catch (error) {
    console.error("Ошибка разбора ответа API:", error.message);
    return null;
  }
}

parseApiResponse(rawResponse);
parseApiResponse(brokenResponse);`
});

window.COURSE_EXAM = [
    {
        moduleId: "00-overview",
        moduleLabel: "00. Старт курса",
        question: "Зачем в этом проекте настраивают excludeSpecPattern: ['**/skelet.cy.js'] в cypress.config.js?",
        options: [
            "Чтобы Cypress отказался запускаться без ключа --browser",
            "Чтобы пустой шаблон skelet.cy.js с адресом 'ДОМЕН' не запускался при общем прогоне без --spec",
            "Чтобы автоматически удалять файлы в cypress/helpers/",
            "Эта настройка нужна только для работы poke.cy.js"
        ],
        correctIndex: 1,
        explanation: "excludeSpecPattern оставляет шаблон skelet.cy.js в папке для самостоятельных заданий, но исключает его из случайного запуска при общем прогоне."
    },
    {
        moduleId: "01-js",
        moduleLabel: "01. Основы JS",
        question: "Что вернёт выражение USER_LOGIN || poke_data.login, если USER_LOGIN равен пустой строке ''?",
        options: [
            "Пустую строку ''",
            "Значение undefined",
            "Запасное значение poke_data.login",
            "Ошибку TypeError"
        ],
        correctIndex: 2,
        explanation: "Логический оператор ИЛИ (||) возвращает первый истинный (truthy) операнд, поэтому при пустом USER_LOGIN подставляется poke_data.login."
    },
    {
        moduleId: "01-js",
        moduleLabel: "01. Основы JS",
        question: "Как безопасно прочитать свойство card_number у объекта req.body, если body может оказаться undefined?",
        options: [
            "req.body.card_number!",
            "req.body?.card_number",
            "req.body->card_number",
            "req.body::card_number"
        ],
        correctIndex: 1,
        explanation: "Опциональная цепочка (?.) возвращает undefined вместо выброса TypeError, если слева находится null или undefined."
    },
    {
        moduleId: "02-theory",
        moduleLabel: "02. Теория и архитектура",
        question: "Какой селектор считается самым надёжным и устойчивым к изменениям вёрстки?",
        options: [
            "Длинный путь от body через :nth-child(2)",
            "Автогенерируемый CSS-класс вроде .sc-dkzDqf",
            "Специальный тестовый атрибут вроде [data-qa=\"shop\"]",
            "Стилизованный тег div > span > button"
        ],
        correctIndex: 2,
        explanation: "Атрибуты data-qa / data-testid создаются специально для автотестов и не зависят от редизайна и пересборки CSS-классов."
    },
    {
        moduleId: "02-theory",
        moduleLabel: "02. Теория и архитектура",
        question: "Какие команды в Cypress обладают встроенной Retry-ability (автоповтором до таймаута)?",
        options: [
            "Только команды действий: .click() и .type()",
            "Запросы поиска и проверки: cy.get(), cy.contains(), .should()",
            "Только cy.visit() и cy.reload()",
            "Только команды внутри afterEach()"
        ],
        correctIndex: 1,
        explanation: "Cypress повторяет команды поиска и утверждения .should() до появления ожидаемого состояния, а действия вроде .click() выполняются один раз после проверок готовности."
    },
    {
        moduleId: "03-setup-ui",
        moduleLabel: "03. Настройка и UI",
        question: "Какой способ чтения переменных окружения работает в Cypress 16.5.0?",
        options: [
            "Синхронный вызов Cypress.env('USER_LOGIN')",
            "Асинхронная команда cy.env(['USER_LOGIN']).then(({ USER_LOGIN }) => ...)",
            "Глобальный объект window.CypressEnv",
            "Чтение через cy.fixture('cypress.env.json')"
        ],
        correctIndex: 1,
        explanation: "В Cypress 16.5.0 синхронный Cypress.env() удалён — переменные читаются через асинхронную команду cy.env([...]).then(...)."
    },
    {
        moduleId: "03-setup-ui",
        moduleLabel: "03. Настройка и UI",
        question: "Что нужно выполнить в PowerShell на Windows, если Cypress не стартует из встроенного терминала IDE?",
        options: [
            "Переустановить Cypress через npm install -g cypress",
            "Сбросить переменную окружения Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue",
            "Удалить файл .node-version",
            "Отключить baseUrl в cypress.config.js"
        ],
        correctIndex: 1,
        explanation: "IDE на Electron задают ELECTRON_RUN_AS_NODE=1, из-за чего Cypress запускается как обычный Node.js вместо браузерного процесса."
    },
    {
        moduleId: "04-commands",
        moduleLabel: "04. Команды и примеры",
        question: "Зачем в lesson_locators.cy.js используется хук afterEach() с кликом по result_page.close?",
        options: [
            "Чтобы сохранить пароль в cookies",
            "Чтобы закрыть модальное окно результата и проверить его скрытие после каждого теста",
            "Чтобы перезапустить сервер login.qa.studio",
            "Чтобы очистить папку screenshots"
        ],
        correctIndex: 1,
        explanation: "afterEach() автоматически закрывает всплывающее окно результата и проверяет, что result_page.title стал невидимым (not.be.visible)."
    },
    {
        moduleId: "04-commands",
        moduleLabel: "04. Команды и примеры",
        question: "Какую проблему в poke.cy.js решает комбинация { delay: 60 } и условного алиаса req.alias = 'luhnCheckValid'?",
        options: [
            "Обходит 3DS-подтверждение на сервере",
            "Устраняет гонку запросов /luhn_check при быстром вводе номера карты",
            "Скрывает номер карты из видеоотчёта",
            "Заменяет собой cy.visit()"
        ],
        correctIndex: 1,
        explanation: "Запросы с неполным номером карты возвращают 400 и могут прийти позже ответа 200; задержка ввода и ожидание запроса с полным номером решают гонку."
    },
    {
        moduleId: "05-limitations",
        moduleLabel: "05. Ограничения и ошибки",
        question: "Как обойти ограничение одной вкладки в Cypress, если ссылка имеет target=\"_blank\"?",
        options: [
            "Открыть вторую вкладку через cy.tab(2)",
            "Удалить атрибут через .invoke('removeAttr', 'target') перед кликом",
            "Использовать cy.origin() без URL",
            "Указать twoTabs: true в cypress.config.js"
        ],
        correctIndex: 1,
        explanation: "Удаление target='_blank' заставляет браузер открыть целевую страницу в текущей вкладке, доступной Cypress."
    },
    {
        moduleId: "05-limitations",
        moduleLabel: "05. Ограничения и ошибки",
        question: "Почему запуск --browser chrome против login.qa.studio может падать на Windows с цветом кнопки rgb(0, 0, 0)?",
        options: [
            "На сайте отсутствует кнопка #forgotEmailButton",
            "Антивирус (например, Kaspersky) перехватывает HTTPS через прокси Cypress и блокирует CSS/JS со статусом 499",
            "Chrome не поддерживает rgb-цвета",
            "В lesson_locators.cy.js опечатка в ожидаемом цвете"
        ],
        correctIndex: 1,
        explanation: "Из-за блокировки styles.css со статусом 499 страница рендерится без стилей; в таком окружении используют Electron или исключение для прокси."
    },
    {
        moduleId: "06-practice",
        moduleLabel: "06. Практика",
        question: "Какое ключевое отличие tutorial_basics.cy.js от lesson_locators.cy.js?",
        options: [
            "tutorial_basics.cy.js не использует cy.visit('/')",
            "tutorial_basics.cy.js содержит только проходящие зелёные тесты (без падающего кейса с регистром) и подробные комментарии",
            "tutorial_basics.cy.js запускается только в Chrome",
            "tutorial_basics.cy.js тестирует сайт pokemonbattle.ru"
        ],
        correctIndex: 1,
        explanation: "Учебный файл tutorial_basics.cy.js специально сделан полностью зелёным (4 passing) для безопасной практики новичков."
    },
    {
        moduleId: "07-pro-qa",
        moduleLabel: "07. Pro QA и CI/CD",
        question: "Что даёт команда cy.session() в паре с авторизацией через cy.request()?",
        options: [
            "Кэширует авторизованную сессию (cookies/storage) между тестами и избавляет от медленного логина через UI в каждом it()",
            "Автоматически чинит падающие селекторы",
            "Отключает проверку статус-кодов в cy.wait()",
            "Запускает тесты без Node.js"
        ],
        correctIndex: 0,
        explanation: "API-логин внутри cy.session() выполняется за миллисекунды, а сессия переиспользуется последующими тестами."
    },
    {
        moduleId: "07-pro-qa",
        moduleLabel: "07. Pro QA и CI/CD",
        question: "Какой префикс должен быть у переменной окружения в CI/CD (GitHub Actions), чтобы Cypress автоматически передал её в cy.env()?",
        options: [
            "NODE_",
            "CYPRESS_",
            "QA_KIT_",
            "TEST_ENV_"
        ],
        correctIndex: 1,
        explanation: "Любая переменная ОС с префиксом CYPRESS_ (например, CYPRESS_USER_LOGIN) автоматически доступна в тестах через cy.env(['USER_LOGIN'])."
    },
    {
        moduleId: "08-js-pro-ts",
        moduleLabel: "08. JS Pro и TypeScript",
        question: "Зачем в реальном проекте используют класс Page Object (например, LoginPage.js) поверх JSON-локаторов?",
        options: [
            "Чтобы инкапсулировать и селекторы, и повторяемые сценарии действий (login, closeResultModal) в одном переиспользуемом объекте",
            "Чтобы Cypress перестал проверять статус-коды в cy.visit()",
            "Чтобы заменить package.json",
            "Чтобы запретить использование .should() в тестах"
        ],
        correctIndex: 0,
        explanation: "Page Object объединяет локаторы и методы действий: при изменении интерфейса тест правят в одном классе, а не в десятках спецификаций."
    },
    {
        moduleId: "08-js-pro-ts",
        moduleLabel: "08. JS Pro и TypeScript",
        question: "Что даёт настройка \"types\": [\"cypress\", \"node\"] в tsconfig.json для QA-проекта на TypeScript?",
        options: [
            "Автоматически устанавливает Chrome",
            "Подключает автодополнение и проверку типов для глобального объекта cy, Mocha (describe/it) и модулей Node.js",
            "Отключает строгую проверку типов",
            "Запускает тесты в облаке"
        ],
        correctIndex: 1,
        explanation: "Поле types в tsconfig.json подсказывает TypeScript и IDE типы всех команд Cypress и встроенных функций."
    }
];

window.COURSE_ACHIEVEMENTS = [
    {
        id: "first-lesson",
        icon: "🌱",
        title: "Первый шаг",
        desc: "Отметить 1 урок пройденным"
    },
    {
        id: "all-lessons",
        icon: "🎓",
        title: "Полный курс",
        desc: "Пройти все 10 модулей"
    },
    {
        id: "quiz-master",
        icon: "🎯",
        title: "Без ошибок",
        desc: "Пройти любой мини-тест на 100%"
    },
    {
        id: "sandbox-runner",
        icon: "⚡",
        title: "Практик JS",
        desc: "Запустить код в JS-песочнице"
    },
    {
        id: "simulator-explorer",
        icon: "🧭",
        title: "Повелитель очереди",
        desc: "Пройти симулятор Cypress до конца"
    },
    {
        id: "antipattern-spotted",
        icon: "🕵️",
        title: "Охотник за антипаттернами",
        desc: "Разобрать ошибку const x = cy.get(...) в симуляторе"
    },
    {
        id: "flashcards-pro",
        icon: "🧠",
        title: "Мастер терминов",
        desc: "Отметить 5 терминов «Знаю» во флэш-карточках"
    },
    {
        id: "exam-passed",
        icon: "🏆",
        title: "Сертифицированный QA",
        desc: "Сдать итоговый экзамен от 75%"
    }
];

window.COURSE_MODULES.push({
    id: "08-js-pro-ts",
    number: "08",
    title: "Углублённый JS и TypeScript для QA: классы, async/await и Page Object",
    subtitle: "Переход от скриптов к архитектуре масштабируемых автотестов",
    readingTime: "15 мин",
    html: `
<h2>1. Классы ES6 и паттерн Page Object Model (POM)</h2>
<figure class="guide-figure">
  <img src="assets/fig_pom_architecture.svg" alt="Архитектура Page Object Model" class="guide-img">
  <figcaption>Связка тестов, ES6-класса <code>LoginPage.js</code> и словарей селекторов <code>locators/*.json</code>.</figcaption>
</figure>
<p>В проекте <code>new_cypress</code> мы выносим селекторы в JSON-файлы (<code>main_page.json</code>, <code>result_page.json</code>) — это простая и удобная схема для старта. Когда тестов становится десятки или сотни, в крупных командах идут дальше и объединяют селекторы и действия со страницей в один <strong>класс (Page Object)</strong>:</p>

<pre><code class="language-js">// cypress/support/pages/LoginPage.js
export class LoginPage {
  // Геттеры или свойства возвращают локаторы страницы
  elements = {
    emailInput: () =&gt; cy.get("#mail"),
    passwordInput: () =&gt; cy.get("#pass"),
    loginButton: () =&gt; cy.get("#loginButton"),
    resultTitle: () =&gt; cy.get("#messageHeader"),
  };

  visit() {
    cy.visit("/");
    return this;
  }

  login(email, password) {
    this.elements.emailInput().type(email);
    this.elements.passwordInput().type(password, { log: false });
    this.elements.loginButton().click();
    return this;
  }
}</code></pre>

<table>
  <thead>
    <tr><th>Подход</th><th>Плюсы</th><th>Когда выбирать</th></tr>
  </thead>
  <tbody>
    <tr><td>JSON-локаторы (<code>main_page.json</code>)</td><td>Минимум кода, понятен новичкам, легко править селекторы.</td><td>Небольшие и средние наборы тестов (как в учебном <code>new_cypress</code>).</td></tr>
    <tr><td>Page Object (<code>class LoginPage</code>)</td><td>Инкапсулирует и локаторы, и методы шагов (<code>loginPage.login(...)</code>), удобно переиспользовать сложные сценарии.</td><td>Крупные проекты с множеством переиспользуемых форм и сложной логикой.</td></tr>
  </tbody>
</table>

<h2>2. Promise и async/await в JavaScript vs очередь команд Cypress</h2>
<p>В обычном JavaScript сетевые запросы и таймеры работают асинхронно через <strong><code>Promise</code></strong> и синтаксис <strong><code>async / await</code></strong>:</p>

<pre><code class="language-js">// Обычный JS (или Node.js-код внутри cy.task в cypress.config.js)
async function loadUser() {
  const response = await fetch("/api/user");
  const data = await response.json();
  return data;
}</code></pre>

<div class="callout warn">
  <strong>Почему в тестах Cypress НЕ пишут <code>await cy.get(...)</code>!</strong><br>
  Команды <code>cy.*</code> не возвращают стандартный <code>Promise</code>, а добавляют задачи во внутреннюю <strong>очередь команд (Command Queue)</strong> и возвращают объект <code>Chainer</code>. Использование <code>async / await</code> прямо внутри <code>it()</code> ломает порядок выполнения очереди Cypress. Для работы с результатом команды в тесте используют <code>.then(...)</code>, а <code>async / await</code> применяют в Node.js-задачах (<code>setupNodeEvents</code> / <code>cy.task()</code>) или сторонних утилитах.
</div>

<h2>3. Основы TypeScript для QA-инженера</h2>
<p><strong>TypeScript (TS)</strong> — это JavaScript со статической проверкой типов ещё до запуска теста в браузере. Вместо ошибки в рантайме через 5 минут прогона редактор сразу подсветит опечатку в имени поля или неверный тип аргумента.</p>

<pre><code class="language-ts">// new_cypress/cypress/e2e/ts_example.cy.ts (фрагмент)
import main_page from "../locators/main_page.json";
import result_page from "../locators/result_page.json";

interface UserCredentials {
  email: string;
  password: string;
}

function submitLogin(credentials: UserCredentials): void {
  cy.get(main_page.email).type(credentials.email);
  cy.get(main_page.password).type(credentials.password, { log: false });
  cy.get(main_page.login_button).click();
}

// new_cypress/cypress/support/commands.d.ts
declare namespace Cypress {
  interface Chainable {
    logout(): Chainable&lt;void&gt;;
  }
}</code></pre>

<p>Чтобы TypeScript знал про глобальный объект <code>cy</code>, команды Mocha (<code>describe</code>, <code>it</code>) и JSON-импорты локаторов, в <code>new_cypress/tsconfig.json</code> заданы настройки:</p>
<pre><code class="language-json">{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "types": ["cypress"],
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["cypress/**/*.ts", "cypress/**/*.d.ts"]
}</code></pre>

<p>Проверка типов, синтаксиса и запуск TypeScript- и smoke-спецификаций в репозитории:</p>
<pre><code class="language-bash">cd .\\new_cypress
npm run typecheck      # tsc --noEmit (без генерации JS-файлов)
npm run lint:static    # node --check для конфига и docs/*.js
npm run cy:run:ts      # запуск cypress/e2e/ts_example.cy.ts
npm run cy:run:docs    # запуск cypress/e2e/docs_smoke.cy.js</code></pre>

<div class="callout tip">
  <strong>Попробуйте на практике:</strong> переключитесь во вкладку <strong>«Песочница JS»</strong>, чтобы запустить примеры классов и промисов (пресеты 6 и 7), или откройте вкладку <strong>«Симулятор» → «Живой код cy.* + Задания»</strong> и решите 10 практических задач прямо в браузере!
</div>
`
});

window.COURSE_QUIZZES["08-js-pro-ts"] = [
    {
        question: "Что объединяет в себе класс Page Object (например, class LoginPage)?",
        options: [
            "Только настройки cypress.config.js",
            "Селекторы элементов страницы и методы взаимодействия с ними в одном классе",
            "Только список npm-скриптов",
            "Только HTTP-запросы без браузера"
        ],
        correctIndex: 1,
        explanation: "Page Object Model (POM) инкапсулирует как локаторы элементов, так и действия пользователя (visit, login) в методах класса."
    },
    {
        question: "Почему внутри тестов Cypress (в it()) нельзя писать await cy.get('#mail')?",
        options: [
            "В Cypress запрещено использовать слово const",
            "Команды cy.* возвращают объект Chainer и ставятся в очередь команд Cypress, а не возвращают обычный Promise",
            "Оператор await работает только с CSS-селекторами",
            "TypeScript не поддерживает await"
        ],
        correctIndex: 1,
        explanation: "Команды Cypress управляются собственной очередью Command Queue; для последовательной обработки значений используется .then(), а async/await уместен в Node-коде вроде cy.task()."
    },
    {
        question: "Какой файл и настройка нужны в TypeScript-проекте, чтобы компилятор знал о командах cy.*?",
        options: [
            "В package.json добавить cypress: true",
            "В tsconfig.json указать \"types\": [\"cypress\"]",
            "Переименовать cypress.config.js в cypress.env.json",
            "Удалить commands.js"
        ],
        correctIndex: 1,
        explanation: "Поле \"types\": [\"cypress\"] в tsconfig.json подключает встроенные определения типов Cypress (cy, Cypress, describe, it)."
    },
    {
        question: "Для чего в TypeScript используют declare namespace Cypress { interface Chainable { ... } }?",
        options: [
            "Чтобы ускорить загрузку Electron",
            "Чтобы добавить автодополнение и проверку типов для собственных команд из Cypress.Commands.add",
            "Чтобы заблокировать внешние домены",
            "Чтобы преобразовать JSON в HTML"
        ],
        correctIndex: 1,
        explanation: "Расширение интерфейса Cypress.Chainable в commands.d.ts сообщает TypeScript о существовании вашей кастомной команды (например, cy.login)."
    }
];

window.JS_PRESETS.push(
    {
        id: "class-page-object",
        title: "6. ES6-класс и Page Object",
        description: "Создание класса LoginPage с инкапсуляцией локаторов и методов",
        code: `class LoginPage {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.selectors = {
      email: "#mail",
      password: "#pass",
      submit: "#loginButton"
    };
  }

  describeStep(email) {
    console.log(\`Открываем \${this.baseUrl}\`);
    console.log(\`Вводим \${email} в поле \${this.selectors.email}\`);
    console.log(\`Кликаем по кнопке \${this.selectors.submit}\`);
  }
}

const loginPage = new LoginPage("https://login.qa.studio");
loginPage.describeStep("german@dolnikov.ru");`
    },
    {
        id: "promise-async-await",
        title: "7. Promise и цепочка .then()",
        description: "Как работают асинхронные операции в JavaScript через Promise",
        code: `function fakeApiLogin(email) {
  return new Promise((resolve, reject) => {
    if (email.includes("@")) {
      resolve({ status: 200, message: "Авторизация прошла успешно" });
    } else {
      reject(new Error("Нужно исправить проблему валидации"));
    }
  });
}

fakeApiLogin("german@dolnikov.ru")
  .then((res) => {
    console.log("Успех:", res.status, res.message);
    return fakeApiLogin("invalid-email");
  })
  .catch((err) => {
    console.error("Перехвачена ошибка Promise:", err.message);
  });`
    }
);

window.COURSE_GLOSSARY.push(
    {
        term: "Page Object (POM)",
        category: "Архитектура тестов",
        definition: "Паттерн проектирования автотестов, при котором каждая страница или компонент описывается классом с её локаторами и методами действий.",
        example: "const loginPage = new LoginPage(); loginPage.login(email, pass);"
    },
    {
        term: "Promise / async-await",
        category: "JavaScript",
        definition: "Механизм асинхронных операций в JS. В обычном JS и cy.task() используют Promise и async/await, а в тестах Cypress — очередь Command Queue и .then().",
        example: "const data = await fetch('/api').then(r => r.json());"
    },
    {
        term: "TypeScript",
        category: "Язык и типизация",
        definition: "Надмножество JavaScript со статической типизацией. Позволяет ловить опечатки в данных и локаторах на этапе написания кода, а также типизировать Cypress.Chainable.",
        example: "interface UserData { login: string; password: string; }"
    },
    {
        term: "JWT / Token Auth",
        category: "Архитектура и API",
        definition: "Авторизация по токену (JSON Web Token), который получают через POST-запрос cy.request() и сохраняют в localStorage/cookies внутри cy.session().",
        example: "window.localStorage.setItem('access_token', res.body.token);"
    },
    {
        term: ".selectFile() / cy.readFile()",
        category: "Команды Cypress",
        definition: "Команды для загрузки файлов в input[type='file'] без системного окна ОС и чтения локальных/скачанных файлов для проверки содержимого.",
        example: "cy.get('input[type=\"file\"]').selectFile('cypress/fixtures/example.json');"
    }
);

window.CY_CHALLENGES = [
    {
        id: "ch-login-success",
        title: "1. Успешный вход",
        description: "Откройте '/', введите логин 'german@dolnikov.ru' в #mail и пароль 'iLoveqastudio1' в #pass, нажмите #loginButton и проверьте, что #messageHeader видим и содержит 'Авторизация прошла успешно'.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('german@dolnikov.ru');
// Допишите ввод пароля, клик по #loginButton и проверку #messageHeader`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Авторизация прошла успешно",
            minSteps: 5
        }
    },
    {
        id: "ch-disabled-btn",
        title: "2. Проверка disabled-кнопки",
        description: "Откройте '/', убедитесь, что #loginButton изначально отключена (be.disabled), введите только email в #mail и снова проверьте, что кнопка всё ещё be.disabled.",
        starterCode: `cy.visit('/');
cy.get('#loginButton').should('be.disabled');
// Введите только #mail и проверьте #loginButton ещё раз`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: false,
            expectedButtonDisabled: true,
            minSteps: 4
        }
    },
    {
        id: "ch-wrong-pass",
        title: "3. Неверный пароль",
        description: "Откройте '/', введите 'german@dolnikov.ru' и неверный пароль 'wrong123', нажмите #loginButton и проверьте текст 'Такого логина или пароля нет' в #messageHeader.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('german@dolnikov.ru');
cy.get('#pass').type('wrong123');
// Нажмите #loginButton и проверьте сообщение об ошибке`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Такого логина или пароля нет",
            minSteps: 5
        }
    },
    {
        id: "ch-close-modal",
        title: "4. Закрытие окна результата",
        description: "Выполните успешный вход ('german@dolnikov.ru' / 'iLoveqastudio1'), затем нажмите на крестик #exitMessageButton и проверьте, что #messageHeader скрылся (not.be.visible).",
        starterCode: `cy.visit('/');
cy.get('#mail').type('german@dolnikov.ru');
cy.get('#pass').type('iLoveqastudio1');
cy.get('#loginButton').click();
cy.get('#messageHeader').should('be.visible');
// Закройте окно через #exitMessageButton и проверьте not.be.visible`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: false,
            minSteps: 7
        }
    },
    {
        id: "ch-wrong-login",
        title: "5. Неверный логин и верный пароль",
        description: "Откройте '/', введите неверный логин 'man@dolnikov.ru' и верный пароль 'iLoveqastudio1', нажмите #loginButton и проверьте, что #messageHeader содержит 'Такого логина или пароля нет'.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('man@dolnikov.ru');
// TODO: введите верный пароль 'iLoveqastudio1', кликните #loginButton и проверьте #messageHeader`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Такого логина или пароля нет",
            minSteps: 5
        }
    },
    {
        id: "ch-no-at-validation",
        title: "6. Валидация email без символа @",
        description: "Откройте '/', введите некорректный email 'germandolnikov.ru' (без @) и пароль 'iLoveqastudio1', нажмите #loginButton и проверьте сообщение 'Нужно исправить проблему валидации'.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('germandolnikov.ru');
// TODO: введите пароль 'iLoveqastudio1', нажмите #loginButton и проверьте #messageHeader`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Нужно исправить проблему валидации",
            minSteps: 5
        }
    },
    {
        id: "ch-forgot-css",
        title: "7. Проверка цвета кнопки «Забыли пароль?»",
        description: "Откройте '/' и проверьте CSS-цвет кнопки #forgotEmailButton с помощью .should('have.css', 'color', 'rgb(0, 85, 152)').",
        starterCode: `cy.visit('/');
// TODO: проверьте цвет #forgotEmailButton через .should('have.css', 'color', 'rgb(0, 85, 152)')`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            minSteps: 2
        }
    },
    {
        id: "ch-button-enable",
        title: "8. Разблокировка кнопки после ввода обоих полей",
        description: "Откройте '/', введите email 'german@dolnikov.ru', проверьте, что #loginButton пока be.disabled, затем введите пароль 'iLoveqastudio1' и проверьте, что кнопка стала not.be.disabled.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('german@dolnikov.ru');
cy.get('#loginButton').should('be.disabled');
// TODO: введите пароль в #pass и проверьте #loginButton с not.be.disabled`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedButtonDisabled: false,
            minSteps: 5
        }
    },
    {
        id: "ch-masked-password",
        title: "9. Безопасный ввод пароля с { log: false }",
        description: "Откройте '/', введите 'german@dolnikov.ru', введите пароль 'iLoveqastudio1' с опцией { log: false }, нажмите #loginButton и проверьте 'Авторизация прошла успешно'.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('german@dolnikov.ru');
// TODO: введите пароль с { log: false }, кликните #loginButton и проверьте #messageHeader`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Авторизация прошла успешно",
            minSteps: 5
        }
    },
    {
        id: "ch-lowercase-bug",
        title: "10. Охота на баг с регистром (GerMan@Dolnikov.ru)",
        description: "На стенде email не приводится к нижнему регистру. Откройте '/', введите 'GerMan@Dolnikov.ru' и 'iLoveqastudio1', нажмите #loginButton и зафиксируйте текущее сообщение 'Такого логина или пароля нет'.",
        starterCode: `cy.visit('/');
cy.get('#mail').type('GerMan@Dolnikov.ru');
cy.get('#pass').type('iLoveqastudio1');
// TODO: нажмите #loginButton и проверьте сообщение в #messageHeader`,
        rules: {
            requirePass: true,
            expectedUrlIncludes: "/",
            expectedModalVisible: true,
            expectedModalText: "Такого логина или пароля нет",
            minSteps: 5
        }
    },
    {
        id: "ch-forgot-open",
        title: "11. Открытие формы восстановления пароля (#forgotForm)",
        description: "Откройте '/', нажмите #forgotEmailButton и проверьте, что форма #forgotForm стала видимой (be.visible).",
        starterCode: `cy.visit('/');
// TODO: нажмите #forgotEmailButton и проверьте #forgotForm`,
        rules: {
            requirePass: true,
            minSteps: 3,
            expectedForgotVisible: true
        }
    },
    {
        id: "ch-forgot-valid",
        title: "12. Восстановление пароля: валидный email",
        description: "Откройте '/', нажмите #forgotEmailButton, введите валидный email 'german@dolnikov.ru' в #mailForgot, нажмите #restoreEmailButton и проверьте сообщение 'Успешно отправили пароль на e-mail'.",
        starterCode: `cy.visit('/');
cy.get('#forgotEmailButton').click();
// TODO: введите email в #mailForgot, нажмите #restoreEmailButton и проверьте #messageHeader`,
        rules: {
            requirePass: true,
            minSteps: 5,
            expectedModalVisible: true,
            expectedModalText: "Успешно отправили пароль на e-mail"
        }
    },
    {
        id: "ch-forgot-invalid",
        title: "13. Восстановление пароля: email без @",
        description: "Откройте '/', нажмите #forgotEmailButton, введите некорректный email 'germandolnikov.ru' в #mailForgot, нажмите #restoreEmailButton и проверьте 'Нужно исправить проблему валидации'.",
        starterCode: `cy.visit('/');
cy.get('#forgotEmailButton').click();
// TODO: введите 'germandolnikov.ru' в #mailForgot, нажмите #restoreEmailButton и проверьте #messageHeader`,
        rules: {
            requirePass: true,
            minSteps: 5,
            expectedModalVisible: true,
            expectedModalText: "Нужно исправить проблему валидации"
        }
    },
    {
        id: "ch-shop-open",
        title: "14. Магазин pokemonbattle.ru: переход к оплате",
        description: "Откройте 'https://pokemonbattle.ru/shop' и кликните по первой доступной кнопке покупки '.shop__item.available > .shop__button'.",
        starterCode: `cy.visit('https://pokemonbattle.ru/shop');
// TODO: нажмите на .shop__item.available > .shop__button`,
        rules: {
            requirePass: true,
            minSteps: 3,
            expectedSite: "shop",
            expectedShopView: "pay"
        }
    },
    {
        id: "ch-shop-bad-cvv",
        title: "15. Оплата в магазине: неверный CVV (ошибка)",
        description: "Откройте 'https://pokemonbattle.ru/shop', нажмите '.shop__item.available > .shop__button', введите номер карты в .card_number и неверный CVV '123' в .card_csv, нажмите '.payment_form_card_form .style_1_base_button_payment' и проверьте '.payment_status_top_title' на 'Ошибка оплаты'.",
        starterCode: `cy.visit('https://pokemonbattle.ru/shop');
cy.get('.shop__item.available > .shop__button').click();
// TODO: введите .card_number, .card_csv ('123'), нажмите кнопку оплаты и проверьте .payment_status_top_title`,
        rules: {
            requirePass: true,
            minSteps: 6,
            expectedSite: "shop",
            expectedShopView: "result",
            expectedStatusText: "Ошибка оплаты"
        }
    },
    {
        id: "ch-shop-success",
        title: "16. Полный E2E-сценарий покупки аватара (3DS)",
        description: "Откройте 'https://pokemonbattle.ru/shop', выберите доступный аватар ('.shop__item.available > .shop__button'), введите .card_number, .card_csv '125', нажмите '.payment_form_card_form .style_1_base_button_payment', введите 3DS-код '56456' в .threeds_number, нажмите '.payment_form_card .style_1_base_button_payment' и проверьте 'Покупка прошла успешно' в '.payment_status_top_title'.",
        starterCode: `cy.visit('https://pokemonbattle.ru/shop');
cy.get('.shop__item.available > .shop__button').click();
// TODO: заполните карту (CVV '125'), пройдите 3DS ('56456') и проверьте .payment_status_top_title`,
        rules: {
            requirePass: true,
            minSteps: 8,
            expectedSite: "shop",
            expectedShopView: "result",
            expectedStatusText: "Покупка прошла успешно"
        }
    }
];

window.COURSE_MODULES.push({
    id: "09-best-practices",
    number: "09",
    title: "Лучшие практики автоматизации тестирования (Best Practices)",
    subtitle: "Золотые правила проектирования надёжных, быстрых и поддерживаемых автотестов",
    readingTime: "15 мин",
    html: `
<h2>Зачем нужны Best Practices</h2>
<figure class="guide-figure">
  <img src="assets/fig_best_practices.svg" alt="Best Practices: AAA и рейтинг устойчивости селекторов" class="guide-img">
  <figcaption>Паттерн AAA (Arrange–Act–Assert) и приоритет выбора надёжных локаторов.</figcaption>
</figure>
<p>Написать автотест, который проходит один раз на локальном компьютере, легко. Сложнее сделать набор тестов, который стабильно работает месяцами в CI/CD, быстро находит реальные баги и не требует ежедневной «починки» при мелких правках интерфейса.</p>

<h3>1. Что стоит и НЕ стоит автоматизировать в UI E2E</h3>
<table>
  <thead>
    <tr>
      <th>Автоматизировать в Cypress (UI)</th>
      <th>Лучше проверять на уровне API / Unit или вручную</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Критичные бизнес-потоки (логин, регистрация, оплата, ключевые формы)</td>
      <td>Сотни комбинаций граничных значений и математические расчёты (лучше Unit/API)</td>
    </tr>
    <tr>
      <td>Регрессионные сценарии и smoke-проверки после деплоя</td>
      <td>Защита от ботов (CAPTCHA), сторонние платёжные шлюзы чужих доменов</td>
    </tr>
    <tr>
      <td>Проверка связи фронтенда с бэкендом (перехват <code>cy.intercept</code>)</td>
      <td>Разовые проверки, pixel-perfect дизайн и визуальная эстетика</td>
    </tr>
  </tbody>
</table>

<h3>2. Изоляция и независимость тестов (Zero Test Coupling)</h3>
<p>Золотое правило: <strong>каждый <code>it()</code> должен уметь запускаться отдельно и в любом порядке</strong>.</p>
<ul>
  <li><strong>Никаких цепочек между тестами:</strong> тест №2 не должен полагаться на то, что тест №1 оставил пользователя залогиненным или создал товар.</li>
  <li><strong>Паттерн AAA (Arrange – Act – Assert):</strong> подготовка (<code>cy.visit('/')</code> / <code>beforeEach</code>) → действие пользователя (<code>.type</code>, <code>.click</code>) → проверка результата (<code>.should</code>).</li>
  <li><strong>Убирайте состояние ДО теста, а не только после:</strong> если тест упал на середине, <code>afterEach</code> может не исправить побочные эффекты. Подготовку делайте в <code>beforeEach</code>.</li>
</ul>

<h3>3. Надёжные локаторы и контракт с разработкой</h3>
<p>Хрупкие селекторы — причина №1 ложных падений UI-тестов:</p>
<pre><code class="language-js">// Плохо: сгенерированный CSS-класс или длинная цепочка вёрстки
cy.get("div.css-1pk1fka &gt; span:nth-child(2) &gt; button").click();

// Плохо: завязка на текст, который поменяет маркетинг или перевод
cy.contains("Отправить сейчас и получить бонус").click();

// Хорошо: выделенный атрибут тестирования или стабильный id
cy.get('[data-qa="shop"]').click();
cy.get("#loginButton").click();</code></pre>
<p>Договаривайтесь с фронтенд-разработчиками о добавлении <code>data-qa</code> / <code>data-testid</code> (в нашем проекте такой пример уже есть в <code>pokemonbattle.ru</code>: <code>[data-qa="shop"]</code>).</p>

<h3>4. Детерминированные ожидания вместо <code>cy.wait(5000)</code></h3>
<p>Жёсткие паузы замедляют прогон на ровном месте и всё равно падают, если сервер ответил за 5.2 секунды:</p>
<pre><code class="language-js">// Антипаттерн:
cy.get("#loginButton").click();
cy.wait(3000);

// Best Practice: привязываемся к реальному сетевому запросу или DOM-состоянию
cy.intercept("POST", "/payments").as("payments");
cy.get("#payBtn").click();
cy.wait("@payments").its("response.statusCode").should("eq", 200);</code></pre>

<h3>5. Архитектура без оверинжиниринга и безопасность</h3>
<ul>
  <li><strong>Разумный DRY:</strong> выносите повторяющиеся селекторы в JSON или Page Object (как <code>LoginPage.js</code>), а частые последовательности шагов — в <code>commands.js</code>, но не прячьте проверки так глубоко, чтобы тест перестал читаться.</li>
  <li><strong>Никаких секретов в Git:</strong> пароли и ключи храните в <code>cypress.env.json</code> (в <code>.gitignore</code>) или переменных CI (<code>CYPRESS_*</code>), читайте через <code>cy.env([...])</code> и маскируйте ввод пароля опцией <code>{ log: false }</code>.</li>
  <li><strong>Быстрый старт состояния:</strong> для предусловий (авторизация, создание тестовых сущностей) используйте <code>cy.request()</code> + <code>cy.session()</code>, а не клики по UI.</li>
</ul>

<h3>6. Код-ревью тестов и культура работы с флаками</h3>
<div class="callout warn">
  <strong>Нельзя игнорировать нестабильные (flaky) тесты:</strong> если тест «иногда падает и потом сам проходит на ретрае», команда перестаёт доверять результатам прогона. Причину нужно находить (гонка запросов, кэш, нехватка <code>cy.intercept</code>) и лечить, как это было сделано с <code>/luhn_check</code> в <code>poke.cy.js</code>.
</div>
<ul>
  <li>Пишите понятные названия <code>describe</code> и <code>it</code> на языке команды — по названию упавшего теста сразу должно быть ясно, какая функция сломалась.</li>
  <li>Один тест — одна логическая цель (не смешивайте в одном <code>it()</code> вход, смену пароля и покупку, если это не сквозной E2E-путь).</li>
</ul>
`
});

window.COURSE_QUIZZES["09-best-practices"] = [
    {
        question: "Почему тест B никогда не должен зависеть от результата выполнения теста A?",
        options: [
            "Из-за правила изоляции тестов: каждый it() должен стабильно проходить при одиночном запуске и в любом порядке",
            "Потому что Cypress запрещает создавать больше одного it() в файле",
            "Потому что afterEach удаляет весь файл теста",
            "Иначе TypeScript не скомпилирует JSON-локаторы"
        ],
        correctIndex: 0,
        explanation: "При падении теста A тест B упадёт каскадом без реального бага, а одиночный запуск теста B станет невозможен."
    },
    {
        question: "Какой селектор считается самым надёжным с точки зрения Best Practices?",
        options: [
            "div &gt; div:nth-child(3) &gt; button",
            "[data-qa=\"submit-order\"] или стабильный #id",
            ".MuiButton-root.css-1j6ff4",
            "Поиск по длинному рекламному тексту кнопки"
        ],
        correctIndex: 1,
        explanation: "Атрибуты data-qa / data-testid создаются специально для автотестов и не ломаются при редизайне или смене текста."
    },
    {
        question: "Что делать вместо жесткого ожидания cy.wait(5000) после клика, отправляющего запрос на сервер?",
        options: [
            "Увеличить паузу до cy.wait(15000)",
            "Перехватить запрос через cy.intercept().as('req') и дождаться cy.wait('@req')",
            "Вызвать click() три раза подряд",
            "Отключить проверки .should()"
        ],
        correctIndex: 1,
        explanation: "cy.wait('@alias') ждёт ровно столько, сколько реально идёт сетевой запрос — тест не тормозит и не падает раньше времени."
    },
    {
        question: "Как по Best Practices правильно передавать пароли в Cypress?",
        options: [
            "Записывать прямо в git-отслеживаемый файл pokemon_data.json",
            "Хранить локально в gitignored cypress.env.json или в CI Secrets (CYPRESS_*), читать через cy.env() и вводить с { log: false }",
            "Передавать в заголовке describe()",
            "Комментировать пароль перед каждым пушем и возвращать вручную"
        ],
        correctIndex: 1,
        explanation: "Так реальные учётные данные никогда не попадают в историю Git и не светятся в Command Log и скриншотах."
    }
];

window.COURSE_EXAM.push(
    {
        moduleId: "09-best-practices",
        moduleLabel: "09. Best Practices",
        question: "В чём главная опасность завязки локаторов на сгенерированные классы вроде .css-1pk1fka или длинные пути div > div:nth-child(2)?",
        options: [
            "Они слишком быстро работают в браузере",
            "Любое незначительное изменение вёрстки или пересборка стилей сломает тесты без реального бага в логике",
            "Cypress не поддерживает символы дефиса в классах",
            "Они работают только в Electron"
        ],
        correctIndex: 1,
        explanation: "Хрупкие селекторы создают ложные падения при любых правках дизайна; используйте data-qa/data-testid или стабильные id."
    },
    {
        moduleId: "09-best-practices",
        moduleLabel: "09. Best Practices",
        question: "Что означает принцип AAA (Arrange – Act – Assert) в структуре автотеста?",
        options: [
            "Три раза подряд запустить тест в разных браузерах",
            "Подготовка состояния (Arrange) → действие пользователя (Act) → проверка ожидаемого результата (Assert)",
            "Авторизация → Аватар → Аналитика",
            "Удаление всех локаторов перед запуском"
        ],
        correctIndex: 1,
        explanation: "Паттерн AAA делает каждый тест понятным и предсказуемым: сначала готовим страницу/данные, затем действуем, затем проверяем результат."
    }
);

window.COURSE_GLOSSARY.push(
    {
        term: "AAA (Arrange-Act-Assert)",
        category: "Best Practices",
        definition: "Стандартная структура любого автотеста: подготовка исходного состояния (Arrange), действие пользователя (Act) и проверка результата (Assert).",
        example: "cy.visit('/'); cy.get('#btn').click(); cy.get('#msg').should('be.visible');"
    },
    {
        term: "data-qa / data-testid",
        category: "Локаторы",
        definition: "Специальные HTML-атрибуты, которые разработчики добавляют для автотестов, чтобы селекторы не зависели от стилей, вёрстки и текста.",
        example: "cy.get('[data-qa=\"shop\"]').click();"
    }
);

window.JS_PRESETS.push(
    {
        id: "strings-validation",
        title: "8. Строки: .trim(), .toLowerCase() и валидация email",
        description: "Нормализация ввода, кейс с регистром GerMan@Dolnikov.ru, .includes() и .replace()",
        code: `// Ситуация из теста login.qa.studio: пользователь ввёл пробелы и разный регистр
const rawInput = "  GerMan@Dolnikov.ru  ";
const expected = "german@dolnikov.ru";

const trimmed = rawInput.trim();
const normalized = trimmed.toLowerCase();

console.log("Исходная строка:", JSON.stringify(rawInput));
console.log("После .trim():", JSON.stringify(trimmed));
console.log("После .toLowerCase():", normalized);
console.log("Совпадает без нормализации?", rawInput === expected);
console.log("Совпадает после нормализации?", normalized === expected);

// Базовая проверка формата и очистка строки телефона
const invalidEmail = "germandolnikov.ru";
console.log("Валидный email содержит '@'?", normalized.includes("@"));
console.log("Битый email содержит '@'?", invalidEmail.includes("@"));

const rawPrice = "6 000 ₽";
const cleanPrice = rawPrice.replaceAll(" ", "").replace("₽", "");
console.log("Цена без пробелов и валюты:", cleanPrice);`
    },
    {
        id: "conditions-ternary",
        title: "9. Условия if/else, === vs == и тернарный оператор",
        description: "Обработка HTTP-статусов 200/400/500 и ловушки нестрогого равенства == vs ===",
        code: `// Почему в тестах всегда используют строгое сравнение ===
console.log("200 == '200':", 200 == "200");   // true — опасное приведение типов!
console.log("200 === '200':", 200 === "200"); // false — честная проверка
console.log("0 == false:", 0 == false);       // true — частая ловушка
console.log("0 === false:", 0 === false);     // false

function classifyStatus(statusCode) {
  if (statusCode >= 200 && statusCode < 300) {
    return "OK (успешно)";
  } else if (statusCode >= 400 && statusCode < 500) {
    return "Ошибка клиента (4xx)";
  } else if (statusCode >= 500) {
    return "Ошибка сервера (5xx)";
  }
  return "Другой статус";
}

[200, 400, 404, 500].forEach((code) => {
  // Тернарный оператор для короткого выбора подписи
  const mark = code === 200 ? "PASS" : "CHECK";
  console.log(\`[\${mark}] HTTP \${code} -> \${classifyStatus(code)}\`);
});`
    },
    {
        id: "arrays-map-filter-find",
        title: "10. Массивы: .filter(), .map(), .find(), .some(), .every()",
        description: "Фильтрация доступных аватаров магазина, список названий, поиск по цене и инварианты",
        code: `const avatars = [
  { id: 1, title: "Пикачу Неон", price: 6000, available: false },
  { id: 2, title: "Бульбазавр Ретро", price: 3500, available: true },
  { id: 3, title: "Чармандер Огонь", price: 4200, available: true },
  { id: 4, title: "Сквиртл Волна", price: 2800, available: true }
];

// 1. .filter() — оставляем только доступные к покупке
const available = avatars.filter((item) => item.available);
console.log("Доступных аватаров:", available.length);

// 2. .map() — извлекаем только названия
const titles = available.map((item) => item.title);
console.log("Названия доступных:", titles);

// 3. .find() — первый аватар дешевле 4000
const affordable = available.find((item) => item.price < 4000);
console.log("Первый дешевле 4000:", affordable);

// 4. .some() и .every() — проверки инвариантов ответа API
console.log("Есть ли хоть один недоступный?", avatars.some((item) => !item.available));
console.log("У всех цена > 0?", avatars.every((item) => item.price > 0));`
    },
    {
        id: "destructuring-spread",
        title: "11. Деструктуризация и spread-оператор (...)",
        description: "Распаковка ответа API и клонирование фикстуры с переопределением полей без мутации оригинала",
        code: `// Имитация ответа API профиля тренера
const apiResponse = {
  status: 200,
  data: {
    id: 42,
    email: "german@dolnikov.ru",
    role: "student",
    balance: 10000
  }
};

// Деструктуризация (удобно в .then(({ status, data }) => ...))
const { status, data: { email, balance } } = apiResponse;
console.log(\`HTTP \${status}: пользователь \${email}, баланс \${balance}\`);

// Базовая фикстура пользователя
const baseUser = {
  email: "qa@example.com",
  role: "student",
  active: true
};

// Spread-оператор (...) создаёт новый объект и переопределяет нужные поля
const blockedUser = { ...baseUser, active: false, role: "guest" };

console.log("Оригинал baseUser не мутирован:", baseUser);
console.log("Копия blockedUser:", blockedUser);

// Объединение массивов локаторов/тестов
const smokeSpecs = ["docs_smoke.cy.js", "ts_example.cy.ts"];
const allSpecs = [...smokeSpecs, "tutorial_basics.cy.js"];
console.log("Список спеков:", allSpecs);`
    },
    {
        id: "closures-helpers",
        title: "12. Функции, стрелочные функции и замыкания (QA-хэлперы)",
        description: "Генератор data-qa селекторов, счётчик попыток на замыкании и фабрика тестовых данных",
        code: `// 1. Хэлпер-строитель селекторов data-qa
const qa = (name) => \`[data-qa="\${name}"]\`;
console.log("Селектор магазина:", qa("shop"));
console.log("Селектор оплаты:", qa("pay-button"));

// 2. Замыкание: счётчик попыток хранит состояние внутри функции
function createRetryTracker(maxAttempts) {
  let attempt = 0;
  return (actionName) => {
    attempt += 1;
    const canRetry = attempt < maxAttempts;
    return \`Попытка \${attempt}/\${maxAttempts} (\${actionName}): повтор=\${canRetry}\`;
  };
}

const trackLogin = createRetryTracker(3);
console.log(trackLogin("POST /login"));
console.log(trackLogin("POST /login"));
console.log(trackLogin("POST /login"));

// 3. Фабрика тестовых данных с префиксом
const makeUserFactory = (prefix) => (index, overrides = {}) => ({
  email: \`\${prefix}_\${index}@qa.test\`,
  name: \`QA User \${index}\`,
  ...overrides
});

const createStudent = makeUserFactory("cypress");
console.log("Студент 1:", createStudent(1));
console.log("Админ 2:", createStudent(2, { role: "admin" }));`
    },
    {
        id: "regex-selectors",
        title: "13. Регулярные выражения (RegExp) для текста и цен",
        description: "Извлечение числа из строки '6 000 ₽', проверка формата email и номера заказа",
        code: `// 1. Извлекаем числовую цену из текста интерфейса
const priceText = "Итого к оплате: 6 000 ₽ (со скидкой)";
const priceMatch = priceText.match(/\\d[\\d\\s]*\\d|\\d+/);
const priceNumber = priceMatch ? Number(priceMatch[0].replace(/\\s+/g, "")) : NaN;
console.log("Исходный текст:", priceText);
console.log("Распознанная цена (number):", priceNumber);

// 2. Проверка формата email (учебный шаблон)
const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
["german@dolnikov.ru", "germandolnikov.ru", "user@domain"].forEach((sample) => {
  console.log(\`Email "\${sample}" валиден?\`, emailRegex.test(sample));
});

// 3. Проверка формата ID заказа вида ORD-2026-0042
const orderRegex = /^ORD-\\d{4}-\\d{4}$/;
["ORD-2026-0042", "ORDER-42", "ORD-2026-9999"].forEach((orderId) => {
  console.log(\`Заказ "\${orderId}" соответствует маске?\`, orderRegex.test(orderId));
});`
    },
    {
        id: "dates-timestamps",
        title: "14. Даты и время (Date, ISO и таймстемпы)",
        description: "Генерация уникального email через Date.now(), ISO-строки и проверка срока действия",
        code: `// 1. Уникальный email для изоляции тестов (имитация прогона)
const nowMs = Date.now();
const uniqueEmail = \`student+\${nowMs}@qa.test\`;
console.log("Timestamp (мс):", nowMs);
console.log("Уникальный email:", uniqueEmail);

// 2. ISO-формат для логов и сравнения дат с бэкенда
const issuedAt = new Date("2026-01-10T10:00:00.000Z");
const expiresAt = new Date(issuedAt.getTime() + 60 * 60 * 1000); // +1 час
console.log("Выдан (ISO):", issuedAt.toISOString());
console.log("Истекает (ISO):", expiresAt.toISOString());

// 3. Проверка, истёк ли токен к заданному моменту
const checkAt = new Date("2026-01-10T11:30:00.000Z");
const diffMinutes = Math.round((checkAt.getTime() - expiresAt.getTime()) / 60000);
console.log("Просрочен?", checkAt.getTime() > expiresAt.getTime());
console.log("Разница с дедлайном (мин):", diffMinutes);`
    },
    {
        id: "object-methods-json",
        title: "15. Object.keys/values/entries и проверка схемы API",
        description: "Обход словаря JSON-локаторов и валидация обязательных полей и их типов",
        code: `// Словарь локаторов, как в cypress/locators/main_page.json
const mainPageLocators = {
  email: "#mail",
  password: "#pass",
  login_button: "#loginButton",
  forgot_pass_btn: "#forgotEmailButton"
};

console.log("Ключи (keys):", Object.keys(mainPageLocators));
console.log("Селекторы (values):", Object.values(mainPageLocators));

Object.entries(mainPageLocators).forEach(([key, selector]) => {
  console.log(\`  \${key} -> \${selector}\`);
});

// Проверка минимальной схемы ответа API
const schema = {
  id: "number",
  email: "string",
  isActive: "boolean"
};

function validateSchema(payload, expectedSchema) {
  const errors = [];
  Object.entries(expectedSchema).forEach(([field, expectedType]) => {
    const actualType = typeof payload[field];
    if (!(field in payload)) {
      errors.push(\`Отсутствует поле "\${field}"\`);
    } else if (actualType !== expectedType) {
      errors.push(\`Поле "\${field}": ожидался \${expectedType}, получен \${actualType}\`);
    }
  });
  return errors;
}

console.log("Валидный ответ:", validateSchema({ id: 7, email: "qa@test.ru", isActive: true }, schema));
console.log("Сломанный ответ:", validateSchema({ id: "7", isActive: true }, schema));`
    },
    {
        id: "set-map-dedup",
        title: "16. Set и Map: поиск дубликатов и кэш",
        description: "Обнаружение дублирующихся ID товаров в ответе API и словарь HTTP-статусов на Map",
        code: `// 1. Set помогает быстро находить дубликаты в списке из API
const productIds = ["av-101", "av-102", "av-103", "av-102", "av-104", "av-101"];
const seen = new Set();
const duplicates = [];

productIds.forEach((id) => {
  if (seen.has(id)) {
    duplicates.push(id);
  } else {
    seen.add(id);
  }
});

console.log("Всего записей:", productIds.length);
console.log("Уникальных ID (Set.size):", seen.size);
console.log("Найденные дубликаты:", duplicates);

// 2. Map для удобного словаря человекочитаемых статусов
const statusLabels = new Map([
  [200, "Успешно"],
  [201, "Создано"],
  [400, "Неверный запрос"],
  [401, "Не авторизован"],
  [499, "Обрыв TLS/прокси"],
  [500, "Внутренняя ошибка сервера"]
]);

[200, 499, 500, 503].forEach((code) => {
  const label = statusLabels.get(code) || "Неизвестный статус";
  console.log(\`HTTP \${code}: \${label}\`);
});`
    },
    {
        id: "assertions-mini",
        title: "17. Пишем свой expect() — как работают проверки",
        description: "Мини-библиотека синхронных утверждений toEqual / toContain с отчётом PASS / FAIL",
        code: `// Упрощённый аналог Chai expect(), встроенного в Cypress
function miniExpect(actual, label = "значение") {
  return {
    toEqual(expected) {
      const ok = actual === expected;
      console.log(
        ok
          ? \`[PASS] \${label}: \${JSON.stringify(actual)} === \${JSON.stringify(expected)}\`
          : \`[FAIL] \${label}: ожидалось \${JSON.stringify(expected)}, получено \${JSON.stringify(actual)}\`
      );
      return ok;
    },
    toContain(substring) {
      const ok = typeof actual === "string" && actual.includes(substring);
      console.log(
        ok
          ? \`[PASS] \${label} содержит "\${substring}"\`
          : \`[FAIL] \${label}: "\${actual}" не содержит "\${substring}"\`
      );
      return ok;
    }
  };
}

const results = [
  miniExpect(200, "HTTP статус").toEqual(200),
  miniExpect("Авторизация прошла успешно", "Заголовок модалки").toContain("успешно"),
  miniExpect("Такого логина или пароля нет", "Баг регистра (ожидаем успех)").toContain("успешно")
];

console.log(\`Итог: \${results.filter(Boolean).length} PASS, \${results.filter((r) => !r).length} FAIL\`);`
    },
    {
        id: "reduce-summary",
        title: "18. .reduce() и сводка прогона автотестов",
        description: "Агрегация статусов passed/failed/skipped, процента прохождения и суммарного времени",
        code: `const specResults = [
  { spec: "docs_smoke.cy.js", status: "passed", durationMs: 12000 },
  { spec: "ts_example.cy.ts", status: "passed", durationMs: 4100 },
  { spec: "tutorial_basics.cy.js", status: "passed", durationMs: 8500 },
  { spec: "lesson_locators.cy.js", status: "failed", durationMs: 14200 },
  { spec: "practice_skip_1", status: "skipped", durationMs: 0 },
  { spec: "practice_real_world.cy.js", status: "passed", durationMs: 9300 }
];

// Собираем сводку за один проход через .reduce()
const summary = specResults.reduce(
  (acc, item) => {
    acc[item.status] += 1;
    acc.totalDurationMs += item.durationMs;
    return acc;
  },
  { passed: 0, failed: 0, skipped: 0, totalDurationMs: 0 }
);

const executed = summary.passed + summary.failed;
const passRate = executed > 0 ? Math.round((summary.passed / executed) * 100) : 0;
const totalSec = (summary.totalDurationMs / 1000).toFixed(1);

console.log("Сводка прогона:", summary);
console.log(\`Выполнено: \${executed} (пропущено: \${summary.skipped})\`);
console.log(\`Pass rate: \${passRate}%\`);
console.log(\`Общее время: \${totalSec} с\`);`
    }
);

// === Модуль 10: API-тестирование, контракты JSON Schema, cy.task() и отчёты ===
window.COURSE_MODULES.push({
    id: "10-api-reports",
    number: "10",
    title: "API-тестирование, контракты JSON Schema, cy.task() и отчёты",
    subtitle: "Цепочки cy.request(), контрактная валидация, задачи Node.js (cy.task) и публикация Allure / Mochawesome в CI",
    readingTime: "15 мин",
    html: `
<h2>1. API-тестирование и цепочки <code>cy.request()</code></h2>
<p>Cypress отлично подходит не только для кликов по UI, но и для быстрых API-проверок. Команда <code>cy.request()</code> выполняет HTTP-запросы напрямую из среды Node.js (минуя CORS-ограничения браузера), поэтому её удобно использовать для <strong>подготовки данных</strong>, проверки контрактов и быстрой очистки после теста.</p>
<pre><code class="language-js">// Цепочка API-запросов: создаём сущность → проверяем её → удаляем за собой
cy.request("GET", "https://api.pokemonbattle.me/v2/pokemons?page=1")
  .then((listRes) =&gt; {
    expect(listRes.status).to.eq(200);
    expect(listRes.body.data).to.be.an("array").and.not.be.empty;

    const firstId = listRes.body.data[0].id;
    // Возвращаем следующий запрос прямо в цепочку Cypress
    return cy.request("GET", \`https://api.pokemonbattle.me/v2/pokemons/\${firstId}\`);
  })
  .then((detailRes) =&gt; {
    expect(detailRes.status).to.eq(200);
    expect(detailRes.body).to.include.keys("id", "name");
  });</code></pre>

<div class="callout tip">
  <strong>Совет по скорости:</strong> если в UI-тесте нужно проверить только страницу заказа, не кликайте регистрацию и наполнение корзины руками — подготовьте состояние через <code>cy.request()</code> в <code>beforeEach</code> или внутри <code>cy.session()</code>.
</div>

<h2>2. Контрактные проверки и JSON Schema</h2>
<p>Одной проверки <code>status === 200</code> недостаточно: бэкенд может неожиданно переименовать поле <code>email</code> в <code>userEmail</code> или вернуть число строкой <code>"42"</code>. <strong>JSON Schema</strong> формально описывает структуру, обязательные поля (<code>required</code>) и типы данных ответа API.</p>
<pre><code class="language-js">// Описание контракта ответа /api/v2/profile
const profileSchema = {
  type: "object",
  required: ["id", "email", "isActive"],
  properties: {
    id: { type: "number" },
    email: { type: "string", format: "email" },
    isActive: { type: "boolean" }
  },
  additionalProperties: false
};

// Компактная проверка схемы внутри теста (в проектах подключают Ajv: npm i -D ajv)
function assertMatchesSchema(payload, schema) {
  schema.required.forEach((field) =&gt; {
    expect(payload, \`Поле "\${field}" должно присутствовать\`).to.have.property(field);
  });
  Object.entries(schema.properties).forEach(([field, rule]) =&gt; {
    expect(typeof payload[field], \`Тип поля "\${field}"\`).to.eq(rule.type);
  });
}

cy.request("/api/v2/profile").then(({ status, body }) =&gt; {
  expect(status).to.eq(200);
  assertMatchesSchema(body, profileSchema);
});</code></pre>

<h2>3. Мост в Node.js: <code>cy.task()</code> в <code>cypress.config.js</code></h2>
<p>Браузерный код теста не имеет доступа к базе данных, файловой системе за пределами <code>cy.readFile()</code> или сторонним SDK. Для таких операций регистрируют обработчик в <code>setupNodeEvents(on, config)</code> и вызывают его из теста через <code>cy.task('имяЗадачи', аргумент)</code>:</p>
<pre><code class="language-js">// new_cypress/cypress.config.js
const { defineConfig } = require("cypress");
const fs = require("fs");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on("task", {
        logMessage(text) {
          console.log("[CY TASK]", text);
          return null; // задача обязана вернуть сериализуемое значение или null
        },
        readJsonIfExists(filePath) {
          return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf8")) : null;
        },
      });
      return config;
    },
  },
});

// Вызов из теста (*.cy.js):
cy.task("logMessage", "Подготовили тестовые данные в Node.js");</code></pre>

<div class="callout warn">
  <strong>Правило <code>cy.task()</code>:</strong> задача всегда должна возвращать значение (хотя бы <code>null</code>), иначе Cypress завершает тест с ошибкой. Именно внутри <code>setupNodeEvents</code> безопасно использовать обычный <code>async / await</code> и запросы к тестовой БД.
</div>

<h2>4. Отчёты о прогонах: Mochawesome и Allure в GitHub Actions</h2>
<p>Консольного вывода достаточно локально, но команде и менеджменту нужны наглядные HTML-отчёты с графиками, длительностью шагов и скриншотами упавших тестов. Два самых популярных варианта:</p>
<table>
  <thead>
    <tr><th>Инструмент</th><th>Сильные стороны</th><th>Когда выбирать</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mochawesome</strong> (<code>cypress-mochawesome-reporter</code>)</td><td>Лёгкая настройка за 5 минут, один автономный HTML-файл со встроенными скриншотами.</td><td>Небольшие и средние команды, быстрый артефакт в CI.</td></tr>
    <tr><td><strong>Allure Report</strong> (<code>@shelex/cypress-allure-plugin</code> / <code>allure-cypress</code>)</td><td>История прогонов, категории падений, теги/эпики, шаги, вложения видео/скриншотов.</td><td>Крупные проекты с регрессом и отслеживанием динамики флаков.</td></tr>
  </tbody>
</table>

<pre><code class="language-yaml"># Фрагмент GitHub Actions для генерации и сохранения HTML-отчёта
- name: Run Cypress tests with Mochawesome reporter
  working-directory: new_cypress
  run: npx cypress run --reporter cypress-mochawesome-reporter --spec "cypress/e2e/tutorial_basics.cy.js"

- name: Upload HTML test report
  if: always()
  uses: actions/upload-artifact@v4
  with:
    name: cypress-html-report
    path: new_cypress/cypress/reports/html</code></pre>

<p>Обратите внимание на условие <code>if: always()</code>: отчёт нужно загружать в артефакты CI <strong>всегда</strong>, включая прогоны с упавшими тестами — именно тогда он нужнее всего.</p>
`
});

window.COURSE_QUIZZES["10-api-reports"] = [
    {
        question: "Зачем использовать cy.task() в связке с setupNodeEvents в cypress.config.js?",
        options: [
            "Чтобы ускорить CSS-анимации в браузере",
            "Чтобы выполнять код в Node.js (работа с БД, файловой системой, async/await утилитами) и передавать результат в тест",
            "Чтобы обходить baseUrl при каждом cy.visit()",
            "Чтобы заменить assertions .should()"
        ],
        correctIndex: 1,
        explanation: "Тест выполняется в браузере, а cy.task() служит безопасным мостом в процесс Node.js для работы с БД, файлами и секретами."
    },
    {
        question: "Что произойдёт, если обработчик в on('task', { myTask() {} }) ничего не вернёт (вернёт undefined)?",
        options: [
            "Cypress проигнорирует возвращаемое значение и продолжит тест",
            "Cypress выдаст ошибку: задача обязана вернуть сериализуемое значение или null",
            "Тест автоматически перезапустится в Chrome",
            "Создастся файл cypress.env.json"
        ],
        correctIndex: 1,
        explanation: "Контракт cy.task() требует явного возврата значения (даже null) или Promise, разрешающегося в не-undefined значение."
    },
    {
        question: "Какую проблему решает проверка ответа API по JSON Schema (сверх проверки status === 200)?",
        options: [
            "Ускоряет рендер HTML-страницы",
            "Ловит скрытые поломки контракта: переименованные, пропавшие или сменившие тип поля ответа",
            "Отключает CORS в браузере",
            "Автоматически генерирует локаторы data-qa"
        ],
        correctIndex: 1,
        explanation: "Сервер может вернуть 200 OK с битой структурой или неверным типом поля; JSON Schema проверяет обязательные ключи и типы данных."
    },
    {
        question: "Почему шаг upload-artifact для HTML-отчёта (Mochawesome / Allure) в CI обычно помечают условием if: always()?",
        options: [
            "Чтобы отчёт создавался только когда все тесты зелёные",
            "Чтобы отчёт загружался и при успешных, и при упавших прогонах для разбора причин падения",
            "Чтобы пропустить установку зависимостей npm ci",
            "Чтобы удалить скриншоты после сборки"
        ],
        correctIndex: 1,
        explanation: "if: always() гарантирует публикацию артефакта отчёта независимо от того, завершился ли шаг запуска тестов с кодом 0 или ошибкой."
    }
];

window.COURSE_EXAM.push(
    {
        moduleId: "10-api-reports",
        moduleLabel: "10. API, контракты и отчёты",
        question: "Какое обязательное правило нужно соблюдать при написании обработчика cy.task() в setupNodeEvents?",
        options: [
            "Он обязан запускать второй браузер Chrome",
            "Он обязан возвращать сериализуемое значение или null (не undefined)",
            "Его можно вызывать только внутри afterEach()",
            "Внутри него запрещено использовать async/await"
        ],
        correctIndex: 1,
        explanation: "Cypress отклоняет задачу с ошибкой, если она возвращает undefined; для side-effect задач возвращают null."
    },
    {
        moduleId: "10-api-reports",
        moduleLabel: "10. API, контракты и отчёты",
        question: "В чём ключевое отличие Allure Report от простого HTML-отчёта Mochawesome?",
        options: [
            "Allure умеет работать только без CI/CD",
            "Allure даёт историю прогонов, категоризацию ошибок, шаги/теги и аналитику флаков в динамике",
            "Mochawesome нельзя открывать в браузере",
            "Allure заменяет собой команду cy.intercept()"
        ],
        correctIndex: 1,
        explanation: "Mochawesome прост для одного автономного HTML-отчёта, а Allure ориентирован на историю запусков, тренды качества и разбор флаков."
    }
);

window.COURSE_GLOSSARY.push(
    {
        term: "cy.task()",
        category: "Pro QA",
        definition: "Команда Cypress для вызова Node.js-функции, зарегистрированной в setupNodeEvents (cypress.config.js): доступ к БД, файловой системе, генерации тестовых данных.",
        example: "cy.task('logMessage', 'seed done');"
    },
    {
        term: "JSON Schema",
        category: "API и контракты",
        definition: "Формальный стандарт описания структуры JSON-ответа API: обязательные поля (required), допустимые типы данных и ограничения значений.",
        example: "{ type: 'object', required: ['id', 'email'], properties: { id: { type: 'number' } } }"
    }
);

// === Модуль 11: Playwright vs Cypress ===
window.COURSE_MODULES.push({
    id: "11-playwright-vs-cypress",
    number: "11",
    title: "Playwright vs Cypress: осознанный выбор инструмента",
    subtitle: "Сравнение архитектуры, вкладок, iframe, сети, скорости и матрица принятия решений в реальных командах",
    readingTime: "10 мин",
    html: `
<h2>1. Два лидера современного E2E-тестирования</h2>
<p>И <strong>Cypress</strong>, и <strong>Playwright</strong> — отличные инструменты нового поколения, которые вытеснили классический Selenium во многих веб-проектах. Главное различие — в <strong>архитектуре</strong>: Cypress запускается внутри самого браузера рядом с приложением, а Playwright управляет браузерами снаружи по протоколу Chrome DevTools Protocol (CDP) / WebSocket.</p>

<h2>2. Сравнение по ключевым критериям</h2>
<table>
  <thead>
    <tr>
      <th>Критерий</th>
      <th>Cypress</th>
      <th>Playwright</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Архитектура</strong></td>
      <td>Внутри браузера (в одном цикле событий с сайтом)</td>
      <td>Внешний процесс поверх CDP / WebSocket (Node, Python, Java, .NET)</td>
    </tr>
    <tr>
      <td><strong>Несколько вкладок и окон</strong></td>
      <td>Только 1 вкладка (нужен <code>removeAttr('target')</code>)</td>
      <td>Нативная поддержка нескольких вкладок, контекстов и popup-окон</td>
    </tr>
    <tr>
      <td><strong><code>&lt;iframe&gt;</code> и Shadow DOM</strong></td>
      <td>Shadow DOM поддерживается; для <code>&lt;iframe&gt;</code> нужны обходные хэлперы</td>
      <td>Удобный встроенный API <code>frameLocator()</code> и прозрачный Shadow DOM</td>
    </tr>
    <tr>
      <td><strong>Автоожидания (Auto-wait)</strong></td>
      <td>Command Queue + Retry-ability на запросах и <code>.should()</code></td>
      <td>Web-first assertions и auto-wait на каждом действии с обычным <code>async / await</code></td>
    </tr>
    <tr>
      <td><strong>Перехват сети (Stubbing)</strong></td>
      <td>Очень удобный <code>cy.intercept()</code> + <code>cy.wait('@alias')</code></td>
      <td>Гибкий <code>page.route()</code> с полным контролем запросов и ответов</td>
    </tr>
    <tr>
      <td><strong>Браузеры и параллелизм</strong></td>
      <td>Chrome, Edge, Firefox, Electron; параллелизм нативно через Cloud или плагины</td>
      <td>Chromium, Firefox, WebKit (Safari); бесплатный локальный шардинг и workers</td>
    </tr>
    <tr>
      <td><strong>Порог входа и DX</strong></td>
      <td>Очень дружелюбный Test Runner с Time Travel «из коробки»</td>
      <td>Естественный <code>async / await</code>, мощный Trace Viewer и codegen</td>
    </tr>
    <tr>
      <td><strong>Языки разработки</strong></td>
      <td>Только JavaScript / TypeScript</td>
      <td>TypeScript / JS, Python, Java, C#</td>
    </tr>
  </tbody>
</table>

<h2>3. Матрица решений: что выбрать для вашего проекта?</h2>
<table>
  <thead>
    <tr>
      <th>Сценарий</th>
      <th>Рекомендация</th>
      <th>Почему</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>SPA на React/Vue/Angular, фронтенд-команда на JS/TS, нужен наглядный UI для отладки</td>
      <td><strong>Cypress</strong></td>
      <td>Минимальный порог входа, Time Travel, прямой доступ к состоянию приложения и <code>cy.intercept()</code>.</td>
    </tr>
    <tr>
      <td>Сложные сценарии с несколькими вкладками, OAuth-попапами, payment <code>&lt;iframe&gt;</code> и WebKit/Safari</td>
      <td><strong>Playwright</strong></td>
      <td>Нет архитектурных ограничений одной вкладки и встроенная поддержка WebKit и <code>frameLocator()</code>.</td>
    </tr>
    <tr>
      <td>Большой регресс на сотни E2E-тестов с бесплатным параллельным CI</td>
      <td><strong>Playwright</strong></td>
      <td>Встроенный runner с <code>workers</code> и <code>--shard</code> ускоряет CI без платных облачных сервисов.</td>
    </tr>
    <tr>
      <td>Обучение с нуля или перенос существующего набора Cypress</td>
      <td><strong>Оба подхода</strong></td>
      <td>Базовые навыки (AAA, устойчивые локаторы <code>data-qa</code>, стабы, CI/CD) на 80% переносятся между инструментами!</td>
    </tr>
  </tbody>
</table>

<div class="callout tip">
  <strong>Главный вывод курса:</strong> не выбирайте инструмент «по моде». В QA ценится не знание одного фреймворка, а понимание <em>принципов</em>: изоляция тестов, надёжные локаторы <code>data-qa</code>, синхронизация по событиям сети вместо <code>wait(5000)</code>, безопасность секретов и чистый CI/CD. Освоив это в Cypress, перейти на Playwright при необходимости вы сможете за несколько дней.
</div>
`
});

window.COURSE_QUIZZES["11-playwright-vs-cypress"] = [
    {
        question: "В чём ключевое архитектурное отличие Playwright от Cypress?",
        options: [
            "Playwright работает только в Internet Explorer",
            "Cypress работает внутри цикла событий браузера, а Playwright управляет браузерами снаружи по протоколу CDP/WebSocket",
            "Playwright не умеет перехватывать сетевые запросы",
            "Cypress поддерживает Python и Java"
        ],
        correctIndex: 1,
        explanation: "Внешний протокол управления позволяет Playwright нативно работать с несколькими вкладками, браузерными контекстами, WebKit и несколькими языками программирования."
    },
    {
        question: "В каком сценарии Playwright имеет явное архитектурное преимущество над Cypress?",
        options: [
            "Простая форма авторизации на одном домене",
            "Тестирование нескольких вкладок/popup-окон, вложенных payment-iframe и Safari (WebKit) с бесплатным параллелизмом в CI",
            "Проверка JSON-файла в node_modules",
            "Написание unit-теста чистой математической функции"
        ],
        correctIndex: 1,
        explanation: "Мультивкладочность, frameLocator(), WebKit и встроенный шардинг/воркеры — сильные стороны Playwright."
    },
    {
        question: "Что из перечисленного почти полностью переносится между Cypress и Playwright?",
        options: [
            "Точный синтаксис вызова cy.origin()",
            "Инженерные принципы: паттерн AAA, изоляция тестов, локаторы data-qa, стабы сети и безопасная работа с секретами в CI",
            "Файл cypress.config.js без изменений",
            "Метод removeAttr('target') для всех вкладок"
        ],
        correctIndex: 1,
        explanation: "Фундаментальные практики автоматизации одинаковы для обоих инструментов; различается в основном синтаксис API (Command Queue vs async/await)."
    }
];

window.COURSE_EXAM.push(
    {
        moduleId: "11-playwright-vs-cypress",
        moduleLabel: "11. Playwright vs Cypress",
        question: "Почему Playwright, в отличие от Cypress, нативно поддерживает работу сразу с несколькими вкладками и popup-окнами?",
        options: [
            "Потому что Playwright отключает JavaScript на странице",
            "Потому что Playwright управляет браузером из внешнего процесса через CDP/WebSocket, а не выполняется внутри одной вкладки",
            "Потому что Playwright автоматически удаляет все атрибуты target='_blank'",
            "Потому что Playwright работает только в Electron"
        ],
        correctIndex: 1,
        explanation: "Управление браузером снаружи даёт полный контроль над контекстами, вкладками и всплывающими окнами."
    },
    {
        moduleId: "11-playwright-vs-cypress",
        moduleLabel: "11. Playwright vs Cypress",
        question: "Какой синтаксис асинхронности используется в тестах Playwright вместо Command Queue и .then() из Cypress?",
        options: [
            "Только синхронные циклы while",
            "Стандартный JavaScript async / await",
            "Специальные комментарии // @wait",
            "Только callbacks внутри window.onload"
        ],
        correctIndex: 1,
        explanation: "Команды Playwright возвращают обычные Promise, поэтому в тестах естественно используется стандартный async / await."
    }
);

window.COURSE_GLOSSARY.push(
    {
        term: "Allure Report",
        category: "Отчёты и CI",
        definition: "Популярный фреймворк визуальных отчётов об автотестах с историей запусков, шагами, тегами, вложениями скриншотов/видео и анализом нестабильных тестов.",
        example: "Публикуется в CI с условием if: always() после прогона Cypress или Playwright."
    },
    {
        term: "Mochawesome",
        category: "Отчёты и CI",
        definition: "Репортер для Mocha/Cypress, который генерирует автономный HTML- и JSON-отчёт по прогону с графиками и встроенными скриншотами упавших тестов.",
        example: "npx cypress run --reporter cypress-mochawesome-reporter"
    },
    {
        term: "E2E (End-to-End)",
        category: "Тестирование",
        definition: "Сквозное тестирование, проверяющее полный путь пользователя через интерфейс, сеть и бэкенд (например, вход -> выбор аватара -> оплата -> 3DS).",
        example: "poke.cy.js проходит весь путь покупки нового аватара тренера."
    },
    {
        term: "Smoke-тест",
        category: "Тестирование",
        definition: "Короткий набор критических проверок, подтверждающих, что приложение или портал вообще запускается и базовые функции работают без критических сбоев.",
        example: "docs_smoke.cy.js проверяет загрузку модулей, симулятор и 0 JS-ошибок."
    },
    {
        term: "Регрессионное тестирование",
        category: "Тестирование",
        definition: "Повторный прогон автотестов после правок кода, чтобы убедиться, что новые изменения не сломали ранее работавший функционал.",
        example: "Запускается автоматически в GitHub Actions на каждый push и PR."
    },
    {
        term: "Пирамида тестирования",
        category: "Тестирование",
        definition: "Принцип баланса: много быстрых unit-тестов в основании, меньше интеграционных/API-тестов в середине и минимум дорогих UI E2E-тестов на вершине.",
        example: "Базовую валидацию проверяем через API/unit, а главные сценарии — через E2E."
    },
    {
        term: "Граничные значения (BVA)",
        category: "Тестирование",
        definition: "Техника тест-дизайна, при которой проверяют значения на границах допустимого диапазона (min-1, min, max, max+1), где чаще всего возникают ошибки.",
        example: "Для CVV длиной 3 символа проверяем 2, 3 и 4 цифры."
    },
    {
        term: "Негативный тест",
        category: "Тестирование",
        definition: "Проверка реакции системы на некорректные данные или ошибочные действия: неверный пароль, email без '@', неверный CVV или ответ сервера 500.",
        example: "cy.get('#messageHeader').should('contain', 'Нужно исправить проблему валидации')"
    },
    {
        term: "Идемпотентность",
        category: "Best Practices",
        definition: "Свойство теста или запроса давать одинаковый результат при многократном запуске без накопления побочных эффектов и зависимости от прошлых прогонов.",
        example: "Чистый тест сам готовит свои данные и закрывает модалку или сбрасывает состояние."
    },
    {
        term: "Изоляция тестов",
        category: "Best Practices",
        definition: "Принцип, по которому каждый it(...) проходит независимо от других и не ломается при запуске в одиночку или в другом порядке.",
        example: "Cypress автоматически очищает cookies/localStorage между тестами."
    },
    {
        term: "baseUrl",
        category: "Конфигурация",
        definition: "Базовый адрес тестируемого приложения в cypress.config.js. Позволяет писать короткий cy.visit('/') и легко переключать стенды (dev/stage/prod).",
        example: "e2e: { baseUrl: 'https://login.qa.studio' }"
    },
    {
        term: "cy.env()",
        category: "Конфигурация",
        definition: "Асинхронный способ чтения переменных окружения и секретов в Cypress 16.5+ (заменил удалённый синхронный Cypress.env()).",
        example: "cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(({ USER_LOGIN }) => ...)"
    },
    {
        term: "cypress.env.json",
        category: "Безопасность",
        definition: "Локальный файл с личными учётными данными и ключами для тестов, который обязательно добавляется в .gitignore и не попадает в репозиторий.",
        example: "{ \"USER_LOGIN\": \"...\", \"USER_PASSWORD\": \"...\" }"
    },
    {
        term: "cy.intercept()",
        category: "Сеть",
        definition: "Команда перехвата HTTP-запросов браузера: позволяет ждать реальный ответ сервера через алиас (@alias) или подменять его моком/стабом (например, 500).",
        example: "cy.intercept('POST', '**/luhn_check').as('luhn')"
    },
    {
        term: "cy.wait('@alias')",
        category: "Сеть",
        definition: "Умное ожидание конкретного перехваченного HTTP-запроса вместо нестабильной жёсткой паузы cy.wait(5000).",
        example: "cy.wait('@luhn').its('response.statusCode').should('eq', 200)"
    },
    {
        term: "cy.request()",
        category: "API и контракты",
        definition: "Выполняет прямой HTTP-запрос из Node.js/Cypress без участия UI — используется для API-тестов, проверки доступности стенда и подготовки данных.",
        example: "cy.request('GET', '/api/health').its('status').should('eq', 200)"
    },
    {
        term: "cy.origin()",
        category: "Архитектура Cypress",
        definition: "Команда для выполнения шагов на другом домене (Cross-Origin) внутри одного теста с учётом политики безопасности браузера.",
        example: "cy.origin('https://auth.example.com', () => { cy.get('#btn').click(); })"
    },
    {
        term: "cy.viewport()",
        category: "Команды Cypress",
        definition: "Меняет размер виртуального окна браузера во время теста для проверки адаптивной вёрстки на десктопе, планшете и телефоне.",
        example: "cy.viewport(375, 812) // мобильный экран"
    },
    {
        term: "cy.wrap()",
        category: "Команды Cypress",
        definition: "Оборачивает обычный JS-объект, массив или элемент в цепочку Cypress, чтобы применять к нему .should(), .its(), .invoke() и .then().",
        example: "cy.wrap({ status: 200 }).its('status').should('eq', 200)"
    },
    {
        term: "cy.its() / cy.invoke()",
        category: "Команды Cypress",
        definition: "its() обращается к свойству объекта/ответа с автоожиданием, а invoke() вызывает метод (например, .text() или .attr()) на субъекте цепочки.",
        example: "cy.get('#messageHeader').invoke('text').should('include', 'успешно')"
    },
    {
        term: "Custom Command",
        category: "Структура теста",
        definition: "Собственная переиспользуемая команда, добавленная через Cypress.Commands.add(...), чтобы не дублировать повторяющиеся шаги в тестах.",
        example: "Cypress.Commands.add('login', (email, pass) => { ... })"
    },
    {
        term: "Selector Playground",
        category: "Cypress UI",
        definition: "Встроенный инструмент Cypress UI (иконка прицела), который подсвечивает элементы на странице и предлагает готовый локатор cy.get('...').",
        example: "Помогает быстро снять селектор перед переносом в JSON-файл локаторов."
    },
    {
        term: "Actionability Checks",
        category: "Архитектура Cypress",
        definition: "Автоматические проверки Cypress перед .click() и .type(): элемент видим, не перекрыт другим слоем, не disabled и не анимируется.",
        example: "Защищает от кликов по невидимым или заблокированным кнопкам."
    },
    {
        term: "CORS / Same-Origin Policy",
        category: "Веб-платформа",
        definition: "Политика безопасности браузера, запрещающая скриптам одного сайта читать DOM и сетевые ответы другого домена (включая чужие iframe).",
        example: "Именно поэтому в офлайн-портале используется макет, а не живой iframe."
    },
    {
        term: "HTTP-статусы (2xx/4xx/5xx)",
        category: "API и контракты",
        definition: "Числовые коды ответа сервера: 200/201 — успех, 400/401/403/404 — ошибка клиента/авторизации, 500/502 — ошибка на стороне сервера.",
        example: "CVV '123' на pokemonbattle возвращает 400 Bad Request."
    },
    {
        term: "REST API",
        category: "API и контракты",
        definition: "Архитектурный стиль взаимодействия клиента и сервера по HTTP-методам GET, POST, PUT, PATCH, DELETE с передачей данных обычно в JSON.",
        example: "POST /v2/payments — создание платежа за аватар."
    },
    {
        term: "JSON",
        category: "Тестовые данные",
        definition: "Текстовый формат обмена данными (пары «ключ: значение», массивы, строки, числа). Используется в API, фикстурах и файлах локаторов.",
        example: "{ \"email\": \"#mail\", \"loginButton\": \"#loginButton\" }"
    },
    {
        term: "Mock (Мок)",
        category: "Сеть",
        definition: "Искусственная замена реальной зависимости или ответа сервера, которая также позволяет проверить, был ли вызван запрос и с какими параметрами.",
        example: "cy.intercept('POST', '/login', { statusCode: 200, body: { ok: true } })"
    },
    {
        term: "Strict equality (===)",
        category: "JavaScript",
        definition: "Строгое сравнение без неявного приведения типов ('1' === 1 -> false). Рекомендуется всегда использовать вместо нестрогого ==.",
        example: "expect(res.status === 200).to.be.true"
    },
    {
        term: "Optional chaining (?.)",
        category: "JavaScript",
        definition: "Безопасное обращение к вложенным свойствам объекта: если промежуточный узел null или undefined, возвращает undefined вместо TypeError.",
        example: "const msg = response?.body?.message || 'Нет ответа'"
    },
    {
        term: "Деструктуризация",
        category: "JavaScript",
        definition: "Короткий синтаксис извлечения нужных полей объекта или элементов массива сразу в переменные.",
        example: "const { status, body } = response;"
    },
    {
        term: "Замыкание (Closure)",
        category: "JavaScript",
        definition: "Функция, которая запоминает переменные внешней области видимости даже после того, как внешняя функция завершилась.",
        example: "Счётчик попыток или фабрика уникальных тестовых email."
    },
    {
        term: "RegExp (Регулярное выражение)",
        category: "JavaScript",
        definition: "Шаблон для поиска, проверки формата и извлечения подстрок (например, числа цены из '6 000 ₽' или проверки ID заказа).",
        example: "/^ORD-\\d{4}$/.test('ORD-1042') // true"
    },
    {
        term: "Cypress.Chainable",
        category: "Язык и типизация",
        definition: "TypeScript-интерфейс в cypress/support/commands.d.ts, описывающий типы цепочек и пользовательских команд Cypress.",
        example: "interface Chainable { logout(): Chainable<void>; }"
    },
    {
        term: "Artifact (Артефакт CI)",
        category: "DevOps / QA",
        definition: "Файлы, сохраняемые GitHub Actions после прогона тестов: скриншоты падений, видео, HTML-отчёты или сборка docs/ для GitHub Pages.",
        example: "actions/upload-artifact@v4 загружает cypress/screenshots при падении."
    },
    {
        term: "Accessibility (a11y)",
        category: "Качество тестов",
        definition: "Доступность интерфейса для пользователей с клавиатуры и скринридеров: :focus-visible, ARIA-роли, контраст, prefers-reduced-motion и focus-trap.",
        example: "role='tablist', aria-selected='true', focus-trap в модалках."
    },
    {
        term: "GitHub Pages",
        category: "DevOps / QA",
        definition: "Бесплатный хостинг статических сайтов прямо из репозитория GitHub. Наш портал docs/ полностью автономен и готов к публикации через workflow pages.yml.",
        example: "Settings -> Pages -> Source: GitHub Actions"
    },
    {
        term: "Git / Pull Request",
        category: "DevOps / QA",
        definition: "Система контроля версий (Git) хранит историю кода и ветки; Pull Request (PR) — запрос на ревью и слияние изменений с автоматическим запуском CI-проверок.",
        example: "git commit -m 'Add test' && git push origin main"
    },
    {
        term: "Merge Conflict",
        category: "DevOps / QA",
        definition: "Ситуация, когда Git не может автоматически объединить две ветки, потому что одни и те же строки файла изменены по-разному. Решается вручную с последующим коммитом.",
        example: "Маркеры <<<<<<<, =======, >>>>>>> в редакторе"
    },
    {
        term: "HTTP-методы (GET/POST/PUT/DELETE)",
        category: "API и контракты",
        definition: "Основные действия REST API: GET — получить данные, POST — создать, PUT/PATCH — полностью или частично обновить, DELETE — удалить ресурс.",
        example: "cy.request('POST', '/api/login', { email, password })"
    },
    {
        term: "DevTools (F12)",
        category: "Веб-платформа",
        definition: "Встроенные инструменты разработчика в браузере: Elements (HTML и CSS для локаторов), Console (ошибки JS), Network (HTTP-запросы), Application (cookies/localStorage).",
        example: "Нажмите F12 -> вкладка Network -> фильтр Fetch/XHR"
    },
    {
        term: "XPath",
        category: "Локаторы",
        definition: "Язык запросов к узлам XML/HTML-дерева. Мощнее CSS-селекторов (умеет идти вверх по родителю и искать по тексту), но обычно длиннее и хуже читается.",
        example: "//button[text()='Войти']"
    },
    {
        term: "Cookie / LocalStorage",
        category: "Веб-платформа",
        definition: "Механизмы хранения данных в браузере: cookies часто хранят сессию авторизации и уходят с запросами на сервер, localStorage хранит настройки/прогресс локально.",
        example: "localStorage.getItem('cypress_qa_kit_theme')"
    },
    {
        term: "Severity vs Priority",
        category: "Тестирование",
        definition: "Severity — техническая серьёзность бага (краш, потеря данных), Priority — бизнес-срочность исправления (когда чинить в первую очередь).",
        example: "Опечатка в логотипе на главной: Low Severity, но High Priority."
    },
    {
        term: "Test Case / Checklist",
        category: "Тестирование",
        definition: "Test Case — подробное описание проверки (предусловие, шаги, ожидаемый результат). Checklist — компактный список проверок без избыточных деталей.",
        example: "6 сценариев login.qa.studio — классический мини-чеклист."
    }
);

window.COURSE_READINESS = [
    {
        pillar: "testing-http",
        pillarLabel: "Логика тестирования",
        recommendedModule: "02-theory",
        question: "Вы тестируете кнопку «Войти» с правильным логином и паролем. Как понять, что тест прошёл успешно?",
        options: [
            "Проверку, что появилось сообщение об успешном входе",
            "Нажать кнопку и сразу закрыть браузер",
            "Подождать 10 секунд без проверок",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 0,
        explanation: "Любой тест состоит из действия и проверки ожидаемого результата — иначе он ничего не подтверждает."
    },
    {
        pillar: "testing-http",
        pillarLabel: "Логика тестирования",
        recommendedModule: "02-theory",
        question: "Поле на сайте принимает ровно 3 цифры (например, код CVV). Что полезно проверить кроме правильного кода 125?",
        options: [
            "Ввести 125 три раза подряд",
            "Только поменять цвет экрана",
            "Пустое поле, 2 цифры и 4 цифры (границы)",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 2,
        explanation: "Ошибки чаще всего прячутся на границах (меньше/больше нормы) и при пустых полях."
    },
    {
        pillar: "testing-http",
        pillarLabel: "Логика тестирования",
        recommendedModule: "10-api-reports",
        question: "На сайте после нажатия «Оплатить» появилась надпись «Неверные данные карты» (код ответа 400). Что это значит простыми словами?",
        options: [
            "Оплата точно списалась",
            "В отправленных данных формы есть ошибка",
            "Сломался монитор",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 1,
        explanation: "Коды 4xx (например, 400) говорят о проблеме в данных запроса со стороны пользователя/формы."
    },
    {
        pillar: "dom-locators",
        pillarLabel: "Браузер и страница",
        recommendedModule: "02-theory",
        question: "Как тестировщик обычно открывает код страницы (HTML) и вкладку сети прямо в браузере?",
        options: [
            "Делает скриншот экрана",
            "Переустанавливает браузер",
            "Нажимает F12 (DevTools / «Исследовать элемент»)",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 2,
        explanation: "DevTools (F12) показывает элементы страницы (для локаторов) и запросы к серверу во вкладке Network."
    },
    {
        pillar: "dom-locators",
        pillarLabel: "Браузер и страница",
        recommendedModule: "04-commands",
        question: "Зачем кнопке на странице дают уникальное имя вроде id=\"login\"?",
        options: [
            "Чтобы текст на кнопке стал жирнее",
            "Чтобы автотест мог точно найти именно эту кнопку",
            "Чтобы кнопка быстрее загружалась",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 1,
        explanation: "По уникальному id (#login) автотест безошибочно находит нужный элемент на странице."
    },
    {
        pillar: "dom-locators",
        pillarLabel: "Браузер и страница",
        recommendedModule: "04-commands",
        question: "Кнопка «Войти» на странице есть, но она серая (неактивна), пока не введён пароль. Может ли автотест нажать её?",
        options: [
            "Да, автотест нажимает всё подряд",
            "Нет — сначала нужно ввести пароль, чтобы кнопка стала активной",
            "Да, если нажать клавишу Escape",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 1,
        explanation: "Cypress ведёт себя как реальный пользователь: перед кликом проверяет, что элемент видим и не заблокирован."
    },
    {
        pillar: "js-basics",
        pillarLabel: "Основы кода (JS)",
        recommendedModule: "01-js",
        question: "Что такое переменная в программировании простыми словами?",
        options: [
            "Именованная «коробка», в которой хранится значение (логин, число, текст)",
            "Скриншот ошибки",
            "Настройка скорости интернета",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 0,
        explanation: "Переменная хранит данные под понятным именем, чтобы обращаться к ним в коде много раз."
    },
    {
        pillar: "js-basics",
        pillarLabel: "Основы кода (JS)",
        recommendedModule: "01-js",
        question: "В списке ['яблоко', 'груша', 'банан'] какой номер у первого элемента ('яблоко') в JavaScript?",
        options: [
            "1",
            "0",
            "3",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 1,
        explanation: "В JavaScript (и большинстве языков) счёт в списках-массивах начинается с нуля: 0, 1, 2."
    },
    {
        pillar: "js-basics",
        pillarLabel: "Основы кода (JS)",
        recommendedModule: "01-js",
        question: "Одинаковы ли для JavaScript строка '5' (в кавычках) и число 5 при строгом сравнении === ?",
        options: [
            "Да, это одно и то же",
            "Будет синтаксическая ошибка",
            "Нет — одно это текст, другое это число",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 2,
        explanation: "Строгое сравнение === учитывает тип данных: '5' === 5 вернёт false."
    },
    {
        pillar: "env-tools",
        pillarLabel: "Терминал и безопасность",
        recommendedModule: "03-setup-ui",
        question: "Для чего тестировщику нужен терминал (командная строка)?",
        options: [
            "Только для редактирования картинок",
            "Чтобы запускать команды, устанавливать пакеты и прогонять автотесты",
            "Чтобы менять обои рабочего стола",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 1,
        explanation: "Через терминал устанавливают зависимости (npm install) и запускают Cypress локально и в CI."
    },
    {
        pillar: "env-tools",
        pillarLabel: "Терминал и безопасность",
        recommendedModule: "03-setup-ui",
        question: "Можно ли выкладывать свой настоящий пароль в открытый репозиторий GitHub?",
        options: [
            "Нет — пароли хранят локально в файле, скрытом от git",
            "Да, если написать его в комментарии",
            "Да, если файл называется test.js",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 0,
        explanation: "Личные пароли и ключи нельзя коммитить: локально их держат в cypress.env.json (в .gitignore)."
    },
    {
        pillar: "env-tools",
        pillarLabel: "Терминал и безопасность",
        recommendedModule: "03-setup-ui",
        question: "Что чаще всего делают, если после клонирования проекта Cypress ещё не установлен?",
        options: [
            "Переписывают тесты вручную в блокноте",
            "Удаляют папку docs/",
            "Открывают папку с package.json и ставят зависимости командой npm install",
            "Не знаю — хочу изучить"
        ],
        correctIndex: 2,
        explanation: "npm install скачивает всё, что указано в package.json (включая Cypress), чтобы проект заработал локально."
    }
];
