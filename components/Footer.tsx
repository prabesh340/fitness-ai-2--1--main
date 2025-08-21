'use client';

import * as React from 'react';
import { useScrollAnimation } from './useScrollAnimation';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';

// Sample partner logos - replace with your actual logo URLs
const partnerLogos = [
  { name: 'Company 1', logo: '/logos/company1.png' },
  { name: 'Company 2', logo: '/logos/company2.png' },
  { name: 'Company 3', logo: '/logos/company3.png' },
  { name: 'Company 4', logo: '/logos/company4.png' },
  { name: 'Company 5', logo: '/logos/company5.png' },
  { name: 'Company 6', logo: '/logos/company6.png' },
];

const Footer: React.FC = () => {
  const { ref, isVisible } = useScrollAnimation({ triggerOnce: true, threshold: 0.1 });

  return (
    <footer
      ref={ref as React.RefObject<HTMLElement>}
      className={`absolute w-full bottom-1 mt-auto scroll-reveal ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="py-8 px-4">
        <Swiper
          modules={[Autoplay]}
          spaceBetween={30}
          slidesPerView={2}
          loop={true}
          autoplay={{
            delay: 2000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          speed={1000}
          allowTouchMove={true}
          freeMode={false}
          className="partner-slider"
          breakpoints={{
            320: { slidesPerView: 2 },
            640: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 6 },
          }}
          style={{ width: '100%', height: 'auto' }}
        >
          {partnerLogos.map((partner, index) => (
            <SwiperSlide key={index}>
              <div className="flex items-center justify-center p-4">
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </footer>
  );
};

export default Footer;
