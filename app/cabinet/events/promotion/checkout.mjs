import { PERIODS } from './calculations.mjs';

export const LEGAL_FIELDS = ['name', 'address', 'inn', 'kpp'];

export function validateLegalInfo(info = {}) {
  const errors = {};
  if (!String(info.name || '').trim()) errors.name = 'Укажите юридическое наименование.';
  if (!String(info.address || '').trim()) errors.address = 'Укажите юридический адрес.';
  const inn = String(info.inn || '').trim();
  const kpp = String(info.kpp || '').trim();
  if (!/^(\d{10}|\d{12})$/.test(inn)) errors.inn = 'ИНН должен содержать 10 или 12 цифр.';
  if ((inn.length === 10 && !/^\d{9}$/.test(kpp)) || (kpp && !/^\d{9}$/.test(kpp))) {
    errors.kpp = 'КПП организации должен содержать 9 цифр.';
  }
  return errors;
}

export function buildPromotionOrder({ eventId, sliderDays, pins = [], pay, info }) {
  if (!Number.isInteger(Number(eventId)) || Number(eventId) <= 0) throw new Error('Не удалось определить событие.');
  if (!['pay_tochka', 'pay_ur'].includes(pay)) throw new Error('Выберите способ оплаты.');
  const validDays = days => Number.isInteger(days) && days > 0 && days <= 28;
  if (sliderDays != null && !validDays(sliderDays)) throw new Error('Выберите доступный срок размещения в слайдере.');
  if (!Array.isArray(pins) || pins.some(pin => !Number.isInteger(Number(pin.id)) || Number(pin.id) <= 0 || !validDays(pin.days))) {
    throw new Error('Выберите тематики и доступные сроки закрепления.');
  }
  if (sliderDays == null && !pins.length) throw new Error('Выберите хотя бы одну опцию продвижения.');
  if (new Set(pins.map(pin => Number(pin.id))).size !== pins.length) throw new Error('Тематики закрепления не должны повторяться.');
  const payload = {
    id: Number(eventId), tariff: 0, pay,
    promo: sliderDays == null ? '' : `cost_${PERIODS.find(days => days >= sliderDays)}`,
  };
  if (sliderDays != null) payload.promo_days = sliderDays;
  if (pins.length) payload.pin = pins.map(pin => ({ id: Number(pin.id), days: pin.days }));
  if (pay === 'pay_ur') {
    if (Object.keys(validateLegalInfo(info)).length) throw new Error('Проверьте реквизиты для выставления счёта.');
    payload.info = Object.fromEntries(LEGAL_FIELDS.map(key => [key, String(info?.[key] || '').trim()]));
  }
  return payload;
}

export function paymentUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, 'https://goconf.ru');
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

export async function createPromotionOrder({ client, baseUrl, token, payload }) {
  const { data } = await client.post(`${baseUrl}/add/`, payload, {
    headers: { Authorization: `Bearer ${token}` }, timeout: 30000,
  });
  return { url: paymentUrl(payload.pay === 'pay_ur' ? data?.link || data?.redirect : data?.redirect || data?.link) };
}
