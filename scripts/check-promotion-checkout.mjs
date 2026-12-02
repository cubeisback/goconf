import assert from 'node:assert/strict';
import { buildPromotionOrder, createPromotionOrder, validateLegalInfo, paymentUrl } from '../app/cabinet/events/promotion/checkout.mjs';

const event = { id: 5861, title: 'asd1', slug: 'asd1' };
const info = { name: 'Тестовая организация', address: 'Тестовый адрес', inn: '7707083893', kpp: '770701001' };
const payload = buildPromotionOrder({ eventId: event.id, sliderDays: 10, pins: [{ id: '1123', days: 7 }, { id: 1170, days: 14 }], pay: 'pay_tochka' });
assert.deepEqual(payload, { id: 5861, tariff: 0, pay: 'pay_tochka', promo: 'cost_14', promo_days: 10, pin: [{ id: 1123, days: 7 }, { id: 1170, days: 14 }] });
assert.equal('total' in payload, false);
assert.equal('info' in payload, false);
assert.deepEqual(buildPromotionOrder({ eventId: 5861, sliderDays: 5, pay: 'pay_tochka' }), { id: 5861, tariff: 0, pay: 'pay_tochka', promo: 'cost_7', promo_days: 5 });
assert.deepEqual(buildPromotionOrder({ eventId: 5861, pins: [{ id: 1123, days: 7 }], pay: 'pay_ur', info: { ...info, name: ` ${info.name} ` } }).info, info);
assert.deepEqual(validateLegalInfo(info), {});
assert.deepEqual(validateLegalInfo({ ...info, inn: '123456789012', kpp: '' }), {});
assert.ok(validateLegalInfo({ ...info, inn: '123' }).inn);
assert.ok(validateLegalInfo({ ...info, kpp: '' }).kpp);
for (const options of [
  { sliderDays: 0 }, { sliderDays: 29 }, { pins: [] },
  { pins: [{ id: 1123, days: 7 }, { id: 1123, days: 14 }] },
  { pins: [{ id: 'invalid', days: 7 }] },
]) assert.throws(() => buildPromotionOrder({ eventId: 5861, pay: 'pay_tochka', ...options }));
assert.equal(paymentUrl('javascript:alert(1)'), null);
assert.equal(paymentUrl('data:text/html,test'), null);
assert.equal(paymentUrl(''), null);
assert.equal(paymentUrl('/backend/invoice.pdf'), 'https://goconf.ru/backend/invoice.pdf');

const baseUrl = 'https://goconf.ru/backend/wp-json/account/v2/promotion';
const failure = status => ({ response: { status, data: { message: 'Ошибка сервера' } } });
function client(result) {
  const calls = { get: [], post: [] };
  return {
    calls,
    async get() { calls.get.push(true); throw new Error('Checkout must not request history'); },
    async post(url, data, config) {
      calls.post.push({ url, data, config });
      if (result?.response || result instanceof Error) throw result;
      return { data: result };
    },
  };
}
const execute = async api => {
  const result = await createPromotionOrder({ client: api, baseUrl, token: 'test-token', payload });
  assert.equal(api.calls.post.length, 1);
  assert.equal(api.calls.post[0].url, `${baseUrl}/add/`);
  assert.equal(api.calls.post[0].config.headers.Authorization, 'Bearer test-token');
  assert.deepEqual(api.calls.post[0].data, payload);
  assert.equal(api.calls.get.length, 0);
  return result;
};
const card = await execute(client({ redirect: 'https://merch.tochka.com/order/test', order_id: 111 }));
assert.deepEqual(card, { url: 'https://merch.tochka.com/order/test' });
const invoice = await execute(client({ link: 'https://goconf.ru/backend/invoice.pdf' }));
assert.equal(invoice.url, 'https://goconf.ru/backend/invoice.pdf');
assert.deepEqual(await execute(client({})), { url: null });
for (const error of [failure(400), failure(500), new Error('timeout')]) {
  const api = client(error);
  await assert.rejects(createPromotionOrder({ client: api, baseUrl, token: 'test-token', payload }), thrown => thrown === error);
  assert.equal(api.calls.post.length, 1);
  assert.equal(api.calls.get.length, 0);
}
console.log('Checkout checks passed: slider actual days, pin/mixed payloads, legal details, direct payment links, errors propagate, no history requests or automatic retries.');
