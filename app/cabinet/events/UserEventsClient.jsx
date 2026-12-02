"use client"

import { css, cx } from "@emotion/css";
import { Button, Container, input, inputItem, inputRadio, inputRadioActive, LkWrapper, UserEventsBlock, UserEventsBlockHead, UserEventsBlockItem, UserEventsBlockItemTop, UserEventsBlockItemTopIcons, UserEventsBlockItemTopPublishDate, UserEventsBlockItemTopStatus, UserMain, UserMainTitles, UserMainTitlesTitle } from "@/styles/ui";
import { motion } from 'framer-motion';
import { useTheme } from "@emotion/react";
import { useEffect, useState } from "react";
import EditIcon from "@/public/images/svg/edit.svg";
import RemoveIcon from "@/public/images/svg/remove.svg";
import CheckIcon from "@/public/images/svg/check.svg";
import UpIcon from "@/public/images/svg/up.svg";
import InfoIcon from "@/public/images/svg/info.svg";
import PlusIcon from "@/public/images/svg/plus_icon.svg";
import MinusIcon from "@/public/images/svg/minus_icon.svg";
import DropdownInput from "@/components/ui/DropdownInput";
import LkMenu from "@/components/ui/LkMenu";
import Link from "next/link";
import axios from "axios";
import { formatDate, formatPrice, getApiUrl } from "@/functions/functions";
import { useConfirmModal } from "@/store/confirmModalStore";
import Loader from "@/public/images/svg/preloader.svg";
import { useRouter } from "next/navigation";
import dynamic from 'next/dynamic';
import ActivePromotionOptions, { PromotionBadge, PromotionCardAction } from './ActivePromotionOptions';

const PromotionFlow = dynamic(() => import('./promotion/PromotionFlow'));

