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
    <tr><td><code>npm run cy:run:tutorial</code></td><td><code>tutorial_basics.cy.js</code></td><td>Для обучения и самопроверки практических заданий (все 4 теста зелёные).</td></tr>
    <tr><td><code>npm run cy:run</code> / <code>cy:run:login</code></td><td><code>lesson_locators.cy.js</code></td><td>Основной набор для <code>login.qa.studio</code> (5 проходят, 6-й ловит баг сайта).</td></tr>
    <tr><td><code>npm run cy:run:data</code></td><td><code>lesson_data.cy.js</code></td><td>Те же 6 кейсов с данными из <code>default_data.json</code>.</td></tr>
    <tr><td><code>npm run cy:run:lessons</code></td><td>Все файлы <code>lesson*.cy.js</code></td><td>Массовый прогон уроков без <code>skelet.cy.js</code> и <code>poke.cy.js</code>.</td></tr>
    <tr><td><code>npm run cy:run:poke</code></td><td><code>poke.cy.js</code></td><td>Сквозная покупка аватара на <code>pokemonbattle.ru</code> (нужны креды).</td></tr>
  </tbody>
</table>

<div class="callout warn">
  <strong>Не запускайте <code>npx cypress run</code> без <code>--spec</code>!</strong><br>
  Без фильтра Cypress попытается выполнить все файлы <code>*.cy.js</code>, включая пустой шаблон <code>skelet.cy.js</code> с адресом <code>'ДОМЕН'</code>, который сразу упадёт. Дополнительные флаги передаются через <code>--</code>, например: <code>npm run cy:run:login -- --headed</code>.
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
  },
});</code></pre>

<img src="../new_cypress/static/baseUrl.png" alt="Настройка baseUrl в cypress.config.js" class="guide-img">

<ul>
  <li><code>baseUrl</code> — базовый URL сайта. Позволяет писать короткий вызов <code>cy.visit('/')</code> и переключать стенды в одном месте.</li>
  <li><code>viewportWidth</code> и <code>viewportHeight</code> — виртуальное разрешение экрана браузера (<code>1920x1080</code>). Для одного мобильного теста можно локально вызвать <code>cy.viewport('iphone-x')</code>.</li>
  <li><code>blockHosts</code> — блокировка сторонних доменов вроде счётчиков аналитики (<code>*mc.yandex.ru</code>), чтобы они не замедляли тесты.</li>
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

<img src="../new_cypress/static/Cypress_UI.png" alt="Интерфейс Cypress UI Test Runner" class="guide-img">

<ul>
  <li><strong>Command Log (слева):</strong> дерево <code>describe</code> → <code>it</code> → шаги (<code>VISIT</code>, <code>GET</code>, <code>TYPE</code>, <code>CLICK</code>, <code>ASSERT</code>) и перехваченные запросы.</li>
  <li><strong>Time Travel (машина времени):</strong> кликните на любой шаг в Command Log, чтобы увидеть DOM-снимок страницы ровно в момент выполнения команды (с состояниями <em>Before</em> и <em>After</em> для клика).</li>
  <li><strong>Selector Playground (иконка прицела):</strong> позволяет кликнуть по элементу на сайте справа и сразу скопировать готовый <code>cy.get('...')</code>.</li>
  <li><strong>Viewport и масштаб:</strong> сверху видно размер виртуального экрана (<code>1920x1080</code>) и коэффициент масштабирования под ваше окно.</li>
  <li><strong>DevTools и <code>cy.log()</code>:</strong> нажмите <code>F12</code> внутри окна Cypress — клик по команде в логе выведет в консоль DevTools найденный DOM-элемент или тело сетевого запроса. Свои подсказки выводите через <code>cy.log('текст')</code>, а пароли скрывайте через <code>{ log: false }</code>.</li>
</ul>

<p>Для отчётности и CI/CD используется консольный прогон <code>cypress run</code>:</p>
<img src="../new_cypress/static/Cypress_cli.png" alt="Вывод Cypress в терминале при запуске cypress run" class="guide-img">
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

<img src="../new_cypress/static/hooks.png" alt="Хуки beforeEach и afterEach в lesson_locators.cy.js" class="guide-img">
<img src="../new_cypress/static/locators.png" alt="Локаторы в JSON-файлах" class="guide-img">
<img src="../new_cypress/static/user_data.png" alt="Тестовые данные в default_data.json" class="guide-img">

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
        title: "Живой пример и 5 практических заданий",
        subtitle: "Разбор учебного теста tutorial_basics.cy.js и 5 пошаговых задач для самостоятельной практики в проекте",
        readingTime: "20 мин",
        html: `
<h2>1. Разбор учебного теста tutorial_basics.cy.js</h2>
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

<h2>2. Пять практических заданий</h2>
<p>Выполняйте задачи по порядку и проверяйте себя командой <code>npm run cy:run:tutorial</code> (или указанной командой самопроверки) после каждого шага.</p>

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

<pre><code class="language-bash"># .github/workflows/e2e.yml (фрагмент конфигурации CI)
jobs:
  cypress-e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: new_cypress/.node-version
      - name: Install dependencies
        working-directory: new_cypress
        run: npm ci
      - name: Run green tutorial suite
        working-directory: new_cypress
        run: npm run cy:run:tutorial
      - name: Run Pokemon E2E with CI secrets
        working-directory: new_cypress
        env:
          CYPRESS_USER_LOGIN: \${{ secrets.CYPRESS_USER_LOGIN }}
          CYPRESS_USER_PASSWORD: \${{ secrets.CYPRESS_USER_PASSWORD }}
        run: npm run cy:run:poke
      - name: Upload failure screenshots
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: cypress-screenshots
          path: new_cypress/cypress/screenshots</code></pre>

<ul>
  <li><strong>Коды возврата (Exit codes):</strong> если все тесты прошли, Cypress завершается с кодом <code>0</code> (пайплайн зелёный); при любом падении возвращает ненулевой код (например, <code>1</code>), блокируя мерж сломанного кода.</li>
  <li><strong>Артефакты при падении (<code>if: failure()</code>):</strong> скриншоты и видео прикрепляются к сборке CI, чтобы баг можно было расследовать без воспроизведения вручную.</li>
</ul>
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
