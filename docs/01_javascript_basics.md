# Основы JavaScript для автотестирования на Cypress

Этот гайд написан для тех, кто только начинает изучать программирование и автотесты. Чтобы уверенно писать и читать тесты в Cypress, не нужно знать весь JavaScript целиком — достаточно понимать базовые конструкции, на которых строятся все сценарии в этом репозитории.

Все примеры ниже привязаны к реальным файлам проекта в папке [`../new_cypress/`](../new_cypress/).

---

## Содержание

1. [Переменные: `const`, `let` и почему не `var`](#1-переменные-const-let-и-почему-не-var)
2. [Типы данных (примитивы) и шаблонные строки](#2-типы-данных-примитивы-и-шаблонные-строки)
3. [Объекты и их связь с JSON-файлами](#3-объекты-и-их-связь-с-json-файлами)
4. [Массивы, индексация и `.first()` в Cypress](#4-массивы-индексация-и-first-в-cypress)
5. [Функции, стрелочные функции и колбэки](#5-функции-стрелочные-функции-и-колбэки)
6. [Модули: `import` vs `require`](#6-модули-import-vs-require)
7. [Условия `if / else`, оператор `||` и опциональная цепочка `?.`](#7-условия-if--else-оператор--и-опциональная-цепочка-)
8. [Главный подвох Cypress: почему `const text = cy.get('#id').text()` не работает](#8-главный-подвох-cypress-почему-const-text--cygetidtext-не-работает)

---

## 1. Переменные: `const`, `let` и почему не `var`

**Переменная** — это именованная «коробка» в памяти, куда можно положить значение (логин, пароль, число, селектор, ответ сервера) и использовать его по имени дальше в коде.

В современном JavaScript (ES6+) переменные объявляют двумя ключевыми словами:

- **`const`** (константа) — значение нельзя переназначить после создания. **Используйте `const` по умолчанию** почти всегда.
- **`let`** — переменную можно перезаписать новым значением позже (например, счётчик или временный статус).
- **`var`** — устаревший способ из старого JS. **Избегайте `var`!**

### Почему нельзя использовать `var`?

1. У `var` **функциональная область видимости**, а не блочная (`{ ... }`). Переменная, объявленная внутри `if` или цикла `for`, «вытекает» наружу.
2. `var` позволяет случайно объявить переменную с тем же именем дважды без ошибки.
3. Из-за механизма всплытия (*hoisting*) обращение к `var` до строки объявления молча вернёт `undefined` вместо понятной ошибки.

`const` и `let` видны только внутри ближайших фигурных скобок `{ ... }` и защищают от случайных ошибок.

```javascript
// Хорошо: const для значений, которые не будут переназначены
const baseUrl = 'https://login.qa.studio';
const expectedStatus = 200;

// Хорошо: let, если значение точно изменится
let retryCount = 0;
retryCount = retryCount + 1;

// Плохо: так не пишем
var oldLogin = 'german@dolnikov.ru';
```

> [!TIP]
> Важный нюанс про `const`: запрещено **переназначать** саму переменную (`user = ...`), но если внутри `const` лежит объект или массив, его внутренние поля менять можно.

Реальный пример из [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js):

```javascript
const login = USER_LOGIN || poke_data.login;
const password = USER_PASSWORD || poke_data.password;
```

---

## 2. Типы данных (примитивы) и шаблонные строки

Примитивные типы — это простейшие значения, которые хранят одно конкретное данное. В автотестах чаще всего встречаются 5 примитивов:

| Тип | Что хранит | Примеры из автотестов |
| --- | --- | --- |
| `string` | Текст (строка в кавычках `'...'` или `"..."`) | `'german@dolnikov.ru'`, `'Авторизация прошла успешно'` |
| `number` | Целые и дробные числа | `200`, `1920`, `1080`, `60` |
| `boolean` | Логическое «истина» или «ложь» | `true`, `false` |
| `null` | Намеренное «пустое» значение («тут ничего нет») | `const responseError = null;` |
| `undefined` | Значение ещё не задано или поле отсутствует | Результат чтения несуществующего поля объекта |

### Разница между `null` и `undefined`

- `undefined` — JavaScript ставит сам, когда переменная объявлена без значения (`let x;`) или когда в объекте нет такого ключа (`user.middleName`).
- `null` — разработчик или сервер явно указывает: «значение намеренно пустое».

### Шаблонные строки (Template Literals): `` `${}` ``

В обычных кавычках `'...'` или `"..."` нельзя просто подставить переменную внутрь текста — приходится склеивать строки через `+`.

**Обратные кавычки** `` `...` `` (клавиша `ё` / тильда в английской раскладке) позволяют вставлять любые переменные и выражения прямо внутрь `${...}`:

```javascript
const userEmail = 'german@dolnikov.ru';
const expectedStatus = 200;

// Неудобно (склейка через +):
const messageOld = 'Проверяем вход для ' + userEmail + ', ждём статус ' + expectedStatus;

// Удобно (шаблонная строка):
const messageNew = `Проверяем вход для ${userEmail}, ждём статус ${expectedStatus}`;

// Многострочный текст и динамические URL:
const page = 1;
const apiUrl = `https://api.pokemonbattle.me/v2/pokemons?page=${page}`;
```

Внутри `${...}` можно писать не только имя переменной, но и выражение: `` `Итого: ${price * count} руб.` `` или `` `URL: ${poke_data.url}/shop` ``.

---

## 3. Объекты и их связь с JSON-файлами

**Объект** — это структура данных, которая хранит набор пар `ключ: значение` внутри фигурных скобок `{ ... }`. Объекты идеально подходят для описания сущностей: пользователя, конфигурации, или **всех локаторов одной страницы**.

```javascript
const user = {
  login: 'german@dolnikov.ru',
  age: 30,
  isAdmin: false
};

// Доступ к полю через точку (самый частый способ):
console.log(user.login); // 'german@dolnikov.ru'

// Доступ через квадратные скобки (удобно, если имя ключа в переменной):
const field = 'login';
console.log(user[field]); // 'german@dolnikov.ru'
```

### Как JS-объекты превращаются в JSON-файлы в проекте

**JSON** (*JavaScript Object Notation*) — это текстовый формат хранения данных, устроенный точно так же, как JS-объект, но со строгими правилами:
- Все ключи и строковые значения пишутся **только в двойных кавычках `"..."`**.
- В JSON нельзя писать комментарии и ставить лишнюю запятую после последнего элемента.

В этом проекте все селекторы (локаторы) и тестовые данные вынесены в отдельные JSON-файлы, а Cypress автоматически превращает их в обычные JS-объекты при импорте!

Посмотрите на [`../new_cypress/cypress/locators/main_page.json`](../new_cypress/cypress/locators/main_page.json):

```json
{
  "email": "#mail",
  "password": "#pass",
  "login_button": "#loginButton",
  "forgot_pass_btn": "#forgotEmailButton"
}
```

И на [`../new_cypress/cypress/helpers/pokemon_data.json`](../new_cypress/cypress/helpers/pokemon_data.json):

```json
{
  "url": "https://pokemonbattle.ru",
  "login": "USER_LOGIN",
  "password": "USER_PASSWORD",
  "card_number": "4276000000000009",
  "card_date": "1228",
  "card_csv": "125",
  "card_name": "GERMAN DOLNIKOV",
  "threeds_code": "56456"
}
```

Когда тест [`../new_cypress/cypress/e2e/lesson_data.cy.js`](../new_cypress/cypress/e2e/lesson_data.cy.js) импортирует `main_page.json`, он работает с ним как с обычным объектом через точку:

```javascript
import * as main_page from "../locators/main_page.json";
import * as data from "../helpers/default_data.json";

cy.get(main_page.email).type(data.login);        // cy.get('#mail').type('german@dolnikov.ru')
cy.get(main_page.password).type(data.password);  // cy.get('#pass').type('iLoveqastudio1')
cy.get(main_page.login_button).click();          // cy.get('#loginButton').click()
```

Точно так же в [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js):

```javascript
cy.visit(poke_data.url);                     // https://pokemonbattle.ru
cy.get(poke_page.card_number).type(poke_data.card_number, { delay: 60 });
```

Обратите внимание: `{ delay: 60 }` и `{ log: false }` в `.type()` — это тоже обычные JS-объекты с настройками, которые передаются вторым аргументом в команду Cypress.

---

## 4. Массивы, индексация и `.first()` в Cypress

**Массив** (`Array`) — это упорядоченный список значений в квадратных скобках `[ ... ]`.

Нумерация элементов (индексация) в JavaScript **всегда начинается с `0`**:
- первый элемент имеет индекс `0`,
- второй — `1`,
- последний — `array.length - 1`.

```javascript
const envKeys = ['USER_LOGIN', 'USER_PASSWORD'];

console.log(envKeys[0]);     // 'USER_LOGIN'
console.log(envKeys[1]);     // 'USER_PASSWORD'
console.log(envKeys.length); // 2
```

В [`../new_cypress/cypress.config.js`](../new_cypress/cypress.config.js) массив используется для списка блокируемых доменов:

```javascript
blockHosts: ["*mc.yandex.ru"],
```

А в [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js) массив имён переменных передаётся в `cy.env()`:

```javascript
cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(...)
```

### Списки элементов и `.first()` в Cypress

Когда на странице много похожих элементов (например, карточки товаров или доступные для покупки аватары), `cy.get(...)` находит **коллекцию из нескольких DOM-элементов** (похожую на массив). Если сразу вызвать `.click()` на коллекции из 5 кнопок, Cypress выдаст ошибку — он не знает, на какую именно кнопку нажимать.

Чтобы взять первый элемент коллекции, в Cypress используется метод цепочки **`.first()`** (или `.eq(0)` по индексу, `.last()` для последнего).

Пример из [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L20):

```javascript
// Находит все кнопки доступных аватаров (.shop__item.available > .shop__button)
// берёт первую (.first()) и кликает по ней (.click())
cy.get(poke_page.available_avatar_buy).first().click();
```

Такая запись через точку — `команда1().команда2().команда3()` — называется **цепочкой вызовов** (*method chaining*). Каждая следующая команда получает результат предыдущей.

---

## 5. Функции, стрелочные функции и колбэки

**Функция** — это блок кода с действиями, который можно сохранить и вызвать позже (один или много раз).

### Обычная функция vs стрелочная функция

В проекте встречаются оба синтаксиса:

**1. Классическое объявление (`function () {}`)** — используется в `lesson*.cy.js` и `poke.cy.js` для `describe`, `it`, `beforeEach`, `afterEach`:

```javascript
describe('Проверка авторизации', function () {
    it('Верный пароль и верный логин', function () {
        cy.get(main_page.login_button).click();
    });
});
```

**2. Стрелочная функция (`() => {}`)** — более короткая современная запись, используется в `poke.cy.js` (для `.then()` и `cy.intercept()`) и в [`../new_cypress/cypress/support/commands.js`](../new_cypress/cypress/support/commands.js):

```javascript
// С одним параметром:
cy.request('GET', 'https://api.pokemonbattle.me/v2/pokemons?page=1').then((response) => {
    expect(response.status).to.eq(200);
});

// Без параметров:
Cypress.Commands.add('logout', () => {
    // тело команды
});
```

Главное отличие для новичка: стрелочная функция `() => { ... }` короче и не создаёт собственный контекст `this`. (Документация Cypress рекомендует `function () {}` для `describe`/`it`, если вам понадобится `this`, а для колбэков `.then()` и `cy.intercept()` чаще используют `() => {}`.)

### Что такое колбэк (callback)?

**Колбэк** — это функция, которую вы передаёте **внутрь другой функции как аргумент**, чтобы она вызвалась не сразу, а когда наступит нужное событие.

В Cypress **почти всё построено на колбэках**:

1. `describe('Название', function () { ... })` — вы передаёте функцию, а тест-раннер Mocha/Cypress вызовет её, чтобы собрать список тестов.
2. `it('Кейс', function () { ... })` — вы передаёте функцию с шагами теста, а Cypress запустит её во время прогона.
3. `.then((response) => { ... })` — вы передаёте функцию, которую Cypress выполнит **после** завершения сетевого запроса.
4. `cy.intercept('POST', url, (req) => { ... })` — колбэк сработает **в момент**, когда браузер отправит подходящий HTTP-запрос.

```javascript
// (req) => { ... } — это колбэк. Он не выполняется при старте теста,
// а сработает только тогда, когда сайт отправит POST на /luhn_check.
cy.intercept('POST', 'https://lavka.pokemonbattle.ru/luhn_check', (req) => {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (body?.card_number === poke_data.card_number) {
        req.alias = 'luhnCheckValid';
    }
});
```

---

## 6. Модули: `import` vs `require`

Чтобы не складывать весь код в один огромный файл, его делят на модули и подключают друг к другу. В Node.js и Cypress исторически существуют два способа подключения модулей, и в нашем проекте есть **оба**.

### 1. ES Modules (`import` / `export`) — в тест-файлах `*.cy.js`

В файлах тестов (`lesson_locators.cy.js`, `lesson_data.cy.js`, `poke.cy.js`) и в [`../new_cypress/cypress/support/e2e.js`](../new_cypress/cypress/support/e2e.js) используется современный стандарт **ESM**:

```javascript
// Импортируем всё содержимое JSON-файла как объект с именем main_page
import * as main_page from "../locators/main_page.json";
import * as data from "../helpers/default_data.json";
```

Здесь:
- `import * as main_page` означает «возьми все поля из файла и положи их в объект `main_page`».
- `from "../locators/main_page.json"` — относительный путь от текущего файла (`..` означает «подняться на одну папку вверх»).

### 2. CommonJS (`require` / `module.exports`) — в `cypress.config.js`

Файл конфигурации [`../new_cypress/cypress.config.js`](../new_cypress/cypress.config.js) выполняется напрямую в среде Node.js до запуска браузера и использует классический синтаксис **CommonJS**:

```javascript
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'b6k7dp',
  e2e: {
    baseUrl: "https://login.qa.studio"
  },
});
```

> [!NOTE]
> Короткая памятка:
> - Внутри `cypress/e2e/*.cy.js` и `cypress/support/*.js` пишем **`import ... from "..."`**.
> - Внутри `cypress.config.js` пишем **`require("...")`** и **`module.exports = ...`**.

---

## 7. Условия `if / else`, оператор `||` и опциональная цепочка `?.`

### Условный оператор `if / else`

Позволяет выполнить код только тогда, когда условие истинно (`true`).

При сравнении значений в JS всегда используйте **строгое равенство `===`** (проверяет и значение, и тип) вместо нестрогого `==`.

```javascript
if (response.status === 200) {
    cy.log('Запрос прошёл успешно');
} else {
    cy.log('Сервер вернул ошибку');
}
```

### Логическое «ИЛИ» (`||`) для значений по умолчанию

Оператор `||` работает так: если левая часть истинна (не пустая строка, не `undefined`, не `null`, не `false`, не `0`), возвращается она; иначе — правая часть.

В [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L7-L8) это используется для подстановки секретов из окружения или запасного значения из JSON:

```javascript
const login = USER_LOGIN || poke_data.login;
const password = USER_PASSWORD || poke_data.password;
```

Как это работает:
- Если в `cypress.env.json` или переменных среды задан `USER_LOGIN`, переменная `login` получит его.
- Если `USER_LOGIN` не задан (`undefined` или `""`), сработает правая часть `poke_data.login`.

### Опциональная цепочка `?.` (Optional Chaining)

Что произойдёт, если обратиться к `req.body.card_number`, когда `req.body` внезапно равен `undefined` или `null`? JavaScript мгновенно упадёт с ошибкой:
`TypeError: Cannot read properties of undefined (reading 'card_number')`.

Оператор **`?.`** защищает от этого: если слева от `?.` оказалось `null` или `undefined`, выражение не падает, а аккуратно возвращает `undefined`.

```javascript
// Опасно, если req.body не пришёл:
// if (req.body.card_number === poke_data.card_number)

// Безопасно с ?.:
if (req.body?.card_number === poke_data.card_number) {
    // ...
}
```

В реальном [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L24-L27) это сочетается ещё и с проверкой типа `req.body` (иногда тело запроса приходит строкой JSON, а не объектом):

```javascript
cy.intercept('POST', 'https://lavka.pokemonbattle.ru/luhn_check', (req) => {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (body?.card_number === poke_data.card_number) {
        req.alias = 'luhnCheckValid';
    }
});
```

Здесь `body?.card_number` гарантирует: даже если `body` окажется пустым, перехватчик не сломает тест исключением.

---

## 8. Главный подвох Cypress: почему `const text = cy.get('#id').text()` не работает

Это ошибка №1 почти каждого новичка, который переходит в Cypress из классического программирования.

Попытка написать так **не сработает**:

```javascript
// НЕ РАБОТАЕТ!
const headerText = cy.get('#messageHeader').text();
console.log(headerText);
```

Сразу по двум причинам:

1. **Команды `cy.*` не возвращают элемент или текст.**
   `cy.get('#messageHeader')` не бежит искать элемент на странице прямо в момент вызова. Эта команда лишь **кладёт задачу в очередь команд Cypress** (*Command Queue*) и возвращает объект цепочки (*Chainable*), у которого даже нет метода `.text()`.
2. **Асинхронное выполнение.**
   Весь ваш JS-код внутри `it(...)` выполняется за доли миллисекунды — он только *составляет план* (очередь). А реальные клики, ввод текста и поиск элементов Cypress начинает выполнять **после** того, как JS-функция `it(...)` уже закончила собирать очередь.

```mermaid
sequenceDiagram
    participant JS as "Ваш JS-код в it()"
    participant Queue as "Очередь команд Cypress"
    participant DOM as "Страница в браузере"

    Note over JS,Queue: Фаза 1: Синхронная постановка в очередь
    JS->>Queue: 1. cy.visit('/')
    JS->>Queue: 2. cy.get('#mail').type(...)
    JS->>Queue: 3. cy.get('#messageHeader')
    JS->>Queue: 4. .then(($el) => ...)
    Note over JS: Обычный console.log() здесь сработает РАНЬШЕ шагов 1-4!

    Note over Queue,DOM: Фаза 2: Поочерёдное выполнение Cypress
    Queue->>DOM: Открывает '/'
    Queue->>DOM: Ищет #mail и вводит текст
    Queue->>DOM: Находит #messageHeader (ждет появления)
    Queue->>JS: Передаёт найденный элемент в .then(($el) => ...)
```

### Как сделать правильно: `.then()`

Чтобы поработать с реальным результатом команды Cypress (DOM-элементом, текстом, ответом `cy.request()` или переменными `cy.env()`), используйте **`.then(...)`**. Код внутри `.then()` выполнится строго после того, как до него дойдёт очередь:

```javascript
// Правильный способ получить текст элемента:
cy.get('#messageHeader').then(($el) => {
    const text = $el.text(); // $el — это jQuery-объект, у него есть .text()
    expect(text).to.include('Авторизация прошла успешно');
});
```

А ещё чаще `.then()` вообще не нужен — для проверок текста достаточно встроенных команд и утверждений Cypress:

```javascript
cy.get(result_page.title)
  .should('be.visible')
  .and('contain', 'Авторизация прошла успешно');
```

Но если вам нужно прочитать значения из `cy.env()` или обработать ответ API, `.then()` обязателен — именно так сделано в [`../new_cypress/cypress/e2e/poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L6) и [`../new_cypress/cypress/support/commands.js`](../new_cypress/cypress/support/commands.js#L4):

```javascript
cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(({ USER_LOGIN, USER_PASSWORD }) => {
    const login = USER_LOGIN || poke_data.login;
    // весь дальнейший сценарий использует login внутри .then()
});
```

---

## Что дальше?

Теперь, когда базовый синтаксис JavaScript понятен, переходите к следующему разделу:
👉 [02. Теория тестирования и архитектура Cypress](./02_testing_theory_and_cypress.md)
