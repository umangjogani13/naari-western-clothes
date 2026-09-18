import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchActiveHeroSlides } from '../../store/slices/heroSliderSlice';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

function HeroSlider() {
  const dispatch = useDispatch();
  const { 
    activeSlides = [], 
    slides: legacySlides = [], 
    loading = false 
  } = useSelector((state) => state.heroSlider || {});

  const [heroSlide, setHeroSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Fetch active slides from Redux thunk on mount
  useEffect(() => {
    dispatch(fetchActiveHeroSlides());
  }, [dispatch]);

  // Support both activeSlides and slides state keys from Redux, ensuring only Active slides are rendered
  const rawSlides = (activeSlides && activeSlides.length > 0) ? activeSlides : (legacySlides || []);
  const slides = rawSlides.filter((s) => !s.status || s.status.toLowerCase() === 'active');
  const totalSlides = slides.length;

  // Keep heroSlide within bounds when slides change
  useEffect(() => {
    if (totalSlides > 0 && heroSlide >= totalSlides) {
      setHeroSlide(0);
    }
  }, [totalSlides, heroSlide]);

  // Auto-advance Hero Slider every 6 seconds if multiple slides exist and slider is not hovered
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused]);

  const handlePrev = useCallback(() => {
    setHeroSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleNext = useCallback(() => {
    setHeroSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Resolve image URL (prepend leading slash if relative path)
  const resolveImageUrl = (img) => {
    if (!img) return '/images/hero_banner.jpg';
    if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:')) {
      return img;
    }
    return img.startsWith('/') ? img : `/${img}`;
  };

  const handleImageError = (e) => {
    const fallback = '/images/hero_banner.jpg';
    if (!e.target.src.endsWith(fallback)) {
      e.target.src = fallback;
    }
  };

  // Render CTA button (Link for internal routes, <a> for hash or external URLs)
  const renderButton = (text, link, isPrimary = true) => {
    if (!text) return null;
    const isInternal = link && link.startsWith('/') && !link.startsWith('//');
    const className = isPrimary
      ? "bg-black hover:bg-rose-600 text-[9px] sm:text-[11px] text-white font-semibold tracking-[0.2em] uppercase py-2.5 sm:py-3.5 px-4 sm:px-6 text-center transition-all duration-300 shadow-md active:scale-95 whitespace-nowrap inline-block"
      : "border border-black text-black hover:bg-black hover:text-white text-[9px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase py-2.5 sm:py-3.5 px-4 sm:px-6 text-center transition-all duration-300 active:scale-95 whitespace-nowrap inline-block";

    if (isInternal) {
      return (
        <Link to={link} className={className}>
          {text}
        </Link>
      );
    }
    return (
      <a href={link || '#new-arrivals'} className={className}>
        {text}
      </a>
    );
  };

  // Loading skeleton placeholder while initial request is pending
  if (loading && totalSlides === 0) {
    return (
      <section className="relative w-full h-[320px] sm:h-[480px] md:h-[620px] bg-[#EAE3DB]/70 animate-pulse flex items-center justify-between px-6 sm:px-12 md:px-20 lg:px-24">
        <div className="w-full md:w-1/2 space-y-4">
          <div className="h-3 w-28 bg-gray-400/30 rounded" />
          <div className="h-10 w-3/4 bg-gray-400/40 rounded" />
          <div className="h-4 w-1/2 bg-gray-400/30 rounded" />
          <div className="flex gap-3 pt-3">
            <div className="h-9 w-32 bg-gray-400/40 rounded" />
            <div className="h-9 w-32 bg-gray-400/30 rounded" />
          </div>
        </div>
      </section>
    );
  }

  // Do not display if no slides are available
  if (totalSlides === 0) {
    return null;
  }

  const activeIndex = heroSlide % totalSlides;
  const currentSlide = slides[activeIndex];

  if (!currentSlide) {
    return null;
  }

  const slideImageUrl = resolveImageUrl(currentSlide.image);

  return (
    <section 
      className="relative w-full h-[320px] sm:h-[480px] md:h-[620px] overflow-hidden group/hero transition-colors duration-700"
      style={{ backgroundColor: currentSlide.bgColor || '#EAE3DB' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute inset-0 flex items-center justify-between">
        
        {/* Left Text Content */}
        <div className="w-full md:w-1/2 px-6 sm:px-12 md:px-20 lg:px-24 flex flex-col justify-center z-10 text-left">
          {currentSlide.subtitle && (
            <span 
              key={`sub-${activeIndex}`}
              className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-gray-700 font-semibold mb-2 sm:mb-4 animate-fade-in"
            >
              {currentSlide.subtitle}
            </span>
          )}

          <h1 
            key={`title-${activeIndex}`}
            className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal leading-tight text-gray-900 tracking-wide mb-3 sm:mb-6 uppercase whitespace-pre-line animate-fade-in"
          >
            {currentSlide.title}
          </h1>

          {currentSlide.description && (
            <p 
              key={`desc-${activeIndex}`}
              className="text-xs sm:text-base text-gray-600 font-light leading-relaxed tracking-wide mb-6 sm:mb-8 max-w-sm animate-fade-in"
            >
              {currentSlide.description}
            </p>
          )}

          <div className="flex flex-row gap-3 sm:gap-4">
            {renderButton(currentSlide.primaryBtnText, currentSlide.primaryBtnLink, true)}
            {renderButton(currentSlide.secondaryBtnText, currentSlide.secondaryBtnLink, false)}
          </div>
        </div>

        {/* Right Image Content */}
        <div className="hidden md:block w-1/2 h-full relative">
          <div 
            key={`img-${activeIndex}`}
            className="w-full h-full transition-opacity duration-1000 ease-in-out"
          >
            <img 
              src={slideImageUrl} 
              alt={currentSlide.title ? currentSlide.title.replace('\n', ' ') : 'Hero Slide'} 
              className="w-full h-full object-cover object-center transition-transform duration-1000"
              onError={handleImageError}
            />
          </div>
          {/* Subtle Gradient Fade from current slide background color to image */}
          <div 
            className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r pointer-events-none" 
            style={{
              backgroundImage: `linear-gradient(to right, ${currentSlide.bgColor || '#EAE3DB'}, transparent)`
            }}
          />
        </div>

        {/* Mobile Image Overlay (Becomes background) */}
        <div className="md:hidden absolute inset-0 opacity-20 pointer-events-none">
          <img 
            src={slideImageUrl} 
            alt="Hero Slide Mobile Background" 
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        </div>
      </div>

      {/* Navigation Arrows (Visible on hover when multiple slides exist) */}
      {totalSlides > 1 && (
        <>
          <button 
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 sm:w-10 h-8 sm:h-10 rounded-full bg-white/70 hover:bg-white text-gray-800 flex items-center justify-center shadow-md backdrop-blur-xs transition-all duration-300 opacity-0 group-hover/hero:opacity-100 z-30 cursor-pointer"
            aria-label="Previous Slide"
          >
            <FiChevronLeft size={18} />
          </button>
          <button 
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 sm:w-10 h-8 sm:h-10 rounded-full bg-white/70 hover:bg-white text-gray-800 flex items-center justify-center shadow-md backdrop-blur-xs transition-all duration-300 opacity-0 group-hover/hero:opacity-100 z-30 cursor-pointer"
            aria-label="Next Slide"
          >
            <FiChevronRight size={18} />
          </button>
        </>
      )}

      {/* Hero Slider Dots */}
      {totalSlides > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2.5 z-20">
          {slides.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setHeroSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === idx ? 'bg-black w-6' : 'bg-black/30 w-2 hover:bg-black/50'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default HeroSlider;
