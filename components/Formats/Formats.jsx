"use client"

import { css } from '@emotion/css';
import styled from "@emotion/styled";
import { Container } from "@/styles/ui";
import { useTheme } from '@emotion/react';
import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation } from 'swiper/modules';
import axios from 'axios';
import Link from 'next/link';
import { getApiUrl } from '@/functions/functions';

import SliderArrow from "@/public/images/svg/arrow.svg";

import image1 from '/public/images/formats_1.jpg'
import image2 from '/public/images/formats_2.jpg'
import image3 from '/public/images/formats_3.jpg'
import image4 from '/public/images/formats_4.jpg'
import image5 from '/public/images/formats_5.jpg'
import Image from 'next/image';

const customItems = [
  {
    image: image1,
    title: 'Маркетинг и PR'
  },
  {
    image: image2,
    title: 'IT-конференции'
  },
  {
    image: image3,
    title: 'HR-конференции'
  },
  {
    image: image4,
    title: 'Бизнес форумы'
  },
  {
    image: image5,
    title: 'Всё по менеджменту'
  },
  {
    image: image1,
    title: 'Маркетинг и PR'
  },
  {
    image: image2,
    title: 'IT-конференции'
  },
  {
    image: image3,
    title: 'HR-конференции'
  },
  {
    image: image4,
    title: 'Бизнес форумы'
  },
  {
    image: image5,
    title: 'Всё по менеджменту'
  },
]

const FormatsBlock = styled.div`
background-color: #F5F7FA;
            padding: 120px 0;
            overflow: hidden;

            @media(max-width: 575px) {
                padding: 96px 0 64px;
            }
`
const FormatsTitle = styled.div`
  font-family: Impact;
  line-height: 1.12;
  font-size: 36px;

  @media (max-width: 575px) {
    font-size: 28px;
}
`
const SliderBlockTopNav = styled.div`
	display: flex;
    gap: 16px;

    & > div {
        display: flex;
        cursor: pointer;
    }

    svg {
        @media(max-width: 575px) {
            width: 48px;
            height: 48px;
        }
    }
`
const Next = styled.div`
	width: 56px;
	height: 56px;
	border: 2px solid #8553F9;
	border-radius: 100%;
	display: flex;
	align-items: center;
	justify-content: center;

	@media(max-width: 575px) {
		width: 48px;
		height: 48px;
	}

	& > div {
		display: flex;
		width: 18px;
		height: 18px;
		position: relative;
		overflow: hidden;

		& > svg {
			position: absolute;
			transition: ${({theme}) => theme.transition};

			&:nth-of-type(2) {
				transform: translateX(18px);
			}
		}
	}
	
	&:hover {
		svg {
			transform: translateX(-18px);

			&:nth-of-type(2) {
				transform: translateX(0);
			}
		}
	}
`

export const Formats = ({ initialItems = null }) => {

  const navigationPrevRef = useRef(null);
      const navigationNextRef = useRef(null);
    const theme = useTheme();

    const [formatItems, setFormatItems] = useState(initialItems);
	const [isLoading, setIsLoading] = useState(!initialItems);
    useEffect(() => {
      if (!initialItems) {
        axios
          .get(getApiUrl("/backend/wp-json/events/v2/popular-formats/"))
          .then((response) => {
              setFormatItems(response.data.items);
              setIsLoading(false);
          })
          .catch((error) => {
              console.log(error);
          });
      }
    }, [initialItems]);

    const duplicatedItems = formatItems
  ? Array(Math.ceil(20 / formatItems.length)).fill(formatItems).flat()
  : [];

    return (
        <FormatsBlock>
            <Container>
              <div className={css`
                background: #fff;
                border-radius: 28px;
              `}>
                <div className={css`
                  padding: 40px;

                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 16px;

                  @media (max-width: 575px) {
                    padding: 32px 16px;
                  }
                  `}>

                <FormatsTitle>Популярные форматы</FormatsTitle>

                <SliderBlockTopNav>
                    <Next ref={navigationPrevRef}>
						<div>
							<SliderArrow />
							<SliderArrow />
						</div>
                    </Next>
                    <Next ref={navigationNextRef} style={{transform: 'rotate(180deg)'}}>
                        <div>
							<SliderArrow />
							<SliderArrow />
						</div>
                    </Next>
                </SliderBlockTopNav>
                </div>

            {

			isLoading ? (

  <>

  </>
) :

<div style={{padding: '0 32px 40px'}}>
            <Swiper
              modules={[Navigation]}
                slidesPerView='auto'
                navigation={{
                            prevEl: navigationPrevRef.current,
                            nextEl: navigationNextRef.current,
                }}
                loop
                        onSwiper={(swiper) => {
                            setTimeout(() => {
                                if (swiper.params) {
                                  swiper.params.navigation.prevEl = navigationPrevRef.current;
                                  swiper.params.navigation.nextEl = navigationNextRef.current;

                                  swiper.navigation.destroy();
                                  swiper.navigation.init();
                                  swiper.navigation.update();
                                }
                              }, 500);
                        }}
                        spaceBetween={26}

                className={css`
                  `}
            >
                        {formatItems && formatItems.map((item, index) => (

                            <SwiperSlide key={index} className={css`
                                max-width: 222px;
                            `}>
                            <Link

                            href={`/events/${item.subject ? `direction_${item.subject}/` : ''}${item.city ? `city_${item.city}/` : ''}${item.format ? `format_${item.format}/` : ''}`}
                            className={css`
                                max-width: 222px;
                                overflow: hidden;
                                position: relative;
                            `}>
								<img src={item.img} alt="" />

                                <div style={{fontSize: 18, fontWeight: 500, lineHeight: 1.36, marginTop: 16}} dangerouslySetInnerHTML={{
                                        __html: item.name.replace(/\r\n/g, ''),
                                      }}></div>
                            </Link>
                            </SwiperSlide>
                        ))}
            </Swiper>
			</div>
            }
</div>
</Container>
        </FormatsBlock>
    );
}