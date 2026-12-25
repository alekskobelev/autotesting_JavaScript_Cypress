// Учебный пример 10: Валидация JSON-контракта ответа API
describe('Пример 10: Проверка контракта JSON (схемы)', () => {
  function validateOrderContract(order) {
    const errors = [];
    if (!order || typeof order !== 'object') errors.push('order должен быть объектом');
    if (typeof order.id !== 'number') errors.push('id должен быть number');
    if (typeof order.title !== 'string' || !order.title.trim()) errors.push('title должен быть непустой строкой');
    if (!['paid', 'pending', 'failed'].includes(order.status)) errors.push(`недопустимый status: ${order.status}`);
    if (typeof order.price !== 'number' || order.price < 0) errors.push('price должен быть >= 0');
    return errors;
  }

  it('Проходит проверку для корректного ответа API', () => {
    const validOrder = { id: 101, title: 'Дина-бот #1', status: 'paid', price: 6000 };
    expect(validateOrderContract(validOrder)).to.deep.equal([]);
  });

  it('Ловит нарушение контракта (неверный тип и статус)', () => {
    const brokenOrder = { id: '101', title: '', status: 'unknown', price: -5 };
    const errors = validateOrderContract(brokenOrder);
    expect(errors).to.have.length(4);
  });
});