const UserEvents = ({ developmentFeatures = false }) => {
	const [promotionEvent, setPromotionEvent] = useState(null);
	const router = useRouter();
    const theme = useTheme();
    const [view, setView] = useState(1);
	const [loading, setLoading] = useState(true);

    const [radios, setRadios] = useState(1);

	const [events, setEvents] = useState(null)
	const handleGetEvents = async() => {
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;

			try {
				const response = await axios.get(
				getApiUrl("/backend/wp-json/account/v2/events/"),
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);
				console.log('events lk', response.data.items)
				if (response.status === 200) {
					setEvents(response.data.items)

				}
			} catch (error) {
				console.error("Update password error", error);
			}
			finally {
				setLoading(false);
			}
	};

	const testStatusEvents = async(currentStatus) => {
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;
		setLoading(true);

			try {
				const response = await axios.post(
				getApiUrl("/backend/wp-json/account/v2/events/"),

				{status: currentStatus},
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);
				console.log('testStatusEvents', response.data.items)
				if (response.status === 200) {
					setEvents(response.data.items)

				}
			} catch (error) {
				console.error("Update password error", error);
				setEvents()
			}
			finally {
				setLoading(false);
			}
	};

	const [statuses, setStatuses] = useState({});
	const loadStatuses = async () => {
		try {
		const res = await axios.get(
			getApiUrl("/backend/wp-json/account/v2/statuses/"),

		);

		console.log('statuses ', res.data)
		setStatuses(res.data)

		} catch (e) {
		console.error("Ошибка загрузки событий:", e);
		}
	};

	useEffect(() => {
		handleGetEvents()
		loadStatuses()
	}, []);

	const handleRemoveEvent = async(id) => {
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;

			try {
				const response = await axios.get(
				getApiUrl(`/backend/wp-json/account/v2/events/remove/?id=${id}`),
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);

				if (response.status === 200) {

				}
			} catch (error) {
				console.error("Update password error", error);
			}
	}

	const [costOption, setCostOption] = useState(0);

	const costOptionChange = (ver) => {
		setCostOption((prev) => {
			if (ver === 'plus' && prev < 3) return prev + 1;
			if (ver === 'minus' && prev > 0) return prev - 1;
			return prev;
		});
	};

	const [dataForPayments, setDataForPayment] = useState({
		id: '',
		title: '',

		promo: '',

		tariff: 0,
		pay: 'pay_tochka',

		info: {
			name: '',
			address: '',
			inn: '',
			kpp: '',
		},
	});

	const [promotionPrice, setPromotionPrice] = useState();

	const getPromotionPrice = async() => {
		try {
			const response = await axios.get(
				getApiUrl("/backend/wp-json/account/v2/promotion/advanced/"),
			);
			console.log('promotionPrice', response.data.value)
			if (response.status === 200) {
				setPromotionPrice(response.data.value)
			}
		} catch (error) {
			console.error("Error promotionPrice", error);
		}
	};

	const [actualTariffs, setActualTariffs] = useState({})
	const orderedKeys = ["cost_7", "cost_14", "cost_21", "cost_28"];
	const tariffsArray = orderedKeys.map(key => actualTariffs[key]);
	const getTariffs = async() => {
		try {
			const response = await axios.get(
				getApiUrl("/backend/wp-json/account/v2/promotion/tariffs/"),
			);
			console.log('tariffs', response.data)
			if (response.status === 200) {
				setActualTariffs(response.data)
			}
		} catch (error) {
			console.error("Error tariffs", error);
		}
	};

	useEffect(()=>{
		getTariffs()

	}, [])

	const [tariffOne, setTariffOne] = useState(false);

	const [tariffTwo, setTariffTwo] = useState(true);

	useEffect(()=>{
		const promoMap = {
			0: "cost_7",
			1: "cost_14",
			2: "cost_21",
			3: "cost_28",
		};

		tariffTwo
		?
		setDataForPayment((prev) => ({
			...prev,
			promo: promoMap[costOption] || "",
		}))
		:
		setDataForPayment((prev) => ({
			...prev,
			promo: '',
		}))
	}, [tariffTwo])

	useEffect(()=>{
		radios === 1
		?
		setDataForPayment((prev) => ({
			...prev,
			pay: 'pay_tochka',
		}))
		:
		setDataForPayment((prev) => ({
			...prev,
			pay: 'pay_ur',
		}))
	}, [radios])

	useEffect(() => {
		if (!tariffTwo) return;

		const promoMap = {
			0: "cost_7",
			1: "cost_14",
			2: "cost_21",
			3: "cost_28",
		};

		setDataForPayment(prev => ({
			...prev,
			promo: promoMap[costOption] || "",
		}));
	}, [costOption]);

	const getUrData = async() => {
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;
			try {
				const response = await axios.get(
					getApiUrl("/backend/wp-json/account/v2/promotion/ur_info/"),
					{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);
				console.log('ur_info', response.data)
				if (response.status === 200) {
					setDataForPayment((prev) => ({
						...prev,
						info: {
							name: response.data.name,
							address: response.data.address,
							inn: response.data.inn,
							kpp: response.data.kpp
						}
					}));
				}
			} catch (error) {
				console.error("Update password error", error);
			}
	};

	const [isTariffActive, setIsTariffActive] = useState(false)
	useEffect(()=>{

		setTariffOne(false)
		setTariffTwo(true)
	}, [isTariffActive])

	const [orderUrError, setOrderUrError] = useState();
	const addOrder = async() => {
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;
			try {
				const response = await axios.post(
				getApiUrl("/backend/wp-json/account/v2/promotion/add/"),
				dataForPayments,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);
				console.log('addOrder', response.data)
				if (response.status === 200) {
					window.open(response.data.link, '_blank', 'noopener,noreferrer');
					router.replace('/cabinet/orders');
				}
			} catch (error) {
				console.error("Update password error", error);
				setOrderUrError(error.response.data.message)
			}
	};

	const addOrderTochka = async() => {
		console.log(dataForPayments)
		const authTokenRaw = localStorage.getItem('authToken');
		const authToken = JSON.parse(authTokenRaw);
		const token = authToken?.state?.token;
			try {
				const response = await axios.post(
				getApiUrl("/backend/wp-json/account/v2/promotion/add/"),
				{
					id: dataForPayments.id,
					promo: dataForPayments.promo,
					tariff: dataForPayments.tariff,
					pay: dataForPayments.pay,
				},
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
				);
				console.log('addOrder', response.data)
				if (response.status === 200 && response.data?.redirect) {

					window.location.href = response.data.redirect;
				}
			} catch (error) {
				console.error("Update password error", error);
			}
	};

	const { openModal } = useConfirmModal();
		const handleSubmitDeleteModal = (id) => {
			openModal({
			title: 'Подтвердить действие',
			description: `Вы действительно хотите удалить данное мероприятие?`,
			onConfirm: async () => {
				try {
					await handleRemoveEvent(id);
					setEvents(prev => prev.filter(o => o.id !== id));

					await handleGetEvents();
				} catch (e) {
					console.error(e);
					await handleGetEvents();
				}
			},
			confirmText: 'Удалить',
			});
		};

    return(
        <LkWrapper>
            <Container>
                <div style={{display: 'flex', gap: 64}}>
                    <LkMenu />
        {developmentFeatures && promotionEvent && <PromotionFlow event={promotionEvent} onBack={() => {
            setPromotionEvent(null);
            setView(1);
            handleGetEvents();
        }} />}
        {view === 1 &&
        <UserMain
	initial={{ opacity: 0, x: 50 }}
	animate={{ opacity: 1, x: 0 }}
	transition={{ duration: .3 }}>
            <UserMainTitles>
                <UserMainTitlesTitle>Мои мероприятия</UserMainTitlesTitle>

				<Link href="/cabinet/events/add" className={css`
				@media(max-width: 575px) {
					width: 100%;
				}`}><Button

				>
					<p>
						<span>+ Добавить событие</span>
						<span>+ Добавить событие</span>
					</p>
				</Button>
				</Link>
            </UserMainTitles>

            <div style={{marginBottom: '32px', display: 'flex', gap: '16px'}}>
                <div className={css`
				flex: 0 1 300px;
				
				@media(max-width: 575px) {
					flex: 0 1 100%;
				}`}>

                    <p style={{marginBottom: '8px', color: '#47474D', fontSize: 14, lineHeight: 1.16}}>Статус</p>
                    <DropdownInput options={statuses} type={'status'} placeholder={'Статус'} isSimple incomeFunction={testStatusEvents} />
                </div>
            </div>

            <UserEventsBlock>
				{loading ? (
												<div className={css`
													width: 100%;
													height: 100%;
													justify-content: center;
													display: flex;
				
													svg {
														width: 24px;
													}
												`}><Loader /></div>
											) : events?.length > 0 ? (events.map((event) => (
					<div key={event.id}>

					<UserEventsBlockItem>
						<UserEventsBlockItemTop className={css`
                            @media(max-width: 575px) {
                                display: grid;
                                grid-template-columns: minmax(0, 1fr) auto;
                                gap: 12px 8px;
                                [data-publication-date] { grid-column: 1 / -1; grid-row: 2; }
                                [data-event-actions] { grid-column: 2; grid-row: 1; align-self: start; }
                            }
                        `}>
                            <div className={css`display: flex; align-items: center; flex-wrap: wrap; gap: 8px 16px;`}>
							{event.status === 'publish' ?
							<UserEventsBlockItemTopStatus style={{backgroundColor: '#69B90F'}}>Опубликовано</UserEventsBlockItemTopStatus>
							: event.status === 'draft' ?
							<UserEventsBlockItemTopStatus style={{backgroundColor: '#B5B7B9'}}>Черновик</UserEventsBlockItemTopStatus>
							: event.status === 'rejected' ?
							<UserEventsBlockItemTopStatus style={{backgroundColor: '#FF5B3B', display: 'flex', alignItems: 'flex-end', gap: 8}}>Отклонено <div style={{height: 16}}>
<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clipPath="url(#clip0_8695_27252)">
<circle cx="8" cy="8" r="8" fill="white"/>
<path d="M7.27902 4.23674C7.22732 4.12041 7.20147 3.95884 7.20147 3.75204C7.20147 3.54524 7.28548 3.36429 7.45351 3.20918C7.62153 3.04116 7.8348 2.95714 8.0933 2.95714C8.36473 2.95714 8.578 3.04762 8.7331 3.22857C8.90113 3.3966 8.98514 3.60986 8.98514 3.86837C8.98514 4.12687 8.90113 4.34014 8.7331 4.50816C8.56507 4.67619 8.35181 4.7602 8.0933 4.7602C7.69262 4.7602 7.42119 4.58571 7.27902 4.23674ZM8.79126 11.2551C8.79126 11.5912 8.83004 11.9531 8.90759 12.3408H9.8382L9.91575 12.9224C9.45045 13.0259 8.90759 13.0776 8.28718 13.0776C7.6797 13.0776 7.37596 12.8966 7.37596 12.5347L7.41473 11.1776V7.53265C7.41473 7.33878 7.40181 7.16429 7.37596 7.00918C7.22085 6.94456 7.03344 6.91225 6.81371 6.91225H6.17392V6.29184C6.48412 6.21429 6.9365 6.17551 7.53106 6.17551C8.13854 6.17551 8.55861 6.21429 8.79126 6.29184V11.2551Z" fill="#FF5B3B"/>
</g>
<defs>
<clipPath id="clip0_8695_27252">
<rect width="16" height="16" fill="white"/>
</clipPath>
</defs>
</svg>
</div>
				<span>{event?.rejected}</span>
</UserEventsBlockItemTopStatus>
							: event.status === 'archived' ?
							<UserEventsBlockItemTopStatus style={{backgroundColor: '#6C6C71'}}>В архиве</UserEventsBlockItemTopStatus>
							:
							<UserEventsBlockItemTopStatus style={{backgroundColor: '#8553F9'}}>На модерации</UserEventsBlockItemTopStatus>
							}

                            {(event.promoted || event.active_options?.length > 0) && <PromotionBadge />}
                            </div>

							{event.date_publish &&
							<UserEventsBlockItemTopPublishDate data-publication-date>Дата публикации: {event.date_publish}</UserEventsBlockItemTopPublishDate>
							}
							<UserEventsBlockItemTopIcons data-event-actions>
                                <Link href={`/cabinet/events/edit/?id=${event.id}`} style={{display: 'flex'}}>
									<EditIcon  />
								</Link>
                                <RemoveIcon onClick={()=>handleSubmitDeleteModal(event.id)} />
							</UserEventsBlockItemTopIcons>
						</UserEventsBlockItemTop>
						<Link href={`/event/${event.slug}`} target="_blank"
						style={{marginBottom: 8, fontSize: 20, fontWeight: 500, lineHeight: 1.4}}
						className={css`
							&:hover {
								color: #8553F9;
							}	
						`}
						>{event.title && event.title}</Link>
						{!event.online &&
							event.cost > 0 &&
								<div className={css`margin-bottom: 24px;color: #8553F9;font-weight: 500;`}>{event.cost_from ? 'от ' : ''}{formatPrice(event.cost)} руб.</div>
						}
						<div className={css`
                                display: flex;flex-direction: column;gap: 8px;margin-bottom: 24px;

                                @media(max-width: 575px) {
                                    width: 100%;
                                }
                        `}>
                            <div className={css`font-size: 14px; line-height: 1.16;  & > b {font-weight: 500}`}><b>Даты проведения:</b>&nbsp;
															{
																(() => {
																	const [d1, m1, y1] = event.date_start.split('.');
																	const [d2, m2, y2] = event.date_end.split('.');

																	if (event.date_start === event.date_end) {
																	return formatDate(event.date_start);
																	} else if (m1 === m2 && y1 === y2) {

																	const formatted = formatDate(event.date_start);
																	const [, monthAndYear] = formatted.split(' ', 2);
																	const rest = formatted.slice(formatted.indexOf(' ') + 1);
																	return `${d1}–${d2} ${rest}`;
																	} else {
																	return (
																		<>
																		{formatDate(event.date_start)} - {formatDate(event.date_end)}
																		</>
																	);
																	}
																})()
																}
							</div>
							{event.company.length > 0 &&
                            <div className={css`font-size: 14px; line-height: 1.16;  & > b {font-weight: 500}; width: max-content`}><b>Организатор:</b> {event.company[0].name}</div>
							}
                        </div>
                        <ActivePromotionOptions options={event.active_options} />
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginTop: 16}} className={css`
							@media(max-width: 575px) {
								flex-direction: column;
								gap: 8px;
							}	
						`}>
						{event.status === 'publish' &&
						<PromotionCardAction $button type="button" onClick={()=>{
							if (developmentFeatures) {
								setPromotionEvent(event);
								setView(0);
								return;
							}
							setDataForPayment((prev) => ({
								...prev,
								id: event.id,
								title: event.title
							}));
							setIsTariffActive(event.tariff.value === 'advanced');
							getUrData();
							setView(2)}}>
								<p>
									<span>Опции для продвижения</span>
									<span>Опции для продвижения</span>
								</p>
						</PromotionCardAction>
						}
						{event.tariff.value === 'advanced' &&
							<div style={{borderRadius: 16, background: '#F5F7FA', display: 'flex', gap: 8, padding: '12px 16px', color: '#47474D', fontSize: 14, lineHeight: 1.16}} className={css`
                                width: 243px;
                                flex-shrink: 0;
                                & > p { flex: 1; }

								@media(max-width: 575px) {
									width: 100%;
									justify-content: space-between;
								}
							`}>
								<p><span style={{display: 'block', fontSize: 16, marginBottom: 4, fontWeight: 500, lineHeight: 1.28}}>{event.views}</span> Просмотров</p>
								<p><span style={{display: 'block', fontSize: 16, marginBottom: 4, fontWeight: 500, lineHeight: 1.28}}>{event.conversion}</span> Переходов</p>
							</div>
						}
						</div>
					</UserEventsBlockItem>
					</div>
				))
							) : (
								<div>Ничего не найдено</div>
							)}

            </UserEventsBlock>

        </UserMain>
        }
        {view === 2 &&
        <UserMain
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .3 }}>

            <UserMainTitles>
                <UserMainTitlesTitle>Опции для продвижения</UserMainTitlesTitle>
            </UserMainTitles>

            <div className={css`
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 24px;
                overflow-x: auto;

                div {
                    padding: 11px 16px 13px;
                    color: #47474D;
                    font-size: 14px;
                    line-height: 1.16;
                    border-radius: 28px;
                    border: 2px solid #D7DADD;
                    min-width: max-content;
                }
            `}>
                <div className={css`border-color: #8553F9!important;`}>Выбор опций</div>
                <div className={css`width: 16px;height: 2px;background-color: #8553F9;padding: 0!important;border:none!important;`}></div>
                <div>Подтверждение покупки</div>
            </div>
            <div className={css`margin-bottom: 8px;color: #6C6C71;font-size: 14px;line-height: 1.16;`}>Событие</div>
            <div className={css`margin-bottom: 16px; font-size: 20px; font-weight: 500; line-height: 1.4;`}>{dataForPayments.title}</div>

			<div className={css`display: flex; flex-direction: column;gap: 8px; margin-bottom: 24px;`}>

                    <div className={css`
                        padding: 8px 8px 8px 36px;
                        cursor: pointer;
                        position: relative;
                        filter: grayscale(0);
                        transition: ${theme.transition};
                        pointer-events: all;
                        
                        &::before {
                            content: '';
                            position: absolute;
                            left: 0 ;
                            top: 12px ;
                            width: 24px ;
                            height: 24px ;
                            background-image: 
								${tariffTwo
									?
									`url('data:image/svg+xml,<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="%238553F9"/><path fill-rule="evenodd" clip-rule="evenodd" d="M20.884 6.883L9.88398 17.883C9.39582 18.3712 8.60437 18.3712 8.11621 17.883L3.11621 12.883L4.88398 11.1152L9.00009 15.2314L19.1162 5.11523L20.884 6.883Z" fill="white"/></svg>');`
									:
									`url('data:image/svg+xml,<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="22" height="22" rx="5" stroke="%23101010" stroke-opacity="0.2" stroke-width="2"/></svg>');`
								}
								
							;
							};
                        }
                    `}
                    onClick={()=>{
						setTariffTwo(prev => !prev)
					}}
                    >
                        <div className={css`padding: 6px 0 16px;`}>Размещение в&nbsp;сквозном слайдере <b style={{fontWeight: 500}}>Интересные события</b></div>

                        <p className={css`font-size: 14px;line-height: 1.16; color: #6C6C71; margin-bottom: 8px; span {color: #191921; font-weight: 500;}`}>Срок размещения - <span>от 7 до 28 дней</span></p>
                        <p className={css`font-size: 14px;line-height: 1.16; color: #6C6C71; span {color: #191921; font-weight: 500;}}`}>Стоимость услуги - <span>от 2 500 рублей</span></p>
                    </div>

            </div>

			{!tariffTwo && <div style={{fontSize: 12, color: '#FC1234', paddingLeft: 10, marginBottom: 8}}>Выберите хотя бы одну опцию</div>}
			<div style={{display: 'flex', gap: 16}}>
			<Button onClick={()=>setView(1)} className={cx(css`background-color:#fff!important;`)}>
				<p>
					<span style={{color: '#8553F9'}}>Назад</span>
					<span>Назад</span>
				</p>
			</Button>
            <Button onClick={()=>{

				if(tariffTwo) {
					setView(3)
				}
			}}>
				<p>
					<span>Перейти к оплате</span>
					<span>Перейти к оплате</span>
				</p>
			</Button>
			</div>
        </UserMain>
        }
        {view === 3 &&
        <UserMain>
            <UserMainTitles>
                <UserMainTitlesTitle>Продвигать событие</UserMainTitlesTitle>
            </UserMainTitles>

            <div className={css`
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 24px;
                overflow-x: auto;

                div {
                    padding: 11px 16px 13px;
                    color: #47474D;
                    font-size: 14px;
                    line-height: 1.16;
                    border-radius: 28px;
                    border: 2px solid #D7DADD;
                    min-width: max-content;
                }
            `}>
                <div className={css`border-color: #8553F9!important; background-color: #8553F9; color: #fff!important;`}>Выбор опций</div>
                <div className={css`width: 16px;height: 2px;background-color: #8553F9;padding: 0!important;border:none!important;`}></div>
                <div className={css`border-color: #8553F9!important;`}>Подтверждение покупки</div>
            </div>
            <div className={css`margin-bottom: 8px;color: #6C6C71;font-size: 14px;line-height: 1.16;`}>Событие</div>
            <div className={css`margin-bottom: 16px; font-size: 20px; font-weight: 500; line-height: 1.4;`}>{dataForPayments.title}</div>
            <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .3 }}
            >
                <div className={css`padding: 24px 24px 16px;background-color: #fff;border-top: 8px solid #8553F9;
                    position: relative;
                    margin-bottom: 32px;
                    box-shadow: 0px 196px 55px 0px rgba(0, 0, 0, 0.00), 0px 125px 50px 0px rgba(0, 0, 0, 0.01), 0px 71px 42px 0px rgba(0, 0, 0, 0.02), 0px 31px 31px 0px rgba(0, 0, 0, 0.03), 0px 8px 17px 0px rgba(0, 0, 0, 0.04);
                    
                    &::before {
                        content: '';
                        position: absolute;
                        width: 100%;
                        height: 16px;
                        left: 0;
                        bottom: -16px;
                        background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 0H0V16H2.66667C2.66667 13.0545 5.05448 10.6667 8 10.6667C10.9455 10.6667 13.3333 13.0545 13.3333 16H16V0Z" fill="white"/></svg>');
                    }
                `}>
                    <div className={css`margin-bottom: 16px;color: #6C6C71;font-size: 14px;line-height: 1.16;`}>Промежуточный итог</div>

					{tariffTwo &&
                    <div className={css`
                        display: flex;gap:16px;justify-content: space-between;margin-bottom: 24px;
                        @media(max-width: 575px) {
                            flex-direction: column;
                        }
                    `}>
                        <div style={{flex: '0 1 500px'}}>Размещение в&nbsp;сквозном слайдере<br/> &laquo;Интересные события&raquo;</div>
						<div style={{flex: 1, display: 'flex', gap: 8, background: '#F5F7FA', borderRadius: 8, maxWidth: 'max-content', padding: 4, height: 'max-content', alignItems: 'center'}}>
							<div onClick={()=>costOptionChange('minus')} style={{cursor: 'pointer', display: 'flex'}}>
								<MinusIcon/>
							</div>
							<div style={{minWidth: 67, textAlign: 'center'}}>{costOption === 0 ? '7 дней'
							: costOption === 1 ? '14 дней'
							: costOption === 2 ? '21 день'
							: '28 дней' }</div>
							<div onClick={()=>costOptionChange('plus')} style={{cursor: 'pointer', display: 'flex'}}>
								<PlusIcon/>
							</div>
						</div>
                        <div style={{flex: 1}} className={css`font-weight: 500;color: #8553F9;text-align: right;`}>
							{tariffsArray[costOption]?.old && <span style={{marginRight: 4, fontSize: 14, color: '#B5B7B9', textDecoration: 'line-through', lineHeight: 1.16}}>{Number(tariffsArray[costOption]?.old).toLocaleString('ru-RU')} руб.</span>}
							{Number(tariffsArray[costOption]?.new).toLocaleString('ru-RU')} руб.
							{tariffsArray[costOption]?.old - tariffsArray[costOption]?.new > 0 && <p style={{color: '#191921', fontSize: 14, lineHeight: 1.16}}>Экономия {(tariffsArray[costOption]?.old - tariffsArray[costOption]?.new).toLocaleString('ru-RU')} руб.</p>}
						</div>
                    </div>
					}

                    <div style={{textAlign: 'right', borderTop: '1px solid #D7DADD', paddingTop: 24}}>Итого: <span className={css`font-weight: 500;color: #8553F9;`}>{(tariffTwo ? Number(tariffsArray[costOption]?.new) : 0).toLocaleString('ru-RU')} руб.</span></div>
                </div>
                <div className={css`color: #6C6C71;margin-bottom: 16px; font-size: 14px;line-height: 1.16;`}>Способ оплаты</div>
                <div className={css`
                    display: flex;
                    gap: 8px;
                    flex-direction: column;
                    margin-bottom: 24px;
                `}>
                    <div className={cx(inputRadio, radios === 1 && inputRadioActive)} onClick={()=>setRadios(1)}>Оплата картой или QR-кодом</div>
                    <div className={cx(inputRadio, radios === 2 && inputRadioActive)} onClick={()=>setRadios(2)}>Оплата по счету для юр.лиц</div>
                </div>
                <div className={css`display: flex;gap:16px;`}>
                    <Button onClick={()=>setView(2)} className={cx(css`color:#8553F9!important;background-color:#fff!important;`)}>
						<p>
							<span style={{color: '#8553F9'}}>Назад</span>
							<span>Назад</span>
						</p>
					</Button>
                    <Button onClick={()=>
					{
						radios === 1 ?
						addOrderTochka()
						:
						setView(4)
					}
					}>
						<p>
							<span>Подтвердить</span>
							<span>Подтвердить</span>
						</p>
					</Button>
                </div>
				<div className={
					css`
						margin-top: 16px;
						color: #6C6C71;
						font-size: 14px;

						a {
							color: #8553F9;
							text-decoration: underline;

							&:hover {
								text-decoration: none;
							}
						}
					`
				}>Нажимая "Подтвердить" вы соглашаетесь с условиями <Link href="/offer" target="_blank">публичной оферты</Link></div>
            </motion.div>

        </UserMain>
        }
		{view === 4 &&
		<motion.div className={css`
            flex: 1;
            padding-top: 24px;
        `}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .3 }}>
            <div className={css`
                display: flex;
                gap: 16px;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                max-width: 100%;
            `}>
                <div className={css`
                    font-family: Impact;
                    font-size: 36px;
                    line-height: 1.12;
                `}>Безналичная оплата</div>
            </div>
            <div className={css`margin-bottom: 32px;`}>Юридическая информация, необходимая для выставления счетов</div>

			<div className={css`
										display: flex;
										flex-wrap: wrap;
										gap: 24px;
										margin-bottom: 40px;
									`}>
										<div className={inputItem}>
											<p>Юридическое наименование</p>
											<input type="text" className={input} value={dataForPayments.info.name} placeholder="Юридическое наименование"
											onChange={(e) =>
											setDataForPayment(prev => ({
											...prev,
											info: {
												...prev.info,
												name: e.target.value
											}
											}))}  />
										</div>
										<div className={inputItem}>
											<p>Юридический адрес</p>
											<input type="text" className={input} value={dataForPayments.info.address} placeholder="Юридический адрес"
											onChange={(e) =>
											setDataForPayment(prev => ({
											...prev,
											info: {
												...prev.info,
												address: e.target.value
											}
											}))} />
										</div>
										<div className={inputItem}>
											<p>ИНН</p>
											<input type="text" className={input} value={dataForPayments.info.inn} placeholder="ИНН"
											onChange={(e) =>
											setDataForPayment(prev => ({
											...prev,
											info: {
												...prev.info,
												inn: e.target.value
											}
											}))}
											 />
										</div>
										<div className={inputItem}>
											<p>КПП</p>
											<input type="text" className={input} value={dataForPayments.info.kpp} placeholder="КПП"
											onChange={(e) =>
											setDataForPayment(prev => ({
											...prev,
											info: {
												...prev.info,
												kpp: e.target.value
											}
											}))} />
										</div>
									</div>
				{orderUrError && <div style={{fontSize: 12, color: '#FC1234', paddingLeft: 10, marginBottom: 8}}>{orderUrError}</div>}
                <div className={css`display: flex;gap:16px;`}>
                    <Button onClick={()=>setView(3)} className={cx(css`color:#8553F9!important;background-color:#fff!important;`)}>
						<p>
							<span style={{color: '#8553F9'}}>Назад</span>
							<span>Назад</span>
						</p>
					</Button>
                    <Button onClick={addOrder}>
						<p>
							<span>Получить счет</span>
							<span>Получить счет</span>
						</p>
					</Button>
                </div>
        </motion.div>
		}
        {view === 5 &&
        <motion.div className={css`
            flex: 1;
            padding-top: 24px;
        `}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .3 }}>
            <div className={css`
                display: flex;
                gap: 16px;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                max-width: 100%;
            `}>
                <div className={css`
                    font-family: Impact;
                    font-size: 36px;
                    line-height: 1.12;
                `}>Поздравляем!</div>
            </div>
            <div className={css`margin-bottom: 16px;`}><span className={css`color: #6C6C71;`}>Вы успешно оформили заказ на продвижение события</span> «Налоговая и юридическая безопасность селлера на маркетплейсах»</div>
            <div className={css`padding: 24px 24px 16px;background-color: #fff;border-top: 8px solid #8553F9;
                    position: relative;
                    margin-bottom: 48px;
                    box-shadow: 0px 196px 55px 0px rgba(0, 0, 0, 0.00), 0px 125px 50px 0px rgba(0, 0, 0, 0.01), 0px 71px 42px 0px rgba(0, 0, 0, 0.02), 0px 31px 31px 0px rgba(0, 0, 0, 0.03), 0px 8px 17px 0px rgba(0, 0, 0, 0.04);
                    
                    &::before {
                        content: '';
                        position: absolute;
                        width: 100%;
                        height: 16px;
                        left: 0;
                        bottom: -16px;
                        background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 0H0V16H2.66667C2.66667 13.0545 5.05448 10.6667 8 10.6667C10.9455 10.6667 13.3333 13.0545 13.3333 16H16V0Z" fill="white"/></svg>');
                    }
                `}>
                    <div className={css`display: flex;gap: 32px;`}>
                        <div className={css`flex: 1;`}>
                            <div className={css`color: #6C6C71;font-size: 14px;line-height: 1.16;margin-bottom: 16px;`}>Информация о заказе</div>
                            <div className={css`margin-bottom: 16px;padding-bottom: 16px;border-bottom: 1px solid #D7DADD; display: flex;gap:32px;justify-content:space-between;min-height: 106px;`}>
                                <div className={css`flex: 0 1 354px;`}>Размещение в сквозном слайдере «Интересные события»</div>
                                <div>на 7 дней</div>
                                <div className={css`flex: 0 1 160px;font-weight: 500;color: #8553F9;text-align: right;`}>5 000 руб.</div>
                            </div>
                            <div>Итого: <span className={css`font-weight: 500;color: #8553F9;`}>5 000 руб.</span></div>
                        </div>
                        <CheckIcon/>
                    </div>
                </div>
                <div className={css`display: flex;gap:16px;`}>
                    <Button className={cx(css`color:#8553F9!important;background-color:#fff!important;`)}>К истории заказов</Button>
                    <Button>Мои мероприятия</Button>
                </div>
        </motion.div>
        }

		</div>
            </Container>
        </LkWrapper>
    )
};

export default UserEvents;
