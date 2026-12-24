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
    baseUrl:"https://login.qa.studio",
    excludeSpecPattern: ["**/skelet.cy.js"]
  },
});

// Все параметры конфига: https://docs.cypress.io/guides/references/configuration
