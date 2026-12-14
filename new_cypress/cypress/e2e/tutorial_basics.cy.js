// Учебный автотест «с нуля» для сайта https://login.qa.studio/
// Все сценарии в этом файле должны проходить (зелёный прогон) — без падающих баг-кейсов.

// Импортируем готовые локаторы из JSON-файлов (в JS они превращаются в обычные объекты).
import * as main_page from "../locators/main_page.json";
import * as result_page from "../locators/result_page.json";

// 1. const и объект (Object): храним тестовые данные в одном месте.
const credentials = {
    email: "german@dolnikov.ru",
    // 2. Массив (Array): у этого тестового аккаунта два подходящих пароля, берём первый [0].
    validPasswords: ["iLoveqastudio1", "qa_one_love1"],
    wrongPassword: "wrongPassword123",
};

// Массив объектов с негативными проверками — удобно перебирать циклом forEach.
const negativeCases = [
    {
        name: "неверный пароль",
        email: credentials.email,
        password: credentials.wrongPassword,
        expectedText: "Такого логина или пароля нет",
    },
    {
        name: "email без символа @",
        email: "germandolnikov.ru",
        password: credentials.validPasswords[0],
        expectedText: "Нужно исправить проблему валидации",
    },
];

// 3. Стрелочная функция () => { ... } передаётся в describe(), beforeEach() и it().
describe("Учебный набор: основы JS и Cypress на login.qa.studio", () => {
    // beforeEach выполняется перед КАЖДЫМ тестом it(...) внутри этого describe.
    beforeEach(() => {
        // cy.visit('/') использует baseUrl ("https://login.qa.studio") из cypress.config.js.
        cy.visit("/");

        // Проверяем базовое состояние формы до начала действий:
        // кнопка «Войти» изначально заблокирована (disabled), пока поля пустые.
        cy.get(main_page.login_button).should("be.disabled");
        cy.get(main_page.forgot_pass_btn).should("have.css", "color", "rgb(0, 85, 152)");
    });

    // 4. Шаблонная строка (`... ${выражение} ...`): подставляет значение переменной в заголовок.
    it(`Успешный вход для пользователя ${credentials.email}`, () => {
        // cy.log выводит подсказку в Command Log Cypress UI.
        cy.log(`Вводим логин ${credentials.email} и первый пароль из массива`);

        // Вводим email и проверяем, что кнопка входа всё ещё disabled (пароль пока пуст).
        cy.get(main_page.email).type(credentials.email);
        cy.get(main_page.login_button).should("be.disabled");

        // Вводим пароль (для учебных данных без секретов, но в реальных проектах добавляют { log: false }).
        cy.get(main_page.password).type(credentials.validPasswords[0]);
        cy.get(main_page.login_button).should("not.be.disabled").click();

        // Проверяем появление окна результата и текст внутри него.
        cy.get(result_page.title)
            .should("be.visible")
            .and("contain.text", "Авторизация прошла успешно");

        // Закрываем окно результата и убеждаемся, что оно скрылось.
        cy.get(result_page.close).should("be.visible").click();
        cy.get(result_page.title).should("not.be.visible");
    });

    // 5. Перебор массива negativeCases: из одного шаблона автоматически создаются 2 теста it(...).
    negativeCases.forEach((testCase) => {
        it(`Негативный сценарий: ${testCase.name}`, () => {
            cy.get(main_page.email).type(testCase.email);
            cy.get(main_page.password).type(testCase.password);
            cy.get(main_page.login_button).click();

            // .then() позволяет получить DOM-элемент после выполнения команды Cypress.
            cy.get(result_page.title)
                .should("be.visible")
                .then(($title) => {
                    expect($title.text()).to.include(testCase.expectedText);
                });
        });
    });

    // 6. cy.intercept(): перехват сетевого запроса браузера и ожидание ответа сервера.
    it("Перехват сетевого запроса при загрузке страницы", () => {
        // Настраиваем перехват ДО действия, которое вызывает запрос.
        // Путь '/' без домена автоматически сопоставляется с pathname относительно baseUrl.
        cy.intercept("GET", "/").as("mainPage");

        // Открываем страницу (cy.visit отправляет GET-запрос на /).
        cy.visit("/");

        // Ждём завершения перехваченного запроса @mainPage и проверяем HTTP-статус и тип ответа.
        cy.wait("@mainPage").then((interception) => {
            expect(interception.response.statusCode).to.be.oneOf([200, 304]);
            expect(interception.response.headers["content-type"]).to.include("text/html");
        });
    });
});
