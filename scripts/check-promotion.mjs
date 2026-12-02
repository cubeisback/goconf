import assert from 'node:assert/strict';
import { parseDay, periodChoices, periodPrice, normalizeRates, todayDay } from '../app/cabinet/events/promotion/calculations.mjs';
import { normalizePromotionOptions, availablePeriods } from '../app/cabinet/events/promotion/apiData.mjs';
import { allowsDevelopmentFeatures } from '../lib/developmentFeatures.js';

const today = parseDay('26.11.2026');
assert.equal(parseDay('2026-11-26'), today);
assert.equal(parseDay('20261126'), today);
assert.equal(parseDay('20260231'), null);
assert.equal(parseDay('31.02.2026'), null);
assert.equal(parseDay(''), null);
assert.equal(todayDay(new Date('2026-11-25T22:00:00Z')), today);
for (const [remaining, expected] of [
  [0, []], [-2, []], [5, [5]], [7, [7]], [10, [7, 10]],
  [14, [7, 14]], [18, [7, 14, 18]], [28, [7, 14, 21, 28]], [40, [7, 14, 21, 28]],
]) assert.deepEqual(periodChoices(today, today + remaining), expected);

const rates = normalizeRates({ cost_7: { old: 1000, new: 1000 }, cost_14: { old: 2000, new: 1800 }, cost_21: { old: 3000, new: 2400 }, cost_28: { old: 4000, new: 2800 } });
for (const [days, price, packageDays] of [[5, 1000, 7], [7, 1000, 7], [10, 1800, 14], [14, 1800, 14], [18, 2400, 21], [28, 2800, 28]]) {
  assert.equal(periodPrice(days, rates).price, price);
  assert.equal(periodPrice(days, rates).packageDays, packageDays);
}
assert.equal(periodPrice(0, rates), null);
assert.equal(periodPrice(29, rates), null);
assert.equal(periodPrice(7, normalizeRates({})), null);
const pinRates = normalizeRates({ pin_cost_7: { new: '1000', old: '' }, pin_cost_14: { new: '1800', old: '2000' } }, undefined, 'pin_cost');
assert.equal(periodPrice(7, pinRates).price, 1000);
assert.equal(periodPrice(14, pinRates).price, 1800);
assert.equal(periodPrice(14, pinRates).old, 2000);
assert.equal(periodPrice(21, pinRates), null);
const shortPinRates = normalizeRates({ pin_cost_2: { new: '1000', old: '' }, pin_cost_17: { new: '2229', old: '2500' } }, undefined, 'pin_cost');
assert.deepEqual(periodPrice(2, shortPinRates), { price: 1000, old: null, packageDays: 2 });
assert.deepEqual(periodPrice(17, shortPinRates), { price: 2229, old: 2500, packageDays: 17 });
const option = { available: true, max_days: 44, allowed_days: [7, 14, 21, 28], default_days: 7 };
const response = {
  event: { id: 5861, title: 'Событие', date_start: '09.01.2027' },
  tariff: { bought: false, price: 2500 },
  slider: { ...option, active: false, until: null, steps: { cost_7: { new: '2500', old: '' } } },
  pin: { ...option, limit: 3, steps: { pin_cost_7: { new: '1000', old: '' } }, subjects: [] },
};
const empty = normalizePromotionOptions(response, today);
assert.deepEqual(empty.topics, []);
assert.equal(empty.sliderRates[7].price, 2500);
assert.equal(empty.pinningRates[7].price, 1000);
assert.deepEqual(availablePeriods({ ...option, allowed_days: [5, 7, 7, 14, 21, '7', -1, 0, 29] }, today, today + 10), [5, 7]);
assert.deepEqual(availablePeriods({ ...option, available: false }, today, today + 44), []);
assert.deepEqual(availablePeriods({ ...option, max_days: 5, allowed_days: [5, 7] }, today, today + 44), [5]);
assert.deepEqual(availablePeriods({ ...option, allowed_days: null }, today, today + 44), []);
const subject = { ...option, id: 1170, name: 'FMCG', primary: true, checked: true, free: 3, limit: 3, pinned_until: null, next_free: null, extend: false };
const withSubjects = structuredClone(response);
withSubjects.pin.subjects = [subject, { ...subject, id: 2, free: 0, available: false, next_free: '2026-12-01' }, { ...subject, id: 3, free: 0, extend: true, pinned_until: '2026-12-01' }];
const actual = normalizePromotionOptions(withSubjects, today);
assert.equal(actual.topics[0].id, '1170');
assert.equal(actual.topics[0].status.free, 3);
assert.equal(actual.topics[0].checked, true);
assert.equal(actual.topics[1].status.selectable, false);
assert.equal(actual.topics[1].status.next, today + 5);
assert.equal(actual.topics[2].status.renewal, true);
assert.equal(actual.topics[2].status.start, today + 5);
const pinnedToStart = structuredClone(response);
pinnedToStart.event.date_start = '15.01.2027';
pinnedToStart.pin.subjects = [{ ...subject, available: false, checked: false, extend: true, pinned_until: '20270115', max_days: 0, allowed_days: [] }];
const currentPin = normalizePromotionOptions(pinnedToStart, today).topics[0];
assert.equal(currentPin.status.renewal, true);
assert.equal(currentPin.status.start, parseDay('15.01.2027'));
assert.equal(currentPin.status.selectable, false);
assert.deepEqual(currentPin.choices, []);
const short = structuredClone(response);
short.event.date_start = '06.12.2026';
short.slider.allowed_days = [7, 10];
assert.deepEqual(normalizePromotionOptions(short, today).sliderChoices, [7, 10]);
short.slider.active = true;
short.slider.until = '01.12.2026';
assert.deepEqual(normalizePromotionOptions(short, today).sliderChoices, []);
assert.throws(() => normalizePromotionOptions({}, today));
assert.throws(() => normalizePromotionOptions({ ...response, event: { date_start: 'invalid' } }, today));
for (const host of ['localhost:3000', '127.0.0.1:3086', '[::1]:3000', 'dev.goconf.ru']) assert.equal(allowsDevelopmentFeatures(host), true);
for (const host of ['', 'goconf.ru', 'www.goconf.ru', 'example.com', 'dev.example.com']) assert.equal(allowsDevelopmentFeatures(host), false);
assert.equal(allowsDevelopmentFeatures('dev.goconf.ru', 'goconf.ru'), false);
console.log('Promotion checks passed: API contract, empty/available/full topics, renewal, server periods, package prices, date limits, host gate.');
