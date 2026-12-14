# Справочник команд Cypress и разбор примеров проекта

> В первой части главы собрана шпаргалка по основным командам Cypress с примерами из этого репозитория. Во второй части мы проследим эволюцию тестов проекта: от простого линейного скрипта [`lesson.cy.js`](../new_cypress/cypress/e2e/lesson.cy.js) до продвинутого E2E-сценария оплаты [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js).

---

## 1. Справочник основных команд

Все команды ниже используются в реальных файлах папки [`new_cypress/cypress/`](../new_cypress/cypress/).

### Навигация, поиск и действия

| Команда | Назначение | Пример из проекта |
| :--- | :--- | :--- |
| `cy.visit(url)` | Открывает страницу. Если в [`cypress.config.js`](../new_cypress/cypress.config.js) задан `baseUrl`, достаточно передать `'/'` или `'/shop'`. | `cy.visit('/')` (`lesson_baseUrl.cy.js`) |
| `cy.url()` | Получает текущий URL адресной строки (для проверки переходов). | `cy.url().should('include', '/shop')` (`poke.cy.js`) |
| `cy.get(selector)` | Ищет DOM-элемент(ы) по CSS-селектору и автоматически ждёт их появления. | `cy.get(main_page.email)` (`lesson_locators.cy.js`) |
| `cy.contains(text)` | Ищет элемент с текстом или проверяет, что найденный элемент содержит указанный текст. | `cy.get(result_page.title).contains('Авторизация прошла успешно')` |
| `.first()` | Берёт первый элемент из списка, если `cy.get()` нашёл несколько подходящих элементов. | `cy.get(poke_page.available_avatar_buy).first().click()` (`poke.cy.js`) |
| `.type(text, opts)` | Вводит текст в поле ввода. Поддерживает опции `{ log: false }` (скрыть пароль в логе) и `{ delay: 60 }` (пауза 60 мс между клавишами). | `cy.get(poke_page.password).type(password, { log: false })` (`poke.cy.js`) |
| `.click()` | Нажимает на элемент (перед кликом Cypress сам ждёт, пока элемент станет видимым и не перекрытым). | `cy.get(main_page.login_button).click()` |
| `.blur()` | Убирает фокус с текущего поля ввода (полезно, когда форма валидируется по событию потери фокуса). | `cy.get(poke_page.card_name).type(poke_data.card_name).blur()` (`poke.cy.js`) |

#### Подробнее об опциях `.type()`

1. **Скрытие секретов (`{ log: false }`)**:
   ```javascript
   cy.get(poke_page.password).type(password, { log: false });
   ```
   В журнале команд Cypress и на скриншотах вместо пароля отобразится маскированное значение.

2. **Имитация живого набора (`{ delay: 60 }`)**:
   ```javascript
   cy.get(poke_page.card_number).type(poke_data.card_number, { delay: 60 });
   ```
   По умолчанию Cypress печатает символы почти мгновенно. Если фронтенд отправляет запрос к API на каждое нажатие клавиши (как проверка номера карты по алгоритму Луна в `poke.cy.js`), небольшая задержка помогает избежать гонки сетевых запросов или пропуска символов маской ввода.

---

### Проверки (`.should()` и `.and()`)

Метод `.should(...)` проверяет состояние элемента и **автоматически повторяет проверку** (до `defaultCommandTimeout`, по умолчанию 4 секунды), пока условие не станет истинным. Метод `.and(...)` — синоним `.should(...)`, который удобно писать в цепочке.

