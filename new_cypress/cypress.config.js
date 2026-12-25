const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'b6k7dp',
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    viewportHeight: 1080,
    viewportWidth: 1920,
    blockHosts: ["*mc.yandex.ru"],
    baseUrl: "http://127.0.0.1:4173/stand/login",
    excludeSpecPattern: ["**/skelet.cy.js"]
  },
});

// Все параметры конфига: https://docs.cypress.io/guides/references/configuration
