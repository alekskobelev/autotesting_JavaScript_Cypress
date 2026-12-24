// Учебный пример 05: Фикстуры (cy.fixture) и data-driven генерация тестов
describe('Пример 05: Фикстуры и параметризованные тесты', () => {
  const emailCases = [
    { input: 'qa@test.ru', valid: true },
    { input: 'bad-email', valid: false },
    { input: '', valid: false }
  ];

  emailCases.forEach(({ input, valid }) => {
    it(`Валидация email "${input || '(пусто)'}" -> ${valid ? 'валиден' : 'невалиден'}`, () => {
      const hasAt = input.includes('@') && input.includes('.');
      expect(hasAt).to.eq(valid);
    });
  });

  it('Читает стандартную фикстуру example.json', () => {
    cy.fixture('example.json').then((data) => {
      expect(data).to.be.an('object');
      expect(data).to.have.property('name');
      expect(data).to.have.property('email');
    });
  });
});
