window.COURSE_MODULES = window.COURSE_MODULES || [];
window.COURSE_QUIZZES = window.COURSE_QUIZZES || {};
window.JS_PRESETS = window.JS_PRESETS || [];

window.COURSE_MODULES.push(
  {
    id: "00-overview",
    number: "00",
    title: "Старт и карта курса",
    subtitle: "Маршрут обучения с нуля, быстрый запуск в Windows PowerShell и навигация по файлам репозитория.",
    readingTime: "5 мин",
    html: `
<h2>О курсе «UI-автотесты на JavaScript и Cypress с нуля»</h2>
<div class="hero-card">
  <img src="assets/hero_banner.jpg" alt="Интерактивный портал автотестов на JavaScript и Cypress" class="hero-banner-img">
  <div class="hero-overlay">
    <div class="hero-kicker">Офлайн-портал · Cypress 16.5.0 · JS &amp; TypeScript</div>
    <h3>От первой переменной до CI/CD и Page Object</h3>
    <p>12 наглядных модулей, живой мини-браузер с инспектором локаторов, 16 автопроверяемых заданий, 18 JS-примеров и именной сертификат.</p>
  </div>
</div>
<div class="stat-strip">
  <div class="stat-tile"><strong>12</strong><span>модулей 00–11</span></div>
  <div class="stat-tile"><strong>16</strong><span>cy.*-заданий</span></div>
  <div class="stat-tile"><strong>22</strong><span>вопроса экзамена</span></div>
  <div class="stat-tile"><strong>68</strong><span>терминов в словаре</span></div>
</div>
<div class="readiness-cta">
  <div class="readiness-cta-text">
    <strong>Не знаете, с чего начать? Пройдите входной тест (3 мин)</strong>
    <span>12 вопросов по 4 направлениям покажут уровень готовности и соберут персональный маршрут.</span>
  </div>
  <div class="readiness-cta-actions">
    <span id="readiness-cta-badge" class="lesson-badge">Не пройден</span>
    <button id="open-readiness-btn" class="btn btn-primary btn-sm" type="button">Пройти диагностику</button>
  </div>
</div>
<div class="route-cards" aria-label="Выбор маршрута обучения">
  <button type="button" class="route-card" data-route-module="01-js">
    <span class="route-kicker">С нуля · 2 мин</span>
    <strong>Я новичок</strong>
    <span>База JS, теория тестирования и первые команды Cypress.</span>
  </button>
  <button type="button" class="route-card" data-route-module="06-practice">
    <span class="route-kicker">Junior · Практика</span>
    <strong>Нужна практика</strong>
    <span>Сразу к 8 задачам, <code>cy.session()</code>, стабам и симулятору.</span>
  </button>
  <button type="button" class="route-card" data-route-module="10-api-reports">
    <span class="route-kicker">Middle · Собес</span>
    <strong>Готовлюсь к интервью</strong>
    <span>API, JSON Schema, <code>cy.task()</code>, отчёты и Playwright vs Cypress.</span>
  </button>
</div>
<div class="callout info">
  <strong>Важно про практику:</strong> симулятор помогает понять механику, но специфику работы QA можно прочувствовать только на своём компьютере. Пройдите <button type="button" class="setup-jump-link" data-route-module="03-setup-ui">интерактивный чек-лист настройки локального окружения →</button> (модуль 03).
</div>
<p>Этот интерактивный учебник построен на реальных файлах этого репозитория. Вы пройдёте путь от базовых конструкций JavaScript и устройства веб-страницы до разбора рабочих тестов для <code>https://login.qa.studio</code> и <code>https://pokemonbattle.ru</code>, Page Object, TypeScript, CI/CD, Best Practices, API-контрактов/отчётов и сравнения Playwright vs Cypress, выполните 8 практических заданий в проекте, 18 JS-примеров и 16 интерактивных <code>cy.*</code>-заданий в симуляторе.</p>

<div class="callout tip">
  <strong>Как пользоваться учебником:</strong> читайте модули по порядку <strong>00 → 11</strong>, запускайте 18 примеров JavaScript прямо во встроенной песочнице (вкладка <strong>JS Песочница</strong> или кнопка <strong>«В песочницу»</strong>), проверяйте себя в <strong>симуляторе очереди Cypress</strong> (16 автопроверяемых <code>cy.*</code>-заданий), учите 68 терминов в <strong>Словаре</strong> (список и 3D-флэш-карточки), проходите квизы и итоговый экзамен на 22 вопроса.
</div>

<h2>Рекомендуемый маршрут обучения</h2>
<ol>
  <li><strong>01. Основы JavaScript для автотестов</strong> — <code>const</code>/<code>let</code>, типы данных, шаблонные строки, объекты и JSON-локаторы, массивы, функции и стрелочные функции, <code>import</code>/<code>require</code>, условия, <code>||</code>, <code>?.</code> и главный подвох <code>cy.get().text()</code>.</li>
  <li><strong>02. Теория тестирования и архитектура Cypress</strong> — пирамида тестирования, HTML, DOM и CSS-селекторы, отличие Cypress от Selenium/Playwright, Command Queue, Retry-ability, AAA и изоляция тестов.</li>
  <li><strong>03. Настройка, конфиги и Cypress UI</strong> — скрипты <code>package.json</code>, настройка <code>cypress.config.js</code>, секреты в <code>cypress.env.json</code> / <code>cy.env()</code>, сброс <code>ELECTRON_RUN_AS_NODE</code> на Windows и интерфейс <code>npm run cy:open</code>.</li>
  <li><strong>04. Команды Cypress и разбор тестов проекта</strong> — шпаргалка команд, эволюция от <code>lesson.cy.js</code> к <code>lesson_data.cy.js</code> и разбор сквозного теста <code>poke.cy.js</code>.</li>
  <li><strong>05. Ограничения Cypress и ошибки новичков</strong> — одна вкладка, <code>cy.origin()</code>, <code>&lt;iframe&gt;</code>, прокси и антивирусы (HTTP <code>499</code> в Chrome + Kaspersky vs Electron), антипаттерны.</li>
  <li><strong>06. Живой пример и 8 практических заданий</strong> — разбор <code>tutorial_basics.cy.js</code>, <code>practice_real_world.cy.js</code> (<code>LoginPage</code>, <code>cy.session()</code>, стаб <code>500</code>, фикстуры), smoke-теста <code>docs_smoke.cy.js</code> и 8 задач с подсказками.</li>
  <li><strong>07. От новичка к Pro QA: сессии, моки, анти-флаки и CI/CD</strong> — <code>cy.session()</code>, JWT/Token-авторизация, стабы <code>cy.intercept</code>, работа с файлами (<code>.selectFile()</code>, <code>cy.readFile()</code>), идемпотентность и GitHub Actions (<code>.github/workflows/cypress.yml</code>).</li>
  <li><strong>08. Углублённый JS и TypeScript для QA</strong> — ES6-классы и Page Object (<code>LoginPage.js</code>), <code>Promise</code>/<code>async-await</code> vs Command Queue, <code>tsconfig.json</code>, <code>commands.d.ts</code> (<code>Cypress.Chainable</code>) и автотест <code>ts_example.cy.ts</code>.</li>
  <li><strong>09. Лучшие практики автоматизации тестирования (Best Practices)</strong> — что автоматизировать, изоляция тестов и AAA, стратегия локаторов <code>data-qa</code>, отказ от жёстких <code>cy.wait</code>, безопасность секретов и работа с флаками.</li>
  <li><strong>10. API-тестирование, контракты JSON Schema, <code>cy.task()</code> и отчёты</strong> — цепочки <code>cy.request()</code>, валидация контрактов JSON Schema, задачи Node.js через <code>cy.task()</code> и публикация отчётов Allure / Mochawesome в CI.</li>
  <li><strong>11. Playwright vs Cypress: осознанный выбор инструмента</strong> — честное сравнение архитектуры, работы с вкладками/iframe, автоожиданий, сети и матрица решений (когда Cypress, Playwright или оба).</li>
</ol>

<h2>Быстрый старт в Windows PowerShell</h2>
<p>Все команды проекта запускаются из папки <code>new_cypress</code>:</p>
<pre><code class="language-bash">cd .\new_cypress</code></pre>

<h3>1. Проверка версии Node.js и установка зависимостей (один раз)</h3>
<pre><code class="language-bash">fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use --install-if-missing
node --version          # ожидается v24.23.0 (из .node-version)
npm install
npx cypress verify      # если бинарник не найден: npx cypress install</code></pre>

<h3>2. Сброс ELECTRON_RUN_AS_NODE в терминале IDE на Windows</h3>
<p>Если вы запускаете команды из встроенного терминала VS Code или другой IDE на базе Electron, перед первым запуском Cypress в текущей сессии сбросьте переменную окружения:</p>
<pre><code class="language-bash">Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue</code></pre>

<h3>3. Основные команды запуска тестов</h3>
<pre><code class="language-bash"># Учебный полностью зелёный тест с подробными комментариями
npm run cy:run:tutorial

# Расширенная практика (Page Object, cy.session, стаб 500, фикстуры + 3 шаблона it.skip)
npm run cy:run:practice

# Пример автотеста на TypeScript (ts_example.cy.ts)
npm run cy:run:ts

# Smoke-проверка интерактивного учебника docs/index.html (docs_smoke.cy.js)
npm run cy:run:docs

# 10 автономных учебных примеров Cypress (examples/*.cy.js)
npm run cy:run:examples

# Локальный мост: запуск настоящего Cypress прямо из интерфейса портала (http://127.0.0.1:4173)
npm run portal

# Статические проверки синтаксиса JS и типов TypeScript (tsc --noEmit)
npm run lint:static
npm run typecheck

# Графический интерфейс Cypress UI (удобно смотреть шаги и Time Travel)
npm run cy:open

# Основной набор с локаторами (5 тестов проходят, 6-й ловит баг сайта с регистром)
npm run cy:run:login

# Набор с тестовыми данными из default_data.json
npm run cy:run:data

# Все учебные спецификации lesson*.cy.js (без skelet.cy.js и poke.cy.js)
npm run cy:run:lessons

# E2E-тест покупки аватара на pokemonbattle.ru (передача секретов через --env или cypress.env.json)
npm run cy:run:poke -- --env USER_LOGIN=your_email@example.com,USER_PASSWORD=your_password</code></pre>

<div class="callout info">
  <strong>Совет по <code>--spec</code>:</strong> пустой шаблон <code>skelet.cy.js</code> исключён из прогона через <code>excludeSpecPattern</code> в <code>new_cypress/cypress.config.js</code>, но лучше всё равно запускать нужные наборы через готовые npm-скрипты (чтобы не смешивать учебные, баговые и E2E-тесты <code>poke.cy.js</code>).
</div>

<h2>Карта файлов проекта (<code>new_cypress/</code>)</h2>
<table>
  <thead>
    <tr>
      <th>Путь</th>
      <th>Назначение</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>new_cypress/package.json</code></td>
      <td>Зависимости (<code>cypress ^16.5.0</code>, <code>typescript ^7.1.2</code>) и npm-скрипты (<code>portal</code>, <code>cy:open</code>, <code>cy:run:examples</code>, <code>cy:run:tutorial</code>, <code>cy:run:ts</code>, <code>cy:run:docs</code>, <code>lint:static</code>, <code>typecheck</code> и др.)</td>
    </tr>
    <tr>
      <td><code>new_cypress/tsconfig.json</code></td>
      <td>Конфигурация TypeScript (<code>strict: true</code>, <code>moduleResolution: "bundler"</code>, <code>types: ["cypress"]</code>, <code>noEmit: true</code>)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress.config.js</code></td>
      <td>Конфигурация Cypress: <code>baseUrl: "https://login.qa.studio"</code>, окно <code>1920x1080</code>, <code>blockHosts</code>, <code>excludeSpecPattern</code></td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/tutorial_basics.cy.js</code></td>
      <td>Учебный полностью проходящий тест с подробными комментариями на русском</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/practice_real_world.cy.js</code></td>
      <td>Расширенная практика: 6 готовых тестов (<code>LoginPage</code>, <code>cy.session()</code>, стаб <code>500</code>, фикстуры) + 3 <code>it.skip</code></td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/lesson_locators.cy.js</code></td>
      <td>6 кейсов проверки авторизации на <code>login.qa.studio</code> с локаторами из JSON</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/lesson_data.cy.js</code></td>
      <td>Те же 6 кейсов, но тестовые данные вынесены в <code>default_data.json</code></td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/poke.cy.js</code></td>
      <td>Сквозной E2E-тест покупки аватара на <code>pokemonbattle.ru</code> (<code>cy.env</code>, <code>cy.intercept</code>, 3DS)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/ts_example.cy.ts</code></td>
      <td>Пример автотеста на TypeScript (<code>interface UserCredentials</code>, типизированный <code>submitLogin</code> и JSON-локаторы)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/docs_smoke.cy.js</code></td>
      <td>Smoke-проверка интерактивного учебника <code>docs/index.html</code> без сетевых запросов</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/e2e/skelet.cy.js</code></td>
      <td>Минимальный шаблон-заготовка для новых тестовых файлов</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/locators/*.json</code></td>
      <td>JSON-словари CSS-селекторов (<code>main_page.json</code>, <code>recovery_password_page.json</code>, <code>result_page.json</code>, <code>pokemon_battle_page.json</code>)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/helpers/*.json</code></td>
      <td>Тестовые данные (<code>default_data.json</code>, <code>pokemon_data.json</code>)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/support/commands.js</code></td>
      <td>Пользовательские команды (<code>Cypress.Commands.add('logout', ...)</code>)</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/support/commands.d.ts</code></td>
      <td>Декларации типов TypeScript (<code>Cypress.Chainable.logout()</code>) для кастомных команд</td>
    </tr>
    <tr>
      <td><code>new_cypress/cypress/support/pages/LoginPage.js</code></td>
      <td>Пример Page Object Model (ES6-класс) для <code>login.qa.studio</code></td>
    </tr>
    <tr>
      <td><code>.github/workflows/cypress.yml</code></td>
      <td>CI/CD workflow GitHub Actions для автозапуска тестов при <code>push</code> / <code>pull_request</code></td>
    </tr>
    <tr>
      <td><code>docs/index.html</code></td>
      <td>Единый офлайн веб-учебник на HTML + CSS + JavaScript (вся документация проекта)</td>
    </tr>
  </tbody>
</table>
`
  },
  {
    id: "01-js",
    number: "01",
    title: "Основы JavaScript для автотестов",
    subtitle: "Переменные, примитивы, шаблонные строки, JSON-объекты, массивы, функции, модули, ?. и очередь команд Cypress.",
    readingTime: "15 мин",
    html: `
<h2>1. Переменные: <code>const</code>, <code>let</code> и почему не <code>var</code></h2>
<figure class="guide-figure">
  <img src="assets/fig_js_memory_queue.svg" alt="Схема: объекты JavaScript, JSON и очередь команд Cypress" class="guide-img">
  <figcaption>Как JSON-локаторы превращаются в объекты JavaScript и почему команды Cypress работают через очередь.</figcaption>
</figure>
<p><strong>Переменная</strong> — это именованная ячейка в памяти, куда можно положить значение (логин, пароль, число, селектор или ответ сервера) и обращаться к нему по имени.</p>
<ul>
  <li><code>const</code> (константа) — значение нельзя переназначить после создания. <strong>Используйте <code>const</code> по умолчанию</strong>.</li>
  <li><code>let</code> — переменную можно перезаписать позже (например, счётчик или временный флаг).</li>
  <li><code>var</code> — устаревшее объявление из старого JS. <strong>Не используйте <code>var</code>!</strong></li>
</ul>

<p>Почему <code>var</code> опасен в современных проектах:</p>
<ul>
  <li>У <code>var</code> нет блочной области видимости <code>{ ... }</code> — переменная из <code>if</code> или цикла «вытекает» наружу.</li>
  <li><code>var</code> позволяет случайно объявить переменную с тем же именем повторно без ошибки.</li>
  <li>Из-за всплытия (<em>hoisting</em>) обращение к <code>var</code> до строки объявления молча возвращает <code>undefined</code>.</li>
</ul>

<pre><code class="language-js">// Хорошо: const для значений, которые не будут переназначены
const baseUrl = 'https://login.qa.studio';
const expectedStatus = 200;

// Хорошо: let, если значение будет меняться
let retryCount = 0;
retryCount = retryCount + 1;

// Плохо: устаревший var
var oldLogin = 'german@dolnikov.ru';</code></pre>

<div class="callout tip">
  <strong>Реальный пример из <code>new_cypress/cypress/e2e/poke.cy.js</code>:</strong>
  <pre><code class="language-js">const login = USER_LOGIN || poke_data.login;
const password = USER_PASSWORD || poke_data.password;</code></pre>
  Важно помнить: <code>const</code> запрещает переназначать саму переменную, но внутренние поля объекта или элементы массива внутри <code>const</code> менять можно.
</div>

<h2>2. Примитивные типы данных и шаблонные строки</h2>
<p>В автотестах чаще всего встречаются 5 примитивных типов данных:</p>

<table>
  <thead>
    <tr>
      <th>Тип</th>
      <th>Что хранит</th>
      <th>Примеры из проекта</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>string</code></td>
      <td>Строка в кавычках (<code>'...'</code> или <code>"..."</code>)</td>
      <td><code>'german@dolnikov.ru'</code>, <code>'Авторизация прошла успешно'</code></td>
    </tr>
    <tr>
      <td><code>number</code></td>
      <td>Целые и дробные числа</td>
      <td><code>200</code>, <code>1920</code>, <code>1080</code>, <code>60</code></td>
    </tr>
    <tr>
      <td><code>boolean</code></td>
      <td>Логическое «истина» или «ложь»</td>
      <td><code>true</code>, <code>false</code></td>
    </tr>
    <tr>
      <td><code>null</code></td>
      <td>Намеренно «пустое» значение</td>
      <td><code>const responseError = null;</code></td>
    </tr>
    <tr>
      <td><code>undefined</code></td>
      <td>Значение не задано или поле отсутствует</td>
      <td>Чтение несуществующего свойства объекта</td>
    </tr>
  </tbody>
</table>

<h3>Шаблонные строки (Template Literals): <code>\`\${}\`</code></h3>
<p>Обратные кавычки <code>\`...\`</code> позволяют вставлять переменные и выражения прямо внутрь строки с помощью конструкции <code>\${...}</code> без неудобного склеивания через <code>+</code>:</p>

<pre><code class="language-js">const userEmail = 'german@dolnikov.ru';
const expectedStatus = 200;

// Склейка через + (громоздко):
const oldMsg = 'Проверяем вход для ' + userEmail + ', статус ' + expectedStatus;

// Шаблонная строка (чисто и удобно):
const newMsg = \`Проверяем вход для \${userEmail}, статус \${expectedStatus}\`;

// Динамический URL для cy.request():
const page = 1;
const apiUrl = \`https://api.pokemonbattle.me/v2/pokemons?page=\${page}\`;</code></pre>

<h2>3. Объекты <code>{ key: value }</code> и связь с JSON-файлами</h2>
<p><strong>Объект</strong> хранит пары <code>ключ: значение</code> внутри фигурных скобок <code>{ ... }</code>. Это идеальный способ сгруппировать настройки, данные пользователя или локаторы страницы.</p>

<pre><code class="language-js">const user = {
  login: 'german@dolnikov.ru',
  age: 30,
  isAdmin: false
};

// Доступ через точку:
console.log(user.login); // 'german@dolnikov.ru'

// Доступ через квадратные скобки (если имя ключа лежит в переменной):
const field = 'login';
console.log(user[field]); // 'german@dolnikov.ru'</code></pre>

<p><strong>JSON</strong> (<em>JavaScript Object Notation</em>) — текстовый формат данных, который выглядит как JS-объект, но с двумя строгими правилами: все ключи и строки пишутся <strong>только в двойных кавычках</strong>, а комментарии и висячие запятые запрещены.</p>
<p>В нашем проекте все локаторы и тестовые данные лежат в JSON-файлах, а Cypress при импорте автоматически превращает их в обычные JS-объекты:</p>

<p>Файл <code>../new_cypress/cypress/locators/main_page.json</code>:</p>
<pre><code class="language-json">{
  "email": "#mail",
  "password": "#pass",
  "login_button": "#loginButton",
  "forgot_pass_btn": "#forgotEmailButton"
}</code></pre>

<p>Файл <code>../new_cypress/cypress/helpers/pokemon_data.json</code>:</p>
<pre><code class="language-json">{
  "url": "https://pokemonbattle.ru",
  "login": "USER_LOGIN",
  "password": "USER_PASSWORD",
  "card_number": "4276000000000009",
  "card_date": "1228",
  "card_csv": "125",
  "card_name": "GERMAN DOLNIKOV",
  "threeds_code": "56456"
}</code></pre>

<p>В файле <code>lesson_data.cy.js</code> обращение к локаторам и данным происходит через точку, как к обычному объекту:</p>
<pre><code class="language-js">cy.get(main_page.email).type(data.login);
cy.get(main_page.password).type(data.password);
cy.get(main_page.login_button).click();</code></pre>
<p>А в <code>poke.cy.js</code> настройки команд Cypress тоже передаются как JS-объект вторым аргументом: <code>.type(password, { log: false })</code> и <code>.type(poke_data.card_number, { delay: 60 })</code>.</p>

<h2>4. Массивы, индексация и <code>.first()</code> в Cypress</h2>
<p><strong>Массив</strong> — упорядоченный список значений в квадратных скобках <code>[ ... ]</code>. Нумерация элементов (индексация) в JavaScript <strong>всегда начинается с <code>0</code></strong>:</p>
<pre><code class="language-js">const envKeys = ['USER_LOGIN', 'USER_PASSWORD'];

console.log(envKeys[0]);     // 'USER_LOGIN'
console.log(envKeys[1]);     // 'USER_PASSWORD'
console.log(envKeys.length); // 2</code></pre>

<p>Массивы в репозитории используются и в <code>cypress.config.js</code> (<code>blockHosts: ["*mc.yandex.ru"]</code>), и в <code>poke.cy.js</code> (<code>cy.env(['USER_LOGIN', 'USER_PASSWORD'])</code>).</p>

<h3>Цепочки Cypress и метод <code>.first()</code></h3>
<p>Когда селектор находит сразу несколько элементов на странице (например, все доступные кнопки покупки в магазине), <code>cy.get(...)</code> возвращает коллекцию элементов. Если вызвать <code>.click()</code> на коллекции из нескольких кнопок, Cypress остановится с ошибкой. Чтобы выбрать первый элемент, вызывают <code>.first()</code> (пример из <code>poke.cy.js</code>):</p>
<pre><code class="language-js">// Находит все .shop__item.available &gt; .shop__button, берёт первый и кликает
cy.get(poke_page.available_avatar_buy).first().click();</code></pre>
<p>Такая последовательная запись <code>команда1().команда2().команда3()</code> называется <strong>цепочкой вызовов</strong> (<em>chaining</em>).</p>

<h2>5. Функции, стрелочные функции и колбэки</h2>
<p><strong>Функция</strong> — это переиспользуемый блок кода. В проекте встречаются оба варианта записи:</p>

<pre><code class="language-js">// 1. Обычное объявление function () {} — в describe, it, beforeEach, afterEach
describe('Проверка авторизации', function () {
  it('Верный пароль и верный логин', function () {
    cy.get(main_page.login_button).click();
  });
});

// 2. Стрелочная функция () =&gt; {} — в .then(), cy.intercept() и commands.js
cy.request('GET', 'https://api.pokemonbattle.me/v2/pokemons?page=1').then((response) =&gt; {
  expect(response.status).to.eq(200);
});

Cypress.Commands.add('logout', () =&gt; {
  // тело пользовательской команды
});</code></pre>

<p><strong>Колбэк (callback)</strong> — это функция, которую вы передаёте в другую функцию как аргумент, чтобы она сработала позже (когда Cypress начнёт выполнять тест, когда придёт ответ сервера или когда браузер отправит запрос в <code>cy.intercept</code>):</p>
<pre><code class="language-js">// (req) =&gt; { ... } — колбэк, который сработает только в момент POST-запроса /luhn_check
cy.intercept('POST', 'https://lavka.pokemonbattle.ru/luhn_check', (req) =&gt; {
  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  if (body?.card_number === poke_data.card_number) {
    req.alias = 'luhnCheckValid';
  }
});</code></pre>

<h2>6. Модули: <code>import</code> (ESM) vs <code>require</code> (CommonJS)</h2>
<p>В одном проекте используются два способа подключения файлов:</p>
<ul>
  <li><strong>ES Modules (<code>import * as ... from "..."</code>)</strong> — в тестах <code>*.cy.js</code> и в <code>cypress/support/e2e.js</code>:
    <pre><code class="language-js">import * as main_page from "../locators/main_page.json";
import * as data from "../helpers/default_data.json";</code></pre>
  </li>
  <li><strong>CommonJS (<code>require(...)</code> / <code>module.exports</code>)</strong> — в файле конфигурации <code>cypress.config.js</code>, который выполняется в Node.js до запуска браузера:
    <pre><code class="language-js">const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'b6k7dp',
  e2e: {
    baseUrl: "https://login.qa.studio"
  }
});</code></pre>
  </li>
</ul>

<h2>7. Условия <code>if / else</code>, логическое <code>||</code> и опциональная цепочка <code>?.</code></h2>
<p>Для сравнения в JS всегда используйте строгое равенство <code>===</code> (сравнивает и значение, и тип) вместо <code>==</code>.</p>

<pre><code class="language-js">if (response.status === 200) {
  cy.log('Запрос прошёл успешно');
} else {
  cy.log('Сервер вернул ошибку');
}</code></pre>

<ul>
  <li><strong>Оператор <code>||</code> (логическое «ИЛИ»)</strong> удобен для значений по умолчанию. В <code>poke.cy.js</code>:
    <pre><code class="language-js">const login = USER_LOGIN || poke_data.login;</code></pre>
    Если <code>USER_LOGIN</code> задан, используется он; если пуст или <code>undefined</code> — берётся запасное значение из <code>poke_data.login</code>.
  </li>
  <li><strong>Опциональная цепочка <code>?.</code> (Optional Chaining)</strong> защищает от падения <code>TypeError</code>, если объект слева оказался <code>null</code> или <code>undefined</code>. Если написать просто <code>req.body.card_number</code> при пустом <code>req.body</code>, тест упадёт с ошибкой. С <code>?.</code> выражение аккуратно вернёт <code>undefined</code>:
    <pre><code class="language-js">// В poke.cy.js тело запроса сначала приводится к объекту, затем проверяется через ?.
const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
if (body?.card_number === poke_data.card_number) {
  req.alias = 'luhnCheckValid';
}
// Аналогично для прямого объекта: req.body?.card_number</code></pre>
  </li>
</ul>

<h2>8. Почему <code>const text = cy.get('#id').text()</code> НЕ работает в Cypress</h2>
<p>Это самая частая ошибка новичков. Код ниже не сработает:</p>
<pre><code class="language-js">// ОШИБКА: так писать нельзя!
const text = cy.get('#messageHeader').text();
console.log(text);</code></pre>

<p>Почему это падает:</p>
<ol>
  <li>Команды <code>cy.*</code> <strong>не возвращают</strong> найденный элемент или строку. Вызов <code>cy.get('#messageHeader')</code> лишь добавляет задачу в <strong>Очередь команд Cypress</strong> (<em>Command Queue</em>) и возвращает объект цепочки, у которого нет метода <code>.text()</code>.</li>
  <li>Весь синхронный JS внутри <code>it()</code> пробегает за миллисекунды, только планируя очередь, а реальный поиск элемента в браузере начнётся уже после этого.</li>
</ol>

<div class="diagram-box">
  <svg viewBox="0 0 760 220" width="100%" role="img" aria-label="Схема очереди команд Cypress и .then()">
    <rect x="10" y="14" width="215" height="44" rx="8" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="1.5"/>
    <text x="117" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">1. Синхронный JS в it()</text>
    <text x="117" y="50" text-anchor="middle" fill="currentColor" font-size="11">Ставит команды в очередь</text>

    <line x1="225" y1="36" x2="265" y2="36" stroke="#3b82f6" stroke-width="2"/>
    <polygon points="265,31 275,36 265,41" fill="#3b82f6"/>

    <rect x="275" y="14" width="220" height="44" rx="8" fill="rgba(139,92,246,0.14)" stroke="#8b5cf6" stroke-width="1.5"/>
    <text x="385" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">2. Очередь команд Cypress</text>
    <text x="385" y="50" text-anchor="middle" fill="currentColor" font-size="11">cy.visit → cy.get → .then()</text>

    <line x1="495" y1="36" x2="535" y2="36" stroke="#8b5cf6" stroke-width="2"/>
    <polygon points="535,31 545,36 535,41" fill="#8b5cf6"/>

    <rect x="545" y="14" width="205" height="44" rx="8" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="1.5"/>
    <text x="647" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">3. DOM в браузере</text>
    <text x="647" y="50" text-anchor="middle" fill="currentColor" font-size="11">Выполнение шаг за шагом</text>

    <rect x="40" y="92" width="680" height="52" rx="8" fill="rgba(239,68,68,0.12)" stroke="#ef4444" stroke-width="1.5"/>
    <text x="380" y="114" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Неправильно: const text = cy.get('#messageHeader').text()</text>
    <text x="380" y="133" text-anchor="middle" fill="currentColor" font-size="12">У объекта цепочки cy.get(...) нет метода .text(), а элемента ещё нет в переменной</text>

    <rect x="40" y="158" width="680" height="52" rx="8" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-width="1.5"/>
    <text x="380" y="180" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Правильно: cy.get('#messageHeader').then(($el) =&gt; { const text = $el.text(); })</text>
    <text x="380" y="199" text-anchor="middle" fill="currentColor" font-size="12">Колбэк .then() запускается строго после того, как очередь найдёт элемент в DOM</text>
  </svg>
</div>

<p>Чтобы прочитать текст или обработать результат команды, передайте колбэк в <code>.then()</code> — либо используйте готовое утверждение <code>.should()</code>:</p>
<pre><code class="language-js">// Вариант 1: работа с текстом внутри .then()
cy.get('#messageHeader').then(($el) =&gt; {
  const text = $el.text();
  expect(text).to.include('Авторизация прошла успешно');
});

// Вариант 2: встроенная проверка Cypress (предпочтительно для простых проверок)
cy.get(result_page.title)
  .should('be.visible')
  .and('contain', 'Авторизация прошла успешно');</code></pre>
`
  },
  {
    id: "02-theory",
    number: "02",
    title: "Теория тестирования и архитектура Cypress",
    subtitle: "Пирамида тестирования, DOM и иерархия CSS-селекторов, цикл событий браузера, Retry-ability, AAA и изоляция.",
    readingTime: "15 мин",
    html: `
<h2>1. Зачем нужны автотесты и пирамида тестирования</h2>
<p>Ручное тестирование незаменимо при изучении новой функциональности и проверке вёрстки, но при росте проекта регресс занимает всё больше времени. Автотесты забирают на себя рутинные проверки критических сценариев (авторизация, восстановление пароля, оплата) и дают быструю обратную связь при каждом изменении кода.</p>

<h3>Пирамида тестирования и место Cypress</h3>
<div class="diagram-box">
  <svg viewBox="0 0 680 220" width="100%" role="img" aria-label="Пирамида тестирования">
    <polygon points="340,16 250,78 430,78" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2"/>
    <text x="340" y="56" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">UI / E2E</text>
    <text x="540" y="52" text-anchor="middle" fill="currentColor" font-size="12">Cypress, Playwright (мало, медленнее)</text>

    <polygon points="242,86 438,86 495,144 185,144" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" stroke-width="2"/>
    <text x="340" y="120" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">API / Интеграционные</text>
    <text x="565" y="120" text-anchor="middle" fill="currentColor" font-size="12">cy.request(), контракты</text>

    <polygon points="176,152 504,152 560,208 120,208" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2"/>
    <text x="340" y="185" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Unit-тесты (Модульные)</text>
    <text x="340" y="201" text-anchor="middle" fill="currentColor" font-size="11">Много, мгновенные, проверяют отдельные функции</text>
  </svg>
</div>

<ul>
  <li><strong>Unit-тесты</strong> — проверяют отдельные функции в изоляции за миллисекунды.</li>
  <li><strong>API / Интеграционные тесты</strong> — проверяют HTTP-запросы и ответы сервера без браузера (в Cypress это <code>cy.request()</code>, как в <code>cypress/support/commands.js</code>).</li>
  <li><strong>UI / E2E-тесты</strong> — открывают реальный браузер и проходят путь пользователя целиком (<code>lesson_data.cy.js</code>, <code>poke.cy.js</code>). Это основная специализация Cypress.</li>
</ul>

<div class="interactive-diagram" data-diagram-title="Интерактивная пирамида тестирования">
  <div class="diagram-nodes">
    <button type="button" class="diagram-node active"
      data-title="Unit-тесты (основание пирамиды)"
      data-desc="Проверяют одну конкретную функцию или модуль без запуска браузера и сервера. Выполняются за миллисекунды, поэтому их пишут больше всего."
      data-code="// Пример логики, которую проверяют unit-тестом&#10;function hasAtSymbol(email) {&#10;  return email.includes('@');&#10;}&#10;// Ожидание: hasAtSymbol('german@dolnikov.ru') === true">Unit-тесты (быстрые, изолированные)</button>
    <button type="button" class="diagram-node"
      data-title="API / Интеграционные тесты (середина пирамиды)"
      data-desc="Отправляют реальные HTTP-запросы к серверу и проверяют статус-код и тело ответа. В Cypress для этого используется команда cy.request() (см. cypress/support/commands.js)."
      data-code="// Из new_cypress/cypress/support/commands.js&#10;cy.request('GET', 'https://api.pokemonbattle.me/v2/pokemons?page=1')&#10;  .then((response) =&gt; {&#10;    expect(response.status).to.eq(200);&#10;  });">API / Интеграционные (cy.request)</button>
    <button type="button" class="diagram-node"
      data-title="UI / E2E-тесты (вершина пирамиды)"
      data-desc="Открывают настоящий браузер и проверяют путь пользователя целиком: ввод логина, клик по кнопке и видимость результата. Самые дорогие и медленные, поэтому ими покрывают главные сценарии."
      data-code="// Из new_cypress/cypress/e2e/lesson_data.cy.js&#10;cy.visit('/');&#10;cy.get(main_page.email).type(data.login);&#10;cy.get(main_page.password).type(data.password);&#10;cy.get(main_page.login_button).click();&#10;cy.get(result_page.title).should('be.visible');">UI / E2E (Cypress в браузере)</button>
  </div>
  <div class="diagram-detail"></div>
</div>

<h2>2. HTML, DOM-дерево и CSS-селекторы</h2>
<p>Когда браузер загружает страницу, он превращает HTML-текст в <strong>DOM</strong> (<em>Document Object Model</em>) — живое дерево элементов в памяти. Для формы входа на <code>login.qa.studio</code> фрагмент DOM устроен так:</p>

<div class="diagram-box">
  <svg viewBox="0 0 740 190" width="100%" role="img" aria-label="Дерево DOM для формы входа и модального окна">
    <rect x="60" y="12" width="230" height="34" rx="7" fill="rgba(59,130,246,0.15)" stroke="#3b82f6" stroke-width="1.5"/>
    <text x="175" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">form (форма входа)</text>

    <line x1="110" y1="46" x2="80" y2="82" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="175" y1="46" x2="175" y2="82" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="240" y1="46" x2="275" y2="82" stroke="#3b82f6" stroke-width="1.5"/>

    <rect x="20" y="82" width="110" height="34" rx="7" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="1.5"/>
    <text x="75" y="103" text-anchor="middle" fill="currentColor" font-size="12">input#mail</text>

    <rect x="138" y="82" width="100" height="34" rx="7" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="1.5"/>
    <text x="188" y="103" text-anchor="middle" fill="currentColor" font-size="12">input#pass</text>

    <rect x="246" y="82" width="136" height="34" rx="7" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="1.5"/>
    <text x="314" y="103" text-anchor="middle" fill="currentColor" font-size="12">button#loginButton</text>

    <rect x="440" y="12" width="250" height="34" rx="7" fill="rgba(139,92,246,0.15)" stroke="#8b5cf6" stroke-width="1.5"/>
    <text x="565" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">div (окно результата)</text>

    <line x1="510" y1="46" x2="490" y2="82" stroke="#8b5cf6" stroke-width="1.5"/>
    <line x1="620" y1="46" x2="640" y2="82" stroke="#8b5cf6" stroke-width="1.5"/>

    <rect x="415" y="82" width="150" height="34" rx="7" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" stroke-width="1.5"/>
    <text x="490" y="103" text-anchor="middle" fill="currentColor" font-size="12">h2#messageHeader</text>

    <rect x="575" y="82" width="150" height="34" rx="7" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" stroke-width="1.5"/>
    <text x="650" y="103" text-anchor="middle" fill="currentColor" font-size="12">#exitMessageButton</text>

    <line x1="650" y1="116" x2="650" y2="146" stroke="#f59e0b" stroke-width="1.5"/>
    <rect x="595" y="146" width="110" height="32" rx="7" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" stroke-width="1.5"/>
    <text x="650" y="166" text-anchor="middle" fill="currentColor" font-size="12">img.exitIcon</text>
  </svg>
</div>

<h3>Основные CSS-селекторы на примерах проекта</h3>
<table>
  <thead>
    <tr>
      <th>Селектор</th>
      <th>Что находит</th>
      <th>Реальные примеры из локаторов проекта</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>#id</code></td>
      <td>Элемент с уникальным <code>id</code></td>
      <td><code>#mail</code>, <code>#pass</code>, <code>#loginButton</code>, <code>#forgotEmailButton</code>, <code>#messageHeader</code></td>
    </tr>
    <tr>
      <td><code>.class</code></td>
      <td>Элементы с заданным CSS-классом</td>
      <td><code>.k_form_send_auth</code>, <code>.header_card_trainer</code>, <code>.card_number</code></td>
    </tr>
    <tr>
      <td><code>[data-qa="..."]</code></td>
      <td>Элемент по тестовому HTML-атрибуту</td>
      <td><code>[data-qa="shop"]</code> (из <code>pokemon_battle_page.json</code>)</td>
    </tr>
    <tr>
      <td><code>A &gt; B</code></td>
      <td>Дочерний комбинатор: <code>B</code> строго внутри <code>A</code></td>
      <td><code>#exitMessageButton &gt; .exitIcon</code>, <code>.shop__item.available &gt; .shop__button</code></td>
    </tr>
    <tr>
      <td><code>A B</code></td>
      <td>Потомок на любой глубине внутри <code>A</code></td>
      <td><code>.payment_form_card_form .style_1_base_button_payment</code></td>
    </tr>
  </tbody>
</table>

<h3>Иерархия надёжности селекторов</h3>
<ol>
  <li><strong>Специальные тестовые атрибуты</strong> (<code>[data-qa="shop"]</code>, <code>[data-cy="..."]</code>, <code>[data-testid="..."]</code>) — <strong>самые надёжные</strong>, не меняются при правке дизайна.</li>
  <li><strong>Уникальный <code>id</code></strong> (<code>#mail</code>, <code>#loginButton</code>) — надёжно и быстро, если <code>id</code> не генерируется случайно при сборке.</li>
  <li><strong>Осмысленные классы</strong> (<code>.card_number</code>, <code>.payment_status_top_title</code>) — допустимо, но разработчик может переименовать класс при рефакторинге стилей.</li>
  <li><strong>Длинные цепочки с позициями</strong> (<code>div &gt; div &gt; button:nth-child(3)</code>) — <strong>хрупкие</strong>, ломаются от любой новой обёртки в HTML.</li>
</ol>

<div class="interactive-diagram" data-diagram-title="Интерактивное DOM-дерево формы login.qa.studio">
  <div class="diagram-nodes">
    <button type="button" class="diagram-node active"
      data-title="Контейнер формы: &lt;form id=&quot;form&quot;&gt;"
      data-desc="Корневой элемент формы авторизации на login.qa.studio. Внутри него лежат поля ввода почты, пароля, кнопка входа и кнопка восстановления пароля."
      data-code="// CSS-селектор: #form&#10;cy.get('#form').should('be.visible');">1. &lt;form id="form"&gt;</button>
    <button type="button" class="diagram-node"
      data-title="Поле email: &lt;input id=&quot;mail&quot;&gt;"
      data-desc="Текстовое поле для ввода логина (почты). В локаторах проекта хранится в main_page.json под ключом email."
      data-code="// CSS-селектор: #mail (main_page.email)&#10;cy.get('#mail').type('german@dolnikov.ru');">2. &lt;input id="mail"&gt;</button>
    <button type="button" class="diagram-node"
      data-title="Поле пароля: &lt;input id=&quot;pass&quot;&gt;"
      data-desc="Поле ввода пароля. В проекте хранится в main_page.json под ключом password."
      data-code="// CSS-селектор: #pass (main_page.password)&#10;cy.get('#pass').type('iLoveqastudio1');">3. &lt;input id="pass"&gt;</button>
    <button type="button" class="diagram-node"
      data-title="Кнопка входа: &lt;button id=&quot;loginButton&quot;&gt;"
      data-desc="Кнопка «Войти». Становится активной после заполнения обоих полей, при клике отправляет форму авторизации."
      data-code="// CSS-селектор: #loginButton (main_page.login_button)&#10;cy.get('#loginButton').click();">4. &lt;button id="loginButton"&gt;</button>
    <button type="button" class="diagram-node"
      data-title="Кнопка восстановления: &lt;button id=&quot;forgotEmailButton&quot;&gt;"
      data-desc="Кнопка «Забыли пароль?». В beforeEach теста lesson_data.cy.js проверяется цвет её текста, а в 5-м кейсе по ней кликают для перехода на форму восстановления."
      data-code="// CSS-селектор: #forgotEmailButton (main_page.forgot_pass_btn)&#10;cy.get('#forgotEmailButton')&#10;  .should('have.css', 'color', 'rgb(0, 85, 152)')&#10;  .click();">5. &lt;button id="forgotEmailButton"&gt;</button>
    <button type="button" class="diagram-node"
      data-title="Заголовок результата: &lt;h2 id=&quot;messageHeader&quot;&gt;"
      data-desc="Заголовок всплывающего модального окна с итогом авторизации или восстановления пароля (успех или ошибка валидации)."
      data-code="// CSS-селектор: #messageHeader (result_page.title)&#10;cy.get('#messageHeader')&#10;  .should('be.visible')&#10;  .and('contain', 'Авторизация прошла успешно');">6. &lt;h2 id="messageHeader"&gt;</button>
  </div>
  <div class="diagram-detail"></div>
</div>

<h2>3. Архитектура Cypress vs Selenium и Playwright</h2>
<p>Selenium и Playwright запускаются <strong>снаружи браузера</strong> как отдельный процесс и общаются с ним по сетевому протоколу (WebDriver или CDP). Cypress устроен иначе: сам тест-раннер и ваш код тестов работают <strong>внутри того же браузера и в том же цикле событий (event loop)</strong>, что и тестируемый сайт.</p>

<div class="diagram-box">
  <svg viewBox="0 0 740 160" width="100%" role="img" aria-label="Сравнение архитектуры Selenium/Playwright и Cypress">
    <rect x="14" y="14" width="330" height="132" rx="10" fill="rgba(100,116,139,0.10)" stroke="#64748b" stroke-width="1.5"/>
    <text x="179" y="36" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Selenium / Playwright</text>
    <rect x="30" y="54" width="120" height="54" rx="7" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="1.5"/>
    <text x="90" y="78" text-anchor="middle" fill="currentColor" font-size="12">Код теста</text>
    <text x="90" y="95" text-anchor="middle" fill="currentColor" font-size="11">(вне браузера)</text>
    <line x1="150" y1="81" x2="196" y2="81" stroke="#3b82f6" stroke-width="2"/>
    <polygon points="196,76 206,81 196,86" fill="#3b82f6"/>
    <rect x="206" y="54" width="122" height="54" rx="7" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="1.5"/>
    <text x="267" y="78" text-anchor="middle" fill="currentColor" font-size="12">Браузер</text>
    <text x="267" y="95" text-anchor="middle" fill="currentColor" font-size="11">WebDriver / CDP</text>

    <rect x="374" y="14" width="352" height="132" rx="10" fill="rgba(16,185,129,0.10)" stroke="#10b981" stroke-width="1.5"/>
    <text x="550" y="36" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Cypress (внутри одного браузера)</text>
    <rect x="392" y="54" width="140" height="54" rx="7" fill="rgba(139,92,246,0.15)" stroke="#8b5cf6" stroke-width="1.5"/>
    <text x="462" y="78" text-anchor="middle" fill="currentColor" font-size="12">Cypress + Тесты</text>
    <text x="462" y="95" text-anchor="middle" fill="currentColor" font-size="11">(iframe раннера)</text>
    <line x1="532" y1="81" x2="564" y2="81" stroke="#10b981" stroke-width="2"/>
    <polygon points="564,76 574,81 564,86" fill="#10b981"/>
    <rect x="574" y="54" width="134" height="54" rx="7" fill="rgba(16,185,129,0.15)" stroke="#10b981" stroke-width="1.5"/>
    <text x="641" y="78" text-anchor="middle" fill="currentColor" font-size="12">Ваш сайт</text>
    <text x="641" y="95" text-anchor="middle" fill="currentColor" font-size="11">Прямой доступ к DOM</text>
  </svg>
</div>

<p>Благодаря работе внутри браузера Cypress имеет мгновенный доступ к DOM, cookies, <code>localStorage</code>, сетевым запросам (<code>cy.intercept()</code>) и умеет сохранять DOM-снимки каждого шага (<em>Time Travel</em>). Ограничения такой архитектуры разберём в модуле 05.</p>

<h2>4. Очередь команд и Retry-ability</h2>
<p>Каждая команда <code>cy.*</code> ставится в очередь и выполняется последовательно. Чтобы не писать ручные паузы вроде <code>sleep(3000)</code>, в Cypress встроен механизм <strong>Retry-ability</strong> (автоматические повторные попытки в рамках <code>defaultCommandTimeout</code>, по умолчанию 4000 мс).</p>

<table>
  <thead>
    <tr>
      <th>Тип команды</th>
      <th>Примеры</th>
      <th>Повторяется ли (Retry-ability)?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Запросы (Queries)</strong></td>
      <td><code>cy.get()</code>, <code>cy.contains()</code>, <code>.first()</code>, <code>cy.url()</code></td>
      <td><strong>Да</strong> — перечитывает DOM, пока элемент не найдётся и не пройдёт следующее <code>.should()</code></td>
    </tr>
    <tr>
      <td><strong>Проверки (Assertions)</strong></td>
      <td><code>.should('be.visible')</code>, <code>.and('contain', ...)</code>, <code>.should('not.have.class', 'disable')</code></td>
      <td><strong>Да</strong> — повторяет проверку вместе с запросом до выполнения условия или таймаута</td>
    </tr>
    <tr>
      <td><strong>Действия (Actions)</strong></td>
      <td><code>.click()</code>, <code>.type()</code>, <code>.blur()</code></td>
      <td><strong>Нет</strong> — перед действием Cypress ждёт готовности элемента (видимость, не перекрыт), но сам клик или ввод текста выполняется ровно 1 раз</td>
    </tr>
  </tbody>
</table>

<div class="callout info">
  <strong>Пример из <code>poke.cy.js</code>:</strong><br>
  <code>cy.get(poke_page.pay_button).should('not.have.class', 'disable').click();</code><br>
  Здесь <code>cy.get</code> + <code>should('not.have.class', 'disable')</code> будут повторяться, пока кнопка оплаты не разблокируется, и только после этого выполнится ровно один клик.
</div>

<div class="interactive-diagram" data-diagram-title="Интерактивная схема Retry-ability в Cypress">
  <div class="diagram-nodes">
    <button type="button" class="diagram-node active"
      data-title="Шаг 1. Поиск элемента: cy.get()"
      data-desc="Cypress ищет элемент в DOM по переданному CSS-селектору. Если элемент ещё не появился (например, модальное окно или ответ сервера задерживается), тест не падает сразу."
      data-code="// Запрос (Query): пытается найти элемент в DOM&#10;cy.get('#messageHeader')">1. Поиск cy.get()</button>
    <button type="button" class="diagram-node"
      data-title="Шаг 2. Проверка условия: .should()"
      data-desc="Cypress применяет утверждение к найденному элементу (видимость, текст, отсутствие класса disable). Если условие пока не выполнено, цепочка переходит к повторным попыткам."
      data-code="// Проверка (Assertion): ждёт нужного состояния элемента&#10;cy.get(poke_page.pay_button)&#10;  .should('not.have.class', 'disable')">2. Проверка .should()</button>
    <button type="button" class="diagram-node"
      data-title="Шаг 3. Автоповтор каждые ~50 мс"
      data-desc="Пока не истёк defaultCommandTimeout (по умолчанию 4000 мс), Cypress снова и снова перезапускает запрос cy.get() и проверку .should() без ручных cy.wait(5000)."
      data-code="// Действие .click() ждёт, пока верхняя пара get + should не пройдёт&#10;cy.get(poke_page.pay_button)&#10;  .should('not.have.class', 'disable')&#10;  .click(); // выполнится ровно 1 раз!">3. Автоповтор (~50 мс)</button>
    <button type="button" class="diagram-node"
      data-title="Шаг 4. Успех или Timeout (4000 мс)"
      data-desc="Как только проверка стала истинной, очередь идёт дальше. Если за 4000 мс условие так и не выполнилось, тест падает с понятной ошибкой Timed out retrying и делает скриншот."
      data-code="// При необходимости для медленного элемента можно задать свой таймаут:&#10;cy.get('#messageHeader', { timeout: 10000 })&#10;  .should('be.visible');">4. Успех или Timeout (4000 мс)</button>
  </div>
  <div class="diagram-detail"></div>
</div>

<h2>5. Анатомия теста: <code>describe</code>, <code>it</code>, AAA и хуки</h2>
<p>Тесты в Cypress используют синтаксис <strong>Mocha</strong> (<code>describe</code>, <code>it</code>, хуки) и <strong>Chai</strong> (утверждения <code>should</code> / <code>expect</code>).</p>
<ul>
  <li><code>describe('Проверка авторизации', ...)</code> — группа связанных тестов (test suite).</li>
  <li><code>it('Верный пароль и верный логин', ...)</code> — один конкретный тест-кейс.</li>
  <li><strong>Arrange – Act – Assert (AAA)</strong> — стандартная структура кейса:
    <ol>
      <li><em>Arrange</em> (подготовка): открыть страницу <code>cy.visit('/')</code>.</li>
      <li><em>Act</em> (действие): ввести логин и пароль, нажать <code>.click()</code>.</li>
      <li><em>Assert</em> (проверка): убедиться, что заголовок <code>#messageHeader</code> виден и содержит нужный текст.</li>
    </ol>
  </li>
</ul>

<h3>Хуки <code>beforeEach</code> и <code>afterEach</code></h3>
<p>Чтобы не дублировать открытие страницы и закрытие модального окна в каждом из 6 кейсов (как это было в раннем <code>lesson.cy.js</code>), общие шаги вынесли в хуки в <code>lesson_data.cy.js</code>:</p>
<pre><code class="language-js">beforeEach('Начало теста', function () {
  cy.visit('/');
  cy.get(main_page.forgot_pass_btn).should('have.css', 'color', 'rgb(0, 85, 152)');
});

afterEach('Конец теста', function () {
  cy.get(result_page.close).should('be.visible').click();
  cy.get(result_page.title).should('not.be.visible');
});</code></pre>
<p><code>beforeEach</code> выполняется перед каждым <code>it</code>, а <code>afterEach</code> — после каждого <code>it</code> (даже если тест внутри <code>it</code> упал).</p>

<h2>6. Изоляция тестов</h2>
<p>Каждый блок <code>it</code> должен быть полностью независимым от остальных. По умолчанию в Cypress (<code>testIsolation: true</code>) перед каждым <code>it</code> автоматически сбрасывается состояние браузера:</p>
<ul>
  <li>выполняется переход на чистую страницу <code>about:blank</code>;</li>
  <li>очищаются <strong>cookies</strong>, <strong><code>localStorage</code></strong> и <strong><code>sessionStorage</code></strong>.</li>
</ul>

<div class="callout warn">
  <strong>Важно:</strong> Cypress очищает состояние браузера, но <strong>не откатывает базу данных на сервере</strong>. Например, если тест в <code>poke.cy.js</code> реально купил аватар на тестовом аккаунте, сервер это изменение сохранит.
</div>
`
  }
);

