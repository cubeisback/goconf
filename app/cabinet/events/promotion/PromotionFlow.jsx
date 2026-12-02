'use client';

import { useMemo, useState, useEffect, useRef, useId } from 'react';
import Link from 'next/link';
import PlusIcon from '@/public/images/svg/plus_icon.svg';
import MinusIcon from '@/public/images/svg/minus_icon.svg';
import axios from 'axios';
import { getApiUrl } from '@/functions/functions';
import { useAuthStore } from '@/store/useAuthStore';
import { normalizePromotionOptions } from './apiData.mjs';
import { buildPromotionOrder, createPromotionOrder, validateLegalInfo, LEGAL_FIELDS } from './checkout.mjs';
import { input } from '@/styles/ui';
import { todayDay, formatDay, periodPrice } from './calculations.mjs';
import { Flow, Steps, Option, Topics, Topic, Receipt, ReceiptRow, Price, Term, Total, Actions, Action, Back, Payment, ErrorMessage, LegalFields } from './styles';

const money = value => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const daysLabel = days => `${days} ${days % 10 === 1 && days !== 11 ? 'день' : days % 10 >= 2 && days % 10 <= 4 && (days < 12 || days > 14) ? 'дня' : 'дней'}`;

function Duration({ name, choices, value, onChange }) {
  const index = choices.indexOf(value);
  return <Term>
    <button type="button" aria-label={`Уменьшить срок: ${name}`} disabled={index <= 0} onClick={() => onChange(choices[index - 1])}><MinusIcon /></button>
    <output aria-label={`Срок: ${name}`}>{daysLabel(value)}</output>
    <button type="button" aria-label={`Увеличить срок: ${name}`} disabled={index < 0 || index >= choices.length - 1} onClick={() => onChange(choices[index + 1])}><PlusIcon /></button>
  </Term>;
}

function Cost({ quote }) {
  if (!quote) return <Price>Цена недоступна</Price>;
  return <Price>
    {quote.old > quote.price && <del>{money(quote.old)} руб.</del>}
    {money(quote.price)} руб.
    {quote.old > quote.price && <small>Экономия {money(quote.old - quote.price)} руб.</small>}
  </Price>;
}

function PeriodNote({ start, days, eventDay, quote }) {
  return <>
    <small>{formatDay(start)} — {formatDay(start + days)}</small>
    {start + days === eventDay && <small>Максимальный срок — до начала события {formatDay(eventDay)}.</small>}
    {quote && days < quote.packageDays && <small>Стоимость пакета на {daysLabel(quote.packageDays)}.</small>}
  </>;
}

export default function PromotionFlow({ event, onBack }) {
  const token = useAuthStore(state => state.token);
  const [result, setResult] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const checkoutPending = useRef(false);
  useEffect(() => {
    let controller;
    const load = async () => {
      if (checkoutPending.current) return;
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setLoadError('');
      if (!token) { setLoadError('Войдите в аккаунт владельца события.'); return; }
      try {
        const [options, slider] = await Promise.allSettled([
          axios.get(getApiUrl('/backend/wp-json/account/v2/promotion/options/'), {
            params: { id: event.id }, headers: { Authorization: `Bearer ${token}` }, signal,
          }),
          axios.get(getApiUrl('/backend/wp-json/account/v2/promotion/tariffs/'), { signal }),
        ]);
        if (signal.aborted || checkoutPending.current) return;
        if (options.status === 'rejected') throw options.reason;
        const raw = options.value.data;
        if (String(raw?.event?.id) !== String(event.id)) throw new Error('Сервер вернул данные другого события.');
        const tariffs = { slider: slider.status === 'fulfilled' ? slider.value.data : undefined };
        normalizePromotionOptions(raw, todayDay(), tariffs);
        setResult({ raw, tariffs, today: todayDay(), eventId: event.id });
      } catch (error) {
        if (!signal.aborted && !checkoutPending.current) setLoadError(error.response?.data?.message || error.message || 'Не удалось загрузить опции продвижения.');
      }
    };
    setResult(null);
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener('focus', load);
    return () => { controller?.abort(); clearInterval(timer); window.removeEventListener('focus', load); };
  }, [event.id, token, attempt]);
  if (loadError) return <Flow><h1>Опции для продвижения</h1><ErrorMessage role="alert">{loadError}</ErrorMessage><Actions><Back $button onClick={onBack}>Назад</Back><Action $button onClick={() => setAttempt(value => value + 1)}>Повторить</Action></Actions></Flow>;
  if (!result || result.eventId !== event.id) return <Flow aria-busy="true"><h1>Опции для продвижения</h1><p>Загружаем доступные опции…</p><Back $button onClick={onBack}>Назад</Back></Flow>;
  return <PromotionForm key={event.id} event={event} token={token} result={result} onBack={onBack} onCheckoutStateChange={active => { checkoutPending.current = active; }} />;
}

