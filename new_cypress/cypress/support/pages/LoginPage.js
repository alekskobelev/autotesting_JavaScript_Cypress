import * as main_page from "../../locators/main_page.json";
import * as result_page from "../../locators/result_page.json";

/**
 * Пример Page Object Model (POM) на ES6-классе для http://127.0.0.1:4173/stand/login.
 * Инкапсулирует локаторы и действия пользователя в одном переиспользуемом классе.
 */
class LoginPage {
    visit() {
        cy.visit("/");
        return this;
    }

    fillEmail(email) {
        cy.get(main_page.email).type(email);
        return this;
    }

    fillPassword(password) {
        cy.get(main_page.password).type(password, { log: false });
        return this;
    }

    submit() {
        cy.get(main_page.login_button).should("not.be.disabled").click();
        return this;
    }

    login(email, password) {
        this.fillEmail(email);
        this.fillPassword(password);
        this.submit();
        return this;
    }

    checkResultMessage(expectedText) {
        cy.get(result_page.title)
            .should("be.visible")
            .and("contain.text", expectedText);
        return this;
    }

    closeResultModal() {
        cy.get(result_page.close).should("be.visible").click();
        cy.get(result_page.title).should("not.be.visible");
        return this;
    }
}

export default new LoginPage();
