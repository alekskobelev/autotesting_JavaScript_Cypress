import * as poke_page from "../locators/pokemon_battle_page.json";
import * as poke_data from "../helpers/pokemon_data.json";

describe('Покупка аватара в Битве покемонов', function () {
    it('Сквозной E2E тест покупки нового аватара тренера', function () {
        cy.env(['USER_LOGIN', 'USER_PASSWORD']).then(({ USER_LOGIN, USER_PASSWORD }) => {
            const login = USER_LOGIN || poke_data.login;
            const password = USER_PASSWORD || poke_data.password;

            cy.visit(poke_data.url);

            cy.get(poke_page.email).type(login);
            cy.get(poke_page.password).type(password, { log: false });
            cy.get(poke_page.login_button).click();

            cy.get(poke_page.trainer_card).should('be.visible').click();
            cy.get(poke_page.shop_button).should('be.visible').click();
            cy.url().should('include', '/shop');

            cy.get(poke_page.available_avatar_buy).first().click();
            cy.url().should('include', '/payment');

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

            cy.url().should('include', '/payment_3ds');
            cy.get(poke_page.threeds_input).type(poke_data.threeds_code);
            cy.get(poke_page.threeds_submit).should('not.have.class', 'disable').click();

            cy.wait('@payments').its('response.statusCode').should('eq', 200);
            cy.url().should('include', '/payment_success');
            cy.get(poke_page.success_title).should('be.visible').and('contain', 'Покупка прошла успешно');
        });
    });
});