window.COURSE_QUIZZES["00-overview"] = [
  {
    question: "Из какой папки нужно запускать команды npm run cy:run:tutorial и npm run cy:open?",
    options: [
      "Из корня репозитория autotesting_JavaScript_Cypress",
      "Из папки new_cypress",
      "Из папки new_cypress/cypress/e2e"
    ],
    correctIndex: 1,
    explanation: "Рабочий package.json со скриптами Cypress и node_modules настроен внутри папки new_cypress."
  },
  {
    question: "Зачем перед первым запуском Cypress в терминале VS Code на Windows выполняют Remove-Item Env:ELECTRON_RUN_AS_NODE?",
    options: [
      "Чтобы удалить старые скриншоты из папки cypress/screenshots",
      "Чтобы Electron не запускался в режиме обычного Node.js процесса из-за переменной среды IDE",
      "Чтобы обновить Node.js до версии 24.23.0"
    ],
    correctIndex: 1,
    explanation: "IDE на базе Electron часто выставляют ELECTRON_RUN_AS_NODE=1, из-за чего бинарник Cypress не стартует как браузер/раннер."
  },
  {
    question: "Почему не стоит запускать npx cypress run без флага --spec в этом проекте?",
    options: [
      "Потому что Cypress запустит пустой шаблон skelet.cy.js с адресом 'ДОМЕН' и упадёт",
      "Потому что без --spec не работает baseUrl",
      "Потому что Cypress откроет графический интерфейс вместо терминала"
    ],
    correctIndex: 0,
    explanation: "В папке cypress/e2e/ лежит незаполненная заготовка skelet.cy.js с cy.visit('ДОМЕН')."
  }
];

