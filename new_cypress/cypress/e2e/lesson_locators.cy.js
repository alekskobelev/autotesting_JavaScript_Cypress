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

   it('Верный пароль и верный логин', function () {
        cy.get(main_page.email).type('student@qa.skb');
        cy.get(main_page.password).type('SkbPass2026!');
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Авторизация прошла успешно');
    })

    it('Верный логин и неверный пароль', function () {
        cy.get(main_page.email).type('student@qa.skb');
        cy.get(main_page.password).type('WrongPassword1!');
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Такого логина или пароля нет');
    })

    it('Неверный логин и верный пароль', function () {
        cy.get(main_page.email).type('other@qa.skb');
        cy.get(main_page.password).type('SkbPass2026!');
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Такого логина или пароля нет');
    })

    it('Валидация на наличие @', function () {
        cy.get(main_page.email).type('studentqa.skb');
        cy.get(main_page.password).type('SkbPass2026!');
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Нужно исправить проблему валидации');
    })

    it('Восстановление пароля', function () {
        cy.get(main_page.forgot_pass_btn).click();
        cy.get(recovery_password_page.email).type('student@qa.skb');
        cy.get(recovery_password_page.send_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Успешно отправили пароль на e-mail');
    })

    it('Приведение логина к строчным буквам', function () {
        cy.get(main_page.email).type('StUdEnT@qa.skb');
        cy.get(main_page.password).type('SkbPass2026!');
        cy.get(main_page.login_button).click();
        cy.get(result_page.title).should('be.visible');
        cy.get(result_page.title).contains('Авторизация прошла успешно');
    })
})