function PromotionForm({ event, token, result, onBack, onCheckoutStateChange }) {
  const { today } = result;
  const data = useMemo(() => normalizePromotionOptions(result.raw, today, result.tariffs), [result, today]);
  const [step, setStep] = useState(1);
  const [slider, setSlider] = useState(() => data.sliderChoices.length > 0);
  const [pinning, setPinning] = useState(false);
  const [selected, setSelected] = useState(() => data.topics.filter(topic => topic.checked && topic.status.selectable).map(topic => topic.id));
  const [durations, setDurations] = useState({});
  const [pay, setPay] = useState('pay_tochka');
  const [submitting, setSubmitting] = useState(false);
  const sending = useRef(false);
  const form = useRef(null);
  const legalId = useId();
  const [info, setInfo] = useState({ name: '', address: '', inn: '', kpp: '' });
  const [legalErrors, setLegalErrors] = useState({});
  const [legalLoading, setLegalLoading] = useState(false);
  const [legalWarning, setLegalWarning] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (pay !== 'pay_ur') return;
    const controller = new AbortController();
    setLegalLoading(true);
    setLegalWarning('');
    axios.get(getApiUrl('/backend/wp-json/account/v2/promotion/ur_info/'), {
      headers: { Authorization: `Bearer ${token}` }, signal: controller.signal, timeout: 15000,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setInfo(previous => Object.fromEntries(LEGAL_FIELDS.map(key => [key, previous[key].trim() ? previous[key] : typeof data?.[key] === 'string' ? data[key] : ''])));
    }).catch(() => {
      if (!controller.signal.aborted) setLegalWarning('Не удалось загрузить сохранённые реквизиты. Заполните их вручную.');
    }).finally(() => { if (!controller.signal.aborted) setLegalLoading(false); });
    return () => controller.abort();
  }, [pay, token]);
  useEffect(() => {
    if (!data.sliderChoices.length) setSlider(false);
    setSelected(previous => {
      const available = previous.filter(id => data.topics.some(topic => topic.id === id && topic.status.selectable));
      return available.length === previous.length ? previous : available;
    });
  }, [data]);
  const { sliderRates, pinningRates, sliderChoices } = data;
  const pinPriceDays = pinningRates[7]?.price ? 7 : Object.keys(pinningRates).map(Number).sort((a, b) => a - b).find(days => pinningRates[days]?.price);
  const weeklyPinPrice = pinningRates[pinPriceDays]?.price;
  const pinPriceTerm = pinPriceDays === 7 ? 'неделю' : daysLabel(pinPriceDays);
  const chosenTopics = data.topics.filter(topic => selected.includes(topic.id));
  const termValue = (key, choices, defaultDays) => choices.includes(durations[key]) ? durations[key] : choices.includes(defaultDays) ? defaultDays : choices[0];
  const changeTerm = (key, days) => setDurations(prev => ({ ...prev, [key]: days }));
  const sliderDays = termValue('slider', sliderChoices, data.sliderDefault);
  const sliderQuote = periodPrice(sliderDays, sliderRates);
  const topicRows = chosenTopics.map(topic => {
    const available = topic.status;
    const choices = topic.choices;
    const days = termValue(topic.id, choices, topic.defaultDays);
    return { topic, available, choices, days, quote: periodPrice(days, pinningRates) };
  });
  const valid = (slider || pinning) && (!slider || sliderChoices.length > 0) && (!pinning || (topicRows.length > 0 && topicRows.length === selected.length && topicRows.every(row => row.available.selectable)));
  const total = (slider ? sliderQuote?.price || 0 : 0) + (pinning ? topicRows.reduce((sum, row) => sum + (row.quote?.price || 0), 0) : 0);
  const quotesReady = (!slider || sliderQuote) && (!pinning || topicRows.every(row => row.quote));

  const enablePinning = checked => {
    setPinning(checked);
    if (checked && !selected.length) {
      const primary = data.topics.find(topic => (topic.checked || topic.primary || data.topics.length === 1) && topic.status.selectable);
      if (primary) setSelected([primary.id]);
    }
  };
  const next = () => {
    if (!valid || !quotesReady) { setError('Выберите доступные опции и срок с действующим тарифом.'); return; }
    setError(''); setStep(2);
  };

  const submit = async eventObject => {
    eventObject.preventDefault();
    if (sending.current) return;
    setError('');
    if (!valid || !quotesReady) { setError('Выберите доступные опции и срок с действующим тарифом.'); return; }
    const fieldErrors = pay === 'pay_ur' ? validateLegalInfo(info) : {};
    setLegalErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) {
      form.current?.elements.namedItem(Object.keys(fieldErrors)[0])?.focus();
      return;
    }
    let payload;
    try {
      payload = buildPromotionOrder({ eventId: event.id, sliderDays: slider ? sliderDays : null, pins: pinning ? topicRows.map(row => ({ id: row.topic.id, days: row.days })) : [], pay, info });
    } catch (validation) { setError(validation.message); return; }
    sending.current = true;
    setSubmitting(true);
    onCheckoutStateChange(true);
    try {
      const checkout = await createPromotionOrder({ client: axios, baseUrl: getApiUrl('/backend/wp-json/account/v2/promotion'), token, payload });
      if (checkout.url) window.location.assign(checkout.url);
    } catch (requestError) {
      const status = requestError.response?.status;
      if (status >= 400 && status < 500) {
        setError(typeof requestError.response?.data?.message === 'string' ? requestError.response.data.message : 'Проверьте выбранные опции и реквизиты.');
      } else {
        console.error('Ошибка запроса оплаты:', status || requestError.message);
      }
    } finally {
      sending.current = false;
      setSubmitting(false);
      onCheckoutStateChange(false);
    }
  };

  return <Flow data-promotion-flow="api">
    <h1>{step === 1 ? 'Опции для продвижения' : 'Подтверждение покупки'}</h1>
    <fieldset disabled={submitting}>
    <Steps>
      <button type="button" data-active={step === 1} data-complete={step === 2} onClick={() => setStep(1)}>Выбор опций</button><span />
      <button type="button" data-active={step === 2} onClick={next}>Подтверждение покупки</button>
    </Steps>
    {step === 1 && <>
      <small>Событие</small><h2>{data.title}</h2>
      {data.eventDay <= today && <ErrorMessage>Событие уже началось — продвижение недоступно.</ErrorMessage>}
      <Option><input type="checkbox" checked={slider} disabled={!sliderChoices.length} onChange={e => setSlider(e.target.checked)} /><div>
        <p>Размещение в сквозном слайдере <b>«Интересные события»</b></p>
        <small>Срок размещения — <b>от 7 до 28 дней, до начала события</b></small>
        <small>Стоимость услуги — <b>{sliderRates[7]?.price ? `от ${money(sliderRates[7].price)} рублей` : 'тариф недоступен'}</b></small>
        {data.sliderUntil > today && <small>Уже размещено до {formatDay(data.sliderUntil)}. Выбранный срок продлит размещение.</small>}
        {!sliderChoices.length && <small>Размещение на доступные сроки сейчас невозможно.</small>}
      </div></Option>
      <Option><input type="checkbox" checked={pinning} onChange={e => enablePinning(e.target.checked)} /><div>
        <p>Закрепление события в списке <b>«Топ тематики»</b></p>
        <small>Срок размещения — <b>на доступные сроки до даты события</b></small>
        <small>Стоимость услуги — <b>{weeklyPinPrice ? `от ${money(weeklyPinPrice)} рублей за ${pinPriceTerm}` : 'тариф недоступен'}</b> за каждую тематику</small>
      </div></Option>
      {pinning && <Topics>
        <header><p>В каких тематиках закрепить? <span style={{ color: '#6c6c71' }}>Можно выбрать несколько</span></p>
          <small>Показаны тематики из карточки события. <Link href={`/cabinet/events/edit/?id=${event.id}`}>Изменить тематики события</Link></small>
        </header>
        {data.topics.map(topic => {
          const status = topic.status;
          const hasPeriod = topic.choices.length > 0;
          const disabled = !status.selectable || !hasPeriod;
          const checked = selected.includes(topic.id);
          return <Topic key={topic.id} $selected={checked} $disabled={disabled} $state={status.renewal ? 'renewal' : !status.selectable ? 'full' : status.free === 1 ? 'last' : 'free'}>
            <input type="checkbox" checked={checked} disabled={disabled} onChange={() => setSelected(prev => checked ? prev.filter(id => id !== topic.id) : [...prev, topic.id])} />
            <div><header><span>{topic.name}</span>{topic.primary && <em>Основная</em>}<strong>{weeklyPinPrice ? `${money(weeklyPinPrice)} ₽ за ${pinPriceTerm}` : 'Тариф недоступен'}</strong></header>
              <small>{status.renewal ? `Уже закреплено до ${formatDay(status.start)}${hasPeriod ? ' — отметьте, чтобы продлить' : ' — продление недоступно'}` : !status.selectable ? status.next ? `Мест нет · ближайшее освободится ${formatDay(status.next)}` : 'Закрепление сейчас недоступно.' : status.free != null ? `${status.free === 1 ? 'Осталось 1 место' : `Свободно ${status.free} места`} из ${status.limit}` : 'Доступно для закрепления'}</small>
            </div>
          </Topic>;
        })}
        {!data.topics.length && <p>У события нет тематик. <Link href={`/cabinet/events/edit/?id=${event.id}`}>Добавьте тематики в карточку события</Link>, чтобы подключить закрепление.</p>}
        <footer><small>Выбрано тематик: {selected.length}{weeklyPinPrice ? ` · ${money(selected.length * weeklyPinPrice)} ₽ за ${pinPriceTerm}` : ''}. Срок по каждой тематике выберете на следующем шаге.</small></footer>
      </Topics>}
      {error && <ErrorMessage role="alert">{error}</ErrorMessage>}
      <Actions><Back $button type="button" onClick={onBack}>Назад</Back><Action $button type="button" onClick={next} disabled={!valid || !quotesReady}>Перейти к оплате</Action></Actions>
    </>}
    {step === 2 && <>
      <Receipt>
        <small>Промежуточный итог</small>
        {slider && <ReceiptRow>
          <div>Размещение в сквозном слайдере «Интересные события»<PeriodNote start={data.sliderStart} days={sliderDays} eventDay={data.eventDay} quote={sliderQuote} /></div>
          <Duration name="Слайдер" choices={sliderChoices} value={sliderDays} onChange={days => changeTerm('slider', days)} /><Cost quote={sliderQuote} />
        </ReceiptRow>}
        {pinning && <>
          <div style={{ borderTop: slider ? '1px solid #f5f7fa' : undefined, paddingTop: 24 }}>
			Закрепление события в списке «Топ тематики»
            <small style={{ marginTop: 6 }}>Событие начнётся {formatDay(data.eventDay)} — закрепление действует не дольше этой даты.</small>
          </div>
          {topicRows.map(({ topic, available, choices, days, quote }) => <ReceiptRow key={topic.id}>
            <div>{topic.name}<PeriodNote start={available.start} days={days} eventDay={data.eventDay} quote={quote} /></div>
            <Duration name={topic.name} choices={choices} value={days} onChange={value => changeTerm(topic.id, value)} /><Cost quote={quote} />
          </ReceiptRow>)}
        </>}
        <Total>Итого: <strong data-promotion-total>{money(total)} руб.</strong></Total>
      </Receipt>
      <form ref={form} onSubmit={submit} noValidate aria-busy={submitting}>
        <small>Способ оплаты</small>
        <Payment><input type="radio" name="promotion-pay" checked={pay === 'pay_tochka'} onChange={() => setPay('pay_tochka')} />Оплата картой или QR-кодом</Payment>
        <Payment><input type="radio" name="promotion-pay" checked={pay === 'pay_ur'} onChange={() => setPay('pay_ur')} />Оплата по счету для юр.лиц</Payment>
        {pay === 'pay_ur' && <>
          <p>Юридическая информация для выставления счёта</p>
          {legalLoading && <small role="status">Загружаем реквизиты…</small>}
          {legalWarning && <ErrorMessage role="alert">{legalWarning}</ErrorMessage>}
          <LegalFields>{[
            ['name', 'Юридическое наименование'], ['address', 'Юридический адрес'], ['inn', 'ИНН'], ['kpp', 'КПП'],
          ].map(([key, label]) => <div key={key}>
            <label htmlFor={`${legalId}-${key}`}>{label}{key === 'kpp' && info.inn.length === 12 ? ' (при наличии)' : ''}</label>
            <input id={`${legalId}-${key}`} name={key} className={input} value={info[key]} inputMode={key === 'inn' || key === 'kpp' ? 'numeric' : undefined} aria-invalid={Boolean(legalErrors[key])} aria-describedby={legalErrors[key] ? `${legalId}-${key}-error` : undefined} onChange={eventObject => {
              const value = key === 'inn' || key === 'kpp' ? eventObject.target.value.replace(/\D/g, '').slice(0, key === 'inn' ? 12 : 9) : eventObject.target.value;
              setInfo(previous => ({ ...previous, [key]: value }));
              setLegalErrors(previous => ({ ...previous, [key]: undefined }));
            }} />
            {legalErrors[key] && <small data-error id={`${legalId}-${key}-error`}>{legalErrors[key]}</small>}
          </div>)}</LegalFields>
        </>}
        {error && <ErrorMessage role="alert">{error}</ErrorMessage>}
        <Actions><Back $button type="button" onClick={() => setStep(1)}>Назад</Back><Action $button type="submit" disabled={submitting || !valid || !quotesReady || (pay === 'pay_ur' && legalLoading)}>{submitting ? 'Создаём заказ…' : pay === 'pay_ur' ? 'Получить счёт' : 'Подтвердить'}</Action></Actions>
        <small>Нажимая «{pay === 'pay_ur' ? 'Получить счёт' : 'Подтвердить'}», вы соглашаетесь с условиями <Link href="/offer" target="_blank">публичной оферты</Link></small>
      </form>
    </>}
    </fieldset>
  </Flow>;
}