window.COURSE_QUIZZES["01-js"] = [
  {
    question: "Какое объявление переменной стоит использовать по умолчанию в современном JavaScript?",
    options: [
      "var",
      "let",
      "const"
    ],
    correctIndex: 2,
    explanation: "const защищает от случайного переназначения переменной. let используют только тогда, когда значение точно будет меняться, а var устарел."
  },
  {
    question: "Почему строка const text = cy.get('#messageHeader').text() не работает в Cypress?",
    options: [
      "Потому что селектор #messageHeader нельзя искать по id",
      "Потому что cy.get() ставит задачу в очередь и возвращает объект цепочки, а не DOM-элемент с методом .text()",
      "Потому что в Cypress нельзя объявлять const внутри it()"
    ],
    correctIndex: 1,
    explanation: "Команды cy.* асинхронно кладут шаги в Command Queue. Чтобы поработать с найденным jQuery-элементом и вызвать $el.text(), используют .then(($el) => ...)."
  },
  {
    question: "Для чего в выражении body?.card_number === poke_data.card_number стоит оператор ?. ?",
    options: [
      "Чтобы превратить JSON-строку в объект",
      "Чтобы безопасно вернуть undefined вместо падения TypeError, если body окажется null или undefined",
      "Чтобы сравнить значения без учёта регистра"
    ],
    correctIndex: 1,
    explanation: "Опциональная цепочка ?. прерывает обращение к свойству и возвращает undefined, если слева null или undefined."
  },
  {
    question: "Какой синтаксис модулей используется в тестовых файлах *.cy.js, а какой — в cypress.config.js?",
    options: [
      "import в *.cy.js и require / module.exports в cypress.config.js",
      "require в *.cy.js и import в cypress.config.js",
      "Оба используют только require"
    ],
    correctIndex: 0,
    explanation: "Тесты поддерживают ES Modules (import * as main_page from ...), а конфиг cypress.config.js запускается в Node.js с CommonJS (require / module.exports)."
  }
];