| Проверка | Что проверяет | Пример из проекта |
| :--- | :--- | :--- |
| `'be.visible'` | Элемент виден пользователю на странице. | `cy.get(result_page.title).should('be.visible')` |
| `'not.be.visible'` | Элемент скрыт (например, модальное окно закрылось). | `cy.get(result_page.title).should('not.be.visible')` |
| `'have.css'` | Значение CSS-свойства элемента. | `cy.get(main_page.forgot_pass_btn).should('have.css', 'color', 'rgb(0, 85, 152)')` |
| `'not.have.class'` | У элемента отсутствует указанный CSS-класс (например, `disable` у кнопки оплаты). | `cy.get(poke_page.pay_button).should('not.have.class', 'disable').click()` |
| `'contain'` | Элемент содержит подстроку текста (удобно в паре с `.and()`). | `cy.get(poke_page.success_title).should('be.visible').and('contain', 'Покупка прошла успешно')` |
| `'include'` | Строка (обычно `cy.url()`) содержит фрагмент. | `cy.url().should('include', '/payment_success')` |
| `'eq'` | Строгое равенство (часто для статуса ответа API). | `cy.wait('@payments').its('response.statusCode').should('eq', 200)` |

---

### Сеть, ожидания и кастомные команды

| Команда | Назначение | Пример из проекта |
| :--- | :--- | :--- |
| `cy.intercept(...)` | Перехватывает (слушает или подменяет) HTTP-запросы браузера. | `cy.intercept('POST', 'https://lavka.pokemonbattle.ru/payments').as('payments')` |
| `.as('alias')` | Присваивает имя (алиас) перехваченному запросу, чтобы потом сослаться на него через `@alias`. | `.as('payments')` или `req.alias = 'luhnCheckValid'` (`poke.cy.js`) |
| `cy.wait('@alias')` | Ждёт завершения конкретного сетевого запроса по его алиасу (вместо слепого `cy.wait(5000)`). | `cy.wait('@payments').its('response.statusCode').should('eq', 200)` |
| `cy.request(...)` | Отправляет прямой HTTP-запрос из тестов (минуя интерфейс браузера, удобно для подготовки данных или API-проверок). | В [`commands.js`](../new_cypress/cypress/support/commands.js#L4): `cy.request('GET', 'https://api.pokemonbattle.me/v2/pokemons?page=1')` |
| `Cypress.Commands.add` | Регистрирует собственную переиспользуемую команду `cy.имяКоманды()`. | `Cypress.Commands.add('logout', () => { ... })` |

#### Пример кастомной команды в `cypress/support/commands.js`

Откройте [`new_cypress/cypress/support/commands.js`](../new_cypress/cypress/support/commands.js#L3-L7):

```javascript
Cypress.Commands.add('logout', () => {
    cy.request('GET', 'https://api.pokemonbattle.me/v2/pokemons?page=1').then((response) => {
        expect(response.status).to.eq(200);
    });
});
```

Любую команду, объявленную через `Cypress.Commands.add('имя', ...)`, можно вызывать в любом `*.cy.js` файле проекта как `cy.имя()`, потому что файл [`cypress/support/e2e.js`](../new_cypress/cypress/support/e2e.js#L17) автоматически импортирует `./commands` перед запуском тестов.

---

## 2. Эволюция проекта: как развивались тесты шаг за шагом

Самый лучший способ научиться писать поддерживаемые тесты — посмотреть, как один и тот же набор проверок для `https://login.qa.studio` постепенно улучшался от файла к файлу.

```mermaid
flowchart LR
    A["1. lesson.cy.js<br/>Всё в одном месте"] --> B["2. lesson_baseUrl.cy.js<br/>Вынесли домен в конфиг"]
    B --> C["3. lesson_before.cy.js<br/>Вынесли старт в beforeEach"]
    C --> D["4. lesson_after.cy.js<br/>Вынесли финал в afterEach"]
    D --> E["5. lesson_locators.cy.js<br/>Локаторы в JSON + 6 кейсов"]
    E --> F["6. lesson_data.cy.js<br/>Тестовые данные в JSON"]
```

### Шаг 1. [`lesson.cy.js`](../new_cypress/cypress/e2e/lesson.cy.js) — «всё написано прямо в тесте»

Первый рабочий вариант (4 кейса):

```javascript
it('Верный пароль и верный логин', function () {
    cy.visit('https://login.qa.studio');
    cy.get('#forgotEmailButton').should('have.css', 'color', 'rgb(0, 85, 152)');
    cy.get('#mail').type('german@dolnikov.ru');
    cy.get('#pass').type('iLoveqastudio1');
    cy.get('#loginButton').click();
    cy.get('#messageHeader').should('be.visible');
    cy.get('#messageHeader').contains('Авторизация прошла успешно');
    cy.get('#exitMessageButton > .exitIcon').should('be.visible');
})
```

**Минусы такого подхода:**
- Полный URL `https://login.qa.studio` продублирован в каждом из 4 `it(...)`.
- Одни и те же стартовые и финальные строки (`cy.visit`, проверка цвета кнопки, проверка иконки закрытия) скопированы 4 раза.
- Если дизайнер поменяет ID `#mail` на `#email`, придётся править его во всех тестах вручную.

---

### Шаг 2. [`lesson_baseUrl.cy.js`](../new_cypress/cypress/e2e/lesson_baseUrl.cy.js) — выносим домен в `cypress.config.js`

В [`cypress.config.js`](../new_cypress/cypress.config.js#L12) добавлен параметр `baseUrl: "https://login.qa.studio"`. Теперь во всех тестах вместо полного адреса используется короткий путь:

```javascript
cy.visit('/');
```

Если завтра тесты нужно переключить с боевого сайта на тестовый стенд, меняется только одна строка в `cypress.config.js`.

---

### Шаг 3. [`lesson_before.cy.js`](../new_cypress/cypress/e2e/lesson_before.cy.js) — убираем дублирование старта в `beforeEach`

Первые две строки каждого теста были одинаковыми. Их вынесли в хук `beforeEach`, который запускается автоматически перед каждым `it(...)`:

```javascript
beforeEach('Начало теста', function () {
    cy.visit('/');
    cy.get('#forgotEmailButton').should('have.css', 'color', 'rgb(0, 85, 152)');
});
```

Теперь внутри `it(...)` остались только шаги самого сценария.

---

### Шаг 4. [`lesson_after.cy.js`](../new_cypress/cypress/e2e/lesson_after.cy.js) — выносим общую финальную проверку в `afterEach`

Каждое сообщение на `login.qa.studio` открывает модальное окно с кнопкой закрытия `#exitMessageButton > .exitIcon`. Проверку этой кнопки вынесли в `afterEach`:

```javascript
afterEach('Конец теста', function () {
    cy.get('#exitMessageButton > .exitIcon').should('be.visible');
});
```

---

### Шаг 5. [`lesson_locators.cy.js`](../new_cypress/cypress/e2e/lesson_locators.cy.js) — выносим селекторы в JSON (паттерн Page Object / Locators)

![Скриншот хуков в lesson_locators.cy.js](../new_cypress/static/hooks.png)
![Скриншот локаторов в main_page.json](../new_cypress/static/locators.png)

Селекторы переехали в три понятных JSON-файла по страницам/блокам:
- [`main_page.json`](../new_cypress/cypress/locators/main_page.json) (`email`, `password`, `login_button`, `forgot_pass_btn`);
- [`recovery_password_page.json`](../new_cypress/cypress/locators/recovery_password_page.json) (`email`, `send_button`);
- [`result_page.json`](../new_cypress/cypress/locators/result_page.json) (`title`, `close`).

В начале [`lesson_locators.cy.js`](../new_cypress/cypress/e2e/lesson_locators.cy.js#L1-L15) они импортируются, а в `afterEach` добавлено не только ожидание видимости крестика, но и реальный клик для закрытия модального окна с проверкой, что заголовок исчез:

```javascript
import * as main_page from "../locators/main_page.json";
import * as recovery_password_page from "../locators/recovery_password_page.json"
import * as result_page from "../locators/result_page.json"

describe('Проверка авторизации', function () {

   beforeEach('Начало теста', function () {
         cy.visit('/');
         cy.get(main_page.forgot_pass_btn).should('have.css', 'color', 'rgb(0, 85, 152)');
           });

   afterEach('Конец теста', function () {
         cy.get(result_page.close).should('be.visible').click();
         cy.get(result_page.title).should('not.be.visible');
        });
```

Также набор расширился с 4 до **6 кейсов**: добавились «Неверный логин и верный пароль» и «Приведение логина к строчным буквам».

---

### Шаг 6. [`lesson_data.cy.js`](../new_cypress/cypress/e2e/lesson_data.cy.js) — выносим тестовые данные в `default_data.json`

![Скриншот тестовых данных в default_data.json](../new_cypress/static/user_data.png)

Чтобы не разбрасывать логины и пароли по коду тестов, их собрали в [`default_data.json`](../new_cypress/cypress/helpers/default_data.json):

```json
{
  "login": "german@dolnikov.ru",
  "password": "iLoveqastudio1",
  "wrong_login": "man@dolnikov.ru",
  "wrong_password": "iLoveqastudio2",
  "invalid_email": "germandolnikov.ru",
  "uppercase_login": "GerMan@Dolnikov.ru"
}
```

И подключили в [`lesson_data.cy.js`](../new_cypress/cypress/e2e/lesson_data.cy.js#L4):

```javascript
import * as data from "../helpers/default_data.json"
```

#### Зачем нужен 6-й кейс (`GerMan@Dolnikov.ru`) и почему он падает?

Посмотрите на последний тест в [`lesson_data.cy.js`](../new_cypress/cypress/e2e/lesson_data.cy.js#L58-L64):

```javascript
    it('Приведение логина к строчным буквам', function () {
        cy.get(main_page.email).type(data.uppercase_login);
        cy.get(main_page.password).type(data.password);
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Авторизация прошла успешно');
    })
```

Email-адрес по стандарту не чувствителен к регистру: пользователь может ввести `GerMan@Dolnikov.ru` с заглавными буквами, а сайт должен привести его к нижнему регистру (`german@dolnikov.ru`) и пустить в аккаунт.
Однако на учебном сайте `login.qa.studio` **есть намеренный баг**: приведение к строчным буквам не выполняется, и сервер отвечает `"Такого логина или пароля нет"`.

Поэтому при запуске `npm run cy:run:login` или `npm run cy:run:data`:
- Кейсы **1–5 проходят** (зелёные).
- Кейс **6 специально падает**, подтверждая, что автотест действительно находит реальный баг на сайте!

---

## 3. Разбор сквозного E2E-теста [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js)

Файл [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js) — пример более сложного реального теста на сайте `https://pokemonbattle.ru`. Он проходит весь пользовательский путь покупки аватара тренера: от входа до страницы подтверждения оплаты.

Разберём его ключевые техники:

### 1. Безопасная работа с логином и паролем (`cy.env`)

```javascript
cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(({ USER_LOGIN, USER_PASSWORD }) => {
    const login = USER_LOGIN || poke_data.login;
    const password = USER_PASSWORD || poke_data.password;

    cy.visit(poke_data.url);

    cy.get(poke_page.email).type(login);
    cy.get(poke_page.password).type(password, { log: false });
    cy.get(poke_page.login_button).click();
```

- Секреты читаются асинхронно через `cy.env(...)` (так как в Cypress `16.5.0` удалён `Cypress.env()`).
- Оператор `||` подставляет значение из `pokemon_data.json`, только если переменная не передана через `cypress.env.json` или `--env`.
- Пароль вводится с `{ log: false }`, чтобы не светить его в логах.

### 2. Переход в лавку и выбор первого доступного аватара

```javascript
cy.get(poke_page.trainer_card).should('be.visible').click();
cy.get(poke_page.shop_button).should('be.visible').click();
cy.url().should('include', '/shop');

cy.get(poke_page.available_avatar_buy).first().click();
cy.url().should('include', '/payment');
```

- Обратите внимание на локатор `shop_button` в [`pokemon_battle_page.json`](../new_cypress/cypress/locators/pokemon_battle_page.json#L6): `"[data-qa=\"shop\"]"` — специальный атрибут для тестов.
- `.first()` выбирает первую кнопку покупки доступного аватара.

### 3. Решение проблемы гонки запросов `/luhn_check` (Race Condition)

На странице `/payment` при вводе номера карты сайт отправляет запрос `POST https://lavka.pokemonbattle.ru/luhn_check` **на каждое нажатие клавиши**. Если печатать слишком быстро:
1. Сначала улетает запрос с неполным номером (`"4276..."`), который сервер отклоняет со статусом `400` и блокирует кнопку оплаты классом `disable`.
2. Следом улетает запрос с полным номером из 16 цифр (`"4276000000000009"`), который возвращает `200` и включает кнопку.
3. Но ответ `400` от раннего запроса может прийти *позже* ответа `200` и снова заблокировать кнопку!

Посмотрите, как элегантно это решено в [`poke.cy.js`](../new_cypress/cypress/e2e/poke.cy.js#L23-L37):

```javascript
cy.intercept('POST', 'https://lavka.pokemonbattle.ru/luhn_check', (req) => {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (body?.card_number === poke_data.card_number) {
        req.alias = 'luhnCheckValid';
    }
});
cy.intercept('POST', 'https://lavka.pokemonbattle.ru/payments').as('payments');

cy.get(poke_page.card_number).type(poke_data.card_number, { delay: 60 });
cy.wait('@luhnCheckValid').its('response.statusCode').should('eq', 200);
cy.get(poke_page.card_date).type(poke_data.card_date);
cy.get(poke_page.card_csv).type(poke_data.card_csv);
cy.get(poke_page.card_name).type(poke_data.card_name).blur();
cy.wait('@luhnCheckValid').its('response.statusCode').should('eq', 200);
cy.get(poke_page.pay_button).should('not.have.class', 'disable').click();
```

Разберём, что здесь происходит:
1. `cy.intercept(...)` проверяет тело запроса (`body?.card_number === poke_data.card_number`) и вешает алиас `'luhnCheckValid'` **только** на запрос с полным 16-значным номером карты.
2. `.type(poke_data.card_number, { delay: 60 })` печатает номер с паузой 60 мс между цифрами, чтобы запросы не обгоняли друг друга.
3. `cy.wait('@luhnCheckValid')` ждёт именно валидный ответ `200` после ввода номера карты и повторно — после ввода имени владельца и снятия фокуса (`.blur()`).
4. Кнопка оплаты нажимается только тогда, когда у неё точно нет класса `disable` (`should('not.have.class', 'disable')`).

### 4. Подтверждение 3DS и проверка оплаты (`/payments`)

```javascript
cy.url().should('include', '/payment_3ds');
cy.get(poke_page.threeds_input).type(poke_data.threeds_code);
cy.get(poke_page.threeds_submit).should('not.have.class', 'disable').click();

cy.wait('@payments').its('response.statusCode').should('eq', 200);
cy.url().should('include', '/payment_success');
cy.get(poke_page.success_title).should('be.visible').and('contain', 'Покупка прошла успешно');
```

Тест не гадает, сколько секунд будет идти оплата, а точно дожидается ответа от `POST /payments` (код `200` с тестовым CVV `"125"` и 3DS-кодом `"56456"` из [`pokemon_data.json`](../new_cypress/cypress/helpers/pokemon_data.json)), после чего проверяет редирект на `/payment_success` и текст `"Покупка прошла успешно"`.

---

**Что дальше?** Переходите к [главе 5: Ограничения Cypress и частые ошибки новичков](./05_limitations_and_pitfalls.md).
