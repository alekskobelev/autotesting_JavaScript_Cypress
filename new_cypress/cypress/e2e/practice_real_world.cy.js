// Реальная практика: расширенный учебный набор для https://login.qa.studio/
// 4 готовых проходящих теста + 3 шаблона it.skip(...) для заданий 6–8 из docs/06_practice_tasks.md.

import * as main_page from "../locators/main_page.json";
import * as recovery_password_page from "../locators/recovery_password_page.json";
import * as result_page from "../locators/result_page.json";
import loginPage from "../support/pages/LoginPage";

describe("Практика: реальные сценарии на login.qa.studio", () => {
    beforeEach(() => {
        cy.visit("/");
    });

    it("1. Проверка атрибутов формы и состояния кнопки входа", () => {
        // Проверяем HTML-атрибуты полей и ссылки внизу страницы
        cy.get(main_page.email).should("have.attr", "placeholder", "E-mail");
        cy.get(main_page.password).should("have.attr", "type", "password");
        cy.get("a.link")
            .should("be.visible")
            .and("have.attr", "href", "https://qa.studio/");

        // Кнопка «Войти» заблокирована, пока не заполнены оба поля
        cy.get(main_page.login_button).should("be.disabled");
        cy.get(main_page.email).type("german@dolnikov.ru");
        cy.get(main_page.login_button).should("be.disabled");

        // После ввода пароля кнопка становится активной
        cy.get(main_page.password).type("iLoveqastudio1", { log: false });
        cy.get(main_page.login_button).should("not.be.disabled");
    });

    it("2. Полный многошаговый поток восстановления пароля", () => {
        cy.get(main_page.forgot_pass_btn).click();
        cy.get("#forgotForm > .header")
            .should("be.visible")
            .and("contain.text", "Восстановите пароль");

        cy.get(recovery_password_page.email).type("german@dolnikov.ru");
        cy.get(recovery_password_page.send_button).click();

        cy.get(result_page.title)
            .should("be.visible")
            .and("contain.text", "Успешно отправили пароль на e-mail");

        // Закрываем модальное окно и убеждаемся, что вернулись на главную форму входа
        cy.get(result_page.close).should("be.visible").click();
        cy.get(result_page.title).should("not.be.visible");
        cy.get(main_page.email).should("be.visible");
    });

    it("3. Перехват и стаб ответа сервера 500 через cy.intercept()", () => {
        // Настраиваем стаб ошибки 500 на виртуальный эндпоинт /api/mock-error
        cy.intercept("GET", "/api/mock-error", {
            statusCode: 500,
            body: { error: "Internal Server Error" },
        }).as("mock500");

        // Инициируем запрос из окна браузера
        cy.window().then((win) => win.fetch("/api/mock-error"));

        // Проверяем перехваченный статус и тело стаба
        cy.wait("@mock500").then((interception) => {
            expect(interception.response.statusCode).to.eq(500);
            expect(interception.response.body.error).to.eq("Internal Server Error");
        });
    });

    it("4. Гибридная API-проверка доступности страницы через cy.request()", () => {
        cy.request("GET", "/").then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers["content-type"]).to.include("text/html");
        });
    });

    it("5. Использование Page Object (LoginPage) и кэширования cy.session()", () => {
        cy.session("qa-studio-session", () => {
            loginPage
                .visit()
                .login("german@dolnikov.ru", "iLoveqastudio1")
                .checkResultMessage("Авторизация прошла успешно")
                .closeResultModal();
        });

        loginPage.visit();
        cy.get(main_page.email).should("be.visible");
    });

    it("6. Стаб API-ответа из фикстуры example.json и проверка файла через cy.readFile()", () => {
        cy.readFile("cypress/fixtures/example.json").then((fixtureData) => {
            expect(fixtureData.email).to.eq("hello@cypress.io");
        });

        cy.intercept("GET", "/api/profile", { fixture: "example.json" }).as("profileStub");
        cy.window().then((win) => win.fetch("/api/profile"));

        cy.wait("@profileStub").then((interception) => {
            expect(interception.response.statusCode).to.eq(200);
            expect(interception.response.body.email).to.eq("hello@cypress.io");
        });
    });

    // --- Задания 6–8 для самостоятельной практики (уберите .skip после выполнения) ---

    it.skip("Задание 6: Проверка мобильного viewport (375x812) и закрытия формы восстановления", () => {
        // TODO: установите cy.viewport(375, 812)
        // TODO: нажмите main_page.forgot_pass_btn и проверьте видимость '#forgotForm > .header'
        // TODO: закройте форму восстановления кликом по '#exitRestoreButton' и проверьте main_page.email на be.visible
    });

    it.skip("Задание 7: Массовая проверка невалидных email-адресов через цикл", () => {
        // TODO: заведите массив ['plainaddress', 'user@', '@domain.ru']
        // TODO: проверьте валидацию для каждого адреса (сообщение 'Нужно исправить проблему валидации') и закройте окно
    });

    it.skip("Задание 8: Стаб API-ответа с фикстурой example.json", () => {
        // TODO: настройте cy.intercept('GET', '/api/profile', { fixture: 'example.json' }).as('profileStub')
        // TODO: вызовите win.fetch('/api/profile'), дождитесь @profileStub и проверьте body.email === 'hello@cypress.io'
    });
});