window.COURSE_QUIZZES["02-theory"] = [
  {
    question: "Какой тип селектора считается самым надёжным и устойчивым к изменениям дизайна?",
    options: [
      "Длинная цепочка вроде div > div > button:nth-child(2)",
      "CSS-класс оформления вроде .btn_blue_rounded",
      "Специальный тестовый атрибут вроде [data-qa=\"shop\"]"
    ],
    correctIndex: 2,
    explanation: "Атрибуты data-qa / data-cy / data-testid добавляются специально для автотестов и не зависят от редизайна и рефакторинга CSS."
  },
  {
    question: "Какие команды Cypress НЕ повторяет заново (без Retry-ability самого действия)?",
    options: [
      "cy.get() и cy.contains()",
      ".click() и .type()",
      ".should('be.visible') и .and('contain', ...)"
    ],
    correctIndex: 1,
    explanation: "Запросы (cy.get) и проверки (.should) повторяются до таймаута, а действия (.click, .type) выполняются ровно один раз после проверки готовности элемента."
  },
  {
    question: "Что Cypress автоматически делает перед каждым новым тестом it() при стандартной изоляции тестов?",
    options: [
      "Перезагружает компьютер",
      "Сбрасывает страницу на about:blank и очищает cookies, localStorage и sessionStorage",
      "Откатывает базу данных на бэкенде"
    ],
    correctIndex: 1,
    explanation: "Cypress очищает состояние браузера (cookies, storage), но состояние сервера и БД остаётся неизменным."
  },
  {
    question: "В чём ключевое архитектурное отличие Cypress от Selenium?",
    options: [
      "Cypress работает внутри того же браузера и цикла событий, что и тестируемое приложение",
      "Cypress умеет тестировать только мобильные нативные приложения",
      "Cypress общается с браузером исключительно через внешний WebDriver-сервер"
    ],
    correctIndex: 0,
    explanation: "Cypress запускается прямо в браузере рядом с приложением, получая прямой доступ к DOM, сети и снимкам времени (Time Travel)."
  }
];

