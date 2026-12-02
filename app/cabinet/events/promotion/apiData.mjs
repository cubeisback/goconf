import { parseDay, normalizeRates } from './calculations.mjs';

export function availablePeriods(option, start, eventDay) {
  if (!option || option.available !== true || !Array.isArray(option.allowed_days)) return [];
  const maximum = Math.min(28, eventDay - start, Number(option.max_days));
  return [...new Set(option.allowed_days.filter(days => Number.isInteger(days) && days > 0 && days <= maximum))].sort((a, b) => a - b);
}

export function normalizePromotionOptions(raw, today, tariffs = {}) {
  if (!raw?.event || !raw.slider || !raw.pin || !Array.isArray(raw.pin.subjects)) {
    throw new Error('Сервер вернул неполные данные продвижения.');
  }
  const eventDay = parseDay(raw.event.date_start);
  if (eventDay == null) throw new Error('Не удалось определить дату начала события.');
  const sliderUntil = parseDay(raw.slider.until);
  const sliderStart = raw.slider.active && sliderUntil > today ? sliderUntil : today;
  return {
    eventDay,
    title: raw.event.title,
    sliderStart,
    sliderUntil: raw.slider.active ? sliderUntil : null,
    sliderChoices: availablePeriods(raw.slider, sliderStart, eventDay),
    sliderDefault: raw.slider.default_days,
    sliderRates: normalizeRates(tariffs.slider || raw.slider.steps),
    pinningRates: normalizeRates(tariffs.pin || raw.pin.steps, undefined, 'pin_cost'),
    topics: raw.pin.subjects.map(topic => {
      const until = parseDay(topic.pinned_until);
      const renewal = topic.extend === true && until > today;
      const start = renewal ? until : today;
      const choices = raw.pin.available === true ? availablePeriods(topic, start, eventDay) : [];
      return {
        id: String(topic.id), name: topic.name, primary: topic.primary === true,
        checked: topic.checked === true, defaultDays: topic.default_days, choices,
        status: {
          selectable: choices.length > 0, renewal, start,
          free: Number.isInteger(topic.free) ? topic.free : null,
          limit: topic.limit ?? raw.pin.limit,
          next: parseDay(topic.next_free), until,
        },
      };
    }),
  };
}
