"use client"

import { css } from "@emotion/css";
import { Container, ShowMoreBtn } from "@/styles/ui";
import { useTheme } from "@emotion/react";
import { motion } from 'framer-motion';
import { formatDate } from "../functions/functions";
import Link from "next/link";
import EventCover from '@/components/EventCover';

export const EventsFiltered = ({onPage, similar, events, total, loading, onLoadMore, currentPage, title, hideLoadMore, withTopPadding, hasMore, showPinned = false }) => {
    const theme = useTheme();


  const allLoaded = typeof hasMore === 'boolean'
    ? !hasMore
    : (events && total && events.length >= total);
  const useCompactTop = title && !withTopPadding;

    return (
        <div className={css`
            padding: ${useCompactTop ? '0 0 120px' : '120px 0'};

            @media(max-width: 575px) {
                padding: ${useCompactTop ? '0 0 64px' : '64px 0'};
            }
        `}>
            <Container>
                {title ? (
				<div className={css`
                    font-family: Impact;
                    margin-bottom: 40px;
                    font-size: 36px;
                    line-height: 1.15;

                    @media(max-width: 575px) {
                        font-size: 32px;
                    }
				`}>{title}</div>
                ) : !onPage &&
                <div className={css`
                    text-align: center;
                    font-family: Impact;
                    margin-bottom: 96px;
                    font-size: 56px;
                    line-height: 1.15;

                    @media(max-width: 575px) {
                        font-size: 32px;
                        margin-bottom: 48px;
                    }
                `}>{similar ? 'Похожие мероприятия' : 'Ближайшие события'}</div>
                }
                <div className={css`
                    margin-bottom: 32px;
                `}>
                    {events && events.map((item) => {
                        const isPinned = showPinned && item.pinned === true;
                        return (
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.3 }}
                            key={item.id}
                            data-pinned={isPinned ? 'true' : undefined}
                            className={css`
                                position: relative;
                                isolation: isolate;
                                background: ${isPinned ? 'rgba(133, 83, 249, .06)' : 'transparent'};
                                border-radius: ${isPinned ? '18px' : '0'};
                                box-shadow: ${isPinned ? 'inset 0 0 0 1px rgba(133, 83, 249, .64)' : 'none'};
                                overflow: ${isPinned ? 'hidden' : 'visible'};
                                padding: ${isPinned ? '24px' : '0 24px 24px'};
                                margin-bottom: 24px;
                                border-bottom: ${isPinned ? 'none' : '1px solid #C5D7FF'};
                                display: flex;
                                gap: 32px;

                                & > :not([data-pinned-glow]) { position: relative; z-index: 1; }

                                @media(max-width: 1199px) {
                                    flex-wrap: wrap;
                                    justify-content: space-between;
                                }
                                @media(max-width: 767px) {
                                    display: grid;
                                    grid-template-columns: minmax(0, 1fr) 48px;
                                    gap: 20px 8px;
                                }
                                @media(max-width: 575px) {
                                    padding: ${isPinned ? '16px' : '0 16px 24px'};
                                    gap: 20px 8px;
                                }

                                &:last-of-type {
                                    padding-bottom: ${isPinned ? '24px' : '0'};
                                    margin-bottom: 0;
                                    border-bottom: none;
                                }
                                @media(max-width: 575px) {
                                    &:last-of-type { padding-bottom: ${isPinned ? '16px' : '0'}; }
                                }
                            `}
                        >
                            {isPinned && <img src="/images/svg/event-pinned-glow.svg" alt="" aria-hidden="true" data-pinned-glow className={css`
                                position: absolute;
                                top: 50%;
                                left: calc(50% - 239px);
                                transform: translate(-50%, -50%);
                                pointer-events: none;
                                z-index: 0;
                                max-width: none;
                                @media(max-width: 767px) { left: 50%; }
                            `} />}
                            <div className={css`
                                flex: 0 0 219px;
                                max-width: 219px;
                                display: flex;
                                flex-direction: column;
                                gap: 4px;

                                @media(max-width: 1199px) {
                                    flex: 0 1 100%;
                                    max-width: 100%;
                                }
                                @media(max-width: 767px) {
                                    grid-column: 1 / -1;
                                    grid-row: 3;
                                    max-width: 100%;
                                }
                            `}>
                                {isPinned && <span aria-label="Закреплённое событие" className={css`
                                    width: 32px;
                                    height: 32px;
                                    border-radius: 4px;
                                    background: ${theme.colors.green};
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                `}><img src="/images/svg/event-pin-glyph.svg" alt="" /></span>}
                                <div className={css`
                                    font-size: 28px;
                                    font-family: Impact;
                                    color: ${theme.colors.purple};
                                    line-height: 1.2;

                                    @media(max-width: 575px) {
                                        font-size: 24px;
                                    }
                                `}>
									{
									(() => {
										const [d1, m1, y1] = item.date_start.split('.');
										const [d2, m2, y2] = item.date_end.split('.');

										if (item.date_start === item.date_end) {
										return formatDate(item.date_start);
										} else if (m1 === m2 && y1 === y2) {

										const formatted = formatDate(item.date_start);
										const [, monthAndYear] = formatted.split(' ', 2);
										const rest = formatted.slice(formatted.indexOf(' ') + 1);
										return `${d1}–${d2} ${rest}`;
										} else {
										return (
											<>
											{formatDate(item.date_start)} -<br />
											{formatDate(item.date_end)}
											</>
										);
										}
									})()
									}

								</div>
                                <div className={css`
                                    font-size: 14px;
                                    line-height: 1.16;
                                    color: #47474D;
                                `}>{item.online ? 'Онлайн-событие' : item.city}</div>
                            </div>
                            <Link href={`/event/${item.slug}`} className={css`
                                flex: 0 0 300px;
                                max-width: 300px;
                                height: 200px;
                                border-radius: 16px;
                                overflow: hidden;

                                @media(max-width: 767px) {
                                    grid-column: 1 / -1;
                                    grid-row: 1;
                                    flex: 0 1 100%;
                                    max-width: 100%;
                                    height: 250px;
                                }

                                img {
                                    object-fit: cover;
                                    width: 100%;
                                    height: 100%;
                                    object-position: top;
                                }
                            `}>
                                <EventCover src={item.cover} alt="" />
                            </Link>
                            <div className={css`
                                flex: 1;
                                min-width: 0;
                                display: flex;
                                flex-direction: column;
                                gap: 16px;

                                @media(max-width: 767px) {
                                    grid-column: 1;
                                    grid-row: 2;
                                    max-width: 100%;
                                }
                            `}>
                                <div className={css`
                                    font-size: 14px;
                                    font-weight: 500;
                                    line-height: 1.16;
                                    border-radius: 8px;
                                    background-color: ${theme.colors.green};
                                    padding: 3px 8px 5px;
                                    width: max-content;
                                `}>
                                    {item.format.map((format, index) => (
                                        <Link key={index} href={`/events/format_${format.slug}`}>{format.name}</Link>
                                    ))}
                                    </div>
                                <div className={css`
                                    display: flex;
                                    gap: 16px;
                                    flex-wrap: wrap;

                                    @media(max-width: 575px) {
                                        flex-wrap: nowrap;
                                        overflow-x: auto;
                                        overflow-y: hidden;
                                        max-width: calc(100vw - 30px);
                                        scrollbar-width: none;
                                        &::-webkit-scrollbar { display: none; }
                                    }
                                    
                                    a {
                                        color: ${theme.colors.purple};
                                        font-size: 14px;
                                        line-height: 1.16;
                                        position: relative;

                                        @media(max-width: 575px) {
                                            min-width: max-content;
                                        }
                                        
                                        &::before {
                                            content: '';
                                            transition: ${theme.transition};
                                            opacity: 0;
                                            width: 100%;
                                            position: absolute;
                                            bottom: -4px;
                                            height: 1px;
                                            background-color: ${theme.colors.purple};
                                        }

                                        &:hover::before {
                                            opacity: .4;
                                        }
                                    }
                                `}>
                                    {item.subject?.map((direction, index) => (
                                        <Link key={index} href={`/events/direction_${direction.slug}`}>{direction.name}</Link>
                                    ))}
                                </div>
                                <Link href={`/event/${item.slug}`} className={css`
                                    font-size: 18px;
                                    font-weight: 500;
                                    line-height: 1.36;    
                                `} dangerouslySetInnerHTML={{ __html: item.title }} />

                                <div className={css`
                                    font-size: 14px;
                                    line-height: 1.16;
									display: -webkit-box;
									-webkit-line-clamp: 3;
									-webkit-box-orient: vertical;
									overflow: hidden;
									text-overflow: ellipsis;

                                    @media(max-width: 575px) {
                                        display: none;
                                    }
                                `}>
                                    {item.short_text}
                                </div>
                            </div>
                            <Link href={`/event/${item.slug}`} aria-label={`Подробнее о событии ${item.title}`} className={css`
                                display: block;
                                flex: 0 0 56px;
                                width: 56px;
                                height: 56px;
                                border-radius: 50%;
                                transition: ${theme.transition};
                                &:hover { opacity: .7; }
                                &:focus-visible { outline: 2px solid ${theme.colors.purple}; outline-offset: 3px; }
                                & > img { position: absolute; top: -4px; left: -4px; max-width: none; transform: rotate(90deg); }
                                @media(max-width: 767px) { grid-column: 2; grid-row: 2; justify-self: end; }
                                @media(max-width: 575px) {
                                    flex-basis: 48px;
                                    width: 48px;
                                    height: 48px;
                                    & > img { top: -8px; left: -8px; transform: scale(.857142857) rotate(90deg); }
                                }
                            `}><img src="/images/svg/event-card-arrow.svg" alt="" /></Link>
                        </motion.div>
                    );
                    })}
                </div>

                {!hideLoadMore && !similar &&
				!allLoaded && events && events.length > 0 && (

		<ShowMoreBtn
            onClick={onLoadMore}
          >
            {loading ? "Загрузка..." : "Показать еще +"}
          </ShowMoreBtn>
      )
                }

            </Container>
        </div>
    )
};