window.JS_PRESETS.push(
  {
    id: "vars-templates",
    title: "1. Переменные и шаблонные строки",
    description: "const, let, типы данных и подстановка переменных через ${...}",
    code: `const baseUrl = "https://login.qa.studio";
const userEmail = "german@dolnikov.ru";
let attempt = 1;

console.log(\`Попытка #\${attempt}: открываем \${baseUrl}\`);
attempt = attempt + 1;
console.log(\`Попытка #\${attempt}: вводим логин \${userEmail}\`);
console.log("Тип attempt:", typeof attempt);`
  },
  {
    id: "objects-locators",
    title: "2. Объекты и JSON-локаторы",
    description: "Работа с объектами так же, как с main_page.json и default_data.json",
    code: `// Так выглядят данные после import * as main_page from "../locators/main_page.json"
const main_page = {
  email: "#mail",
  password: "#pass",
  login_button: "#loginButton",
  forgot_pass_btn: "#forgotEmailButton"
};

const data = {
  login: "german@dolnikov.ru",
  invalid_email: "germandolnikov.ru"
};

console.log("Селектор поля логина:", main_page.email);
console.log("Селектор кнопки:", main_page["login_button"]);
console.log(\`Имитация шага: cy.get('\${main_page.email}').type('\${data.login}')\`);`
  },
  {
    id: "arrays-foreach",
    title: "3. Массивы, индексы и .forEach()",
    description: "Индексация с 0 и перебор списка негативных кейсов",
    code: `const invalidEmails = [
  "germandolnikov.ru",
  "man@dolnikov.ru",
  "test@"
];

console.log("Первый элемент [0]:", invalidEmails[0]);
console.log("Всего кейсов:", invalidEmails.length);

invalidEmails.forEach((email, index) => {
  console.log(\`Кейс #\${index + 1}: проверяем email '\${email}'\`);
});`
  },
  {
    id: "fallback-optional",
    title: "4. Оператор || и ?. (как в poke.cy.js)",
    description: "Подстановка значения по умолчанию и безопасное чтение req.body?.card_number",
    code: `const USER_LOGIN = ""; // имитация пустой переменной окружения
const poke_data = {
  login: "USER_LOGIN_DEFAULT",
  card_number: "4276000000000009"
};

// Оператор || подставит запасное значение, если слева пусто
const login = USER_LOGIN || poke_data.login;
console.log("Итоговый login:", login);

// Безопасная проверка через ?. (как в cy.intercept в poke.cy.js)
const emptyReq = { body: undefined };
const validReq = { body: { card_number: "4276000000000009" } };

console.log("emptyReq совпал?", emptyReq.body?.card_number === poke_data.card_number);
console.log("validReq совпал?", validReq.body?.card_number === poke_data.card_number);`
  }
);
