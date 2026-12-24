/// <reference types="cypress" />

declare namespace Cypress {
    interface Chainable {
        /**
         * Legacy-команда из раннего учебного примера для проверки доступности api.pokemonbattle.me.
         */
        logout(): Chainable<void>;
    }
}
