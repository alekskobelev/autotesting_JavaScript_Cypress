// Пример автотеста на TypeScript с интерфейсами, типизацией помощников и JSON-локаторами.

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

describe("TypeScript: проверка авторизации на login.qa.studio", () => {
    const validUser: UserCredentials = {
        email: "german@dolnikov.ru",
        password: "iLoveqastudio1",
    };

    beforeEach(() => {
        cy.visit("/");
        cy.get(main_page.forgot_pass_btn).should("have.css", "color", "rgb(0, 85, 152)");
    });

    it("Успешный вход с типизированными данными и закрытие модального окна", () => {
        submitLogin(validUser);

        cy.get(result_page.title)
            .should("be.visible")
            .and("contain.text", "Авторизация прошла успешно");

        cy.get(result_page.close).should("be.visible").click();
        cy.get(result_page.title).should("not.be.visible");
    });
});
