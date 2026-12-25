import * as dinabotsPage from '../locators/dinabots_page.json';
import * as data from '../helpers/dinabots_data.json';

describe('Покупка дина-бота в магазине qa.skb', () => {
  it('Сквозной E2E тест покупки нового дина-бота', () => {
    cy.intercept('POST', '**/api/v2/luhn_check').as('luhnCheck');
    cy.intercept('POST', '**/api/v2/payments').as('paymentSubmit');

    cy.visit(data.url);

    // Авторизация инженера
    cy.get(dinabotsPage.email).type(data.login);
    cy.get(dinabotsPage.password).type(data.password, { log: false });
    cy.get(dinabotsPage.login_button).click();

    // Профиль и переход в магазин дина-ботов
    cy.get(dinabotsPage.trainer_card).should('be.visible');
    cy.get(dinabotsPage.shop_button).click();

    // Выбор первого доступного дина-бота
    cy.get(dinabotsPage.available_avatar_buy).first().click();

    // Ввод тестовой карты и проверка через /api/v2/luhn_check
    cy.get(dinabotsPage.card_number).type(data.card_number);
    cy.get(dinabotsPage.card_date).type(data.card_date);
    cy.get(dinabotsPage.card_csv).type(data.card_csv);
    cy.get(dinabotsPage.card_name).type(data.card_name);
    cy.get(dinabotsPage.pay_button).click();
    cy.wait('@luhnCheck').its('response.statusCode').should('eq', 200);

    // Подтверждение 3DS
    cy.get(dinabotsPage.threeds_input).type(data.threeds_code);
    cy.get(dinabotsPage.threeds_submit).click();
    cy.wait('@paymentSubmit').its('response.statusCode').should('eq', 200);

    // Проверка успешной покупки
    cy.get(dinabotsPage.success_title).should('be.visible').and('contain', 'Покупка прошла успешно');
  });
});
