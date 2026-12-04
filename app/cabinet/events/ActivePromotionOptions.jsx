'use client';

import { useId, useRef, useState, useEffect, useLayoutEffect } from 'react';
import styled from '@emotion/styled';
import { Button } from '@/styles/ui';
import { formatDay, parseDay } from './promotion/calculations.mjs';

const Section = styled.div`
  margin-bottom: 24px;
  font-size: 14px;
  line-height: 1.16;
  > header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-weight: 500; }
  img { display: block; max-width: none; flex-shrink: 0; }
`;
const Chips = styled.div`display: flex; align-items: flex-start; flex-wrap: wrap; gap: 8px;`;
const Chip = styled.div`
  display: inline-flex; align-items: center; gap: 8px;
  background: #eff2fd; color: #7939f1; border-radius: 8px;
  padding: 4px 8px; min-height: 28px; max-width: 100%; text-align: left;
  font: inherit; line-height: 1.16;
  strong { font-weight: 500; }
  > span:first-child { width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
`;
const TooltipAnchor = styled.span`
  display: inline-flex; position: relative; flex: 0 0 16px; width: 16px; height: 16px;
`;
const InfoButton = styled.button`
  display: flex; align-items: center; justify-content: center;
  border: 0; background: transparent; padding: 0; width: 16px; height: 16px;
  cursor: pointer; border-radius: 50%;
  &:focus-visible { outline: 2px solid #8553f9; outline-offset: 3px; }
`;
const TopicList = styled.div`
  position: absolute; bottom: calc(100% + 8px); right: 0; z-index: 30;
  width: 321px; max-width: calc(100vw - 48px); padding: 8px;
  background: #f5f7fa; border-radius: 8px; color: #6c6c71;
  border: 1px solid #edf2f6; box-shadow: 0 8px 20px rgba(0, 0, 0, .12);
  font-size: 12px; line-height: 1.2;
  display: flex; flex-direction: column; gap: 8px;
  > div { display: flex; align-items: baseline; gap: 8px; }
  > div > span:first-child { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  > div > span:last-child { white-space: nowrap; }
`;
const Badge = styled.div`
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 4px;
  height: 24px; border-radius: 8px; background: #8553f9; color: white;
  font-size: 14px; line-height: 1.16; white-space: nowrap;
  img { display: block; max-width: none; }
`;
export const PromotionCardAction = styled(Button)`
  background: #8553f9;
  p span { color: #fff; }
  &:hover { background: transparent; p span { color: #8553f9; } }
`;

const untilLabel = option => option.until_label || formatDay(parseDay(option.until));
const topicCount = count => `${count} ${count % 10 === 1 && count % 100 !== 11 ? 'тематика' : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? 'тематики' : 'тематик'}`;

export function PromotionBadge() {
  return <Badge><img src="/images/svg/lk-promotion-badge.svg" alt="" />Продвигается</Badge>;
}

export default function ActivePromotionOptions({ options }) {
  const [expanded, setExpanded] = useState(false);
  const [shift, setShift] = useState(0);
  const shiftRef = useRef(0);
  const root = useRef(null);
  const popup = useRef(null);
  const tooltipId = useId();
  const entries = Array.isArray(options) ? options.filter(option => option && typeof option === 'object') : [];
  const slider = entries.find(option => option.type === 'slider');
  const pins = entries.filter(option => option.type === 'pin');
  const themes = pins.flatMap(option => Array.isArray(option.themes) ? option.themes : []);
  const pin = pins[0];
  const isOpen = themes.length > 0 && expanded;

  useEffect(() => {
    if (!expanded) return;
    const dismiss = event => {
      if (!root.current?.contains(event.target)) setExpanded(false);
    };
    const escape = event => { if (event.key === 'Escape') setExpanded(false); };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); };
  }, [expanded]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const position = () => {
      const rect = popup.current?.getBoundingClientRect();
      if (!rect) return;
      const left = rect.left - shiftRef.current;
      const viewport = document.documentElement.clientWidth;
      const fittedLeft = Math.max(16, Math.min(left, viewport - 16 - rect.width));
      shiftRef.current = fittedLeft - left;
      setShift(shiftRef.current);
    };
    position();
    window.addEventListener('resize', position);
    return () => window.removeEventListener('resize', position);
  }, [isOpen]);

  if (!slider && !pin) return null;
  return <Section data-active-promotion-options>
    <header>Активные опции для продвижения:</header>
    <Chips>
      {slider && <Chip><span><img src="/images/svg/lk-promotion-slider.svg" alt="" /></span><span><strong>Слайдер «Интересные события»</strong>{untilLabel(slider) && ` · до ${untilLabel(slider)}`}</span></Chip>}
      {pin && <Chip>
        <span><img src="/images/svg/lk-promotion-pin.svg" alt="" /></span>
        <span><strong>Закреп</strong>{(pin.themes_count || themes.length) > 0 && ` · ${topicCount(pin.themes_count || themes.length)}`}{untilLabel(pin) && ` · до ${untilLabel(pin)}`}</span>
        {themes.length > 0 && <TooltipAnchor ref={root}>
          <InfoButton type="button" aria-label="Тематики и сроки закрепления" aria-expanded={isOpen} aria-controls={isOpen ? tooltipId : undefined} aria-describedby={isOpen ? tooltipId : undefined} onClick={() => setExpanded(value => !value)}>
            <img src="/images/svg/lk-promotion-info.svg" alt="" />
          </InfoButton>
          {isOpen && <TopicList ref={popup} id={tooltipId} role="tooltip" style={{ transform: `translateX(${shift}px)` }}>{themes.map((topic, index) => <div key={topic.id ?? index}><span>{topic.name}</span><span>{untilLabel(topic) && `до ${untilLabel(topic)}`}</span></div>)}</TopicList>}
        </TooltipAnchor>}
      </Chip>}
    </Chips>
  </Section>;
}
