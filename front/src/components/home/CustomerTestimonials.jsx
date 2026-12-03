import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FaStar } from 'react-icons/fa';
import { fetchFeaturedReviews } from '../../store/slices/reviewSlice';

function CustomerTestimonials() {
  const dispatch = useDispatch();
  const { featured: reviews = [], loading } = useSelector((state) => state.reviews || {});
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchFeaturedReviews());
  }, [dispatch]);

  // If no testimonials available from backend API, do not display section
  if (loading || !reviews || reviews.length === 0) {
    return null;
  }

  // Display 3 testimonials on desktop based on index
  const visibleReviews = reviews.slice(testimonialIndex * 3, testimonialIndex * 3 + 3);
  const displayItems = visibleReviews.length > 0 ? visibleReviews : reviews.slice(0, 3);
  const pageCount = Math.max(1, Math.ceil(reviews.length / 3));

  return (
    <section className="bg-white md:py-8 py-4">
      <div className="container mx-auto px-4 text-center">
        
        {/* Header */}
        <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
          <h2 className="text-md sm:text-2xl font-serif font-medium sm:tracking-[0.2em] tracking-[0.1rem] text-gray-950 uppercase">
            WHAT OUR CUSTOMERS SAY
          </h2>
          <a 
            href="#testimonials" 
            className="text-[10px] sm:text-xs font-bold uppercase sm:tracking-[0.2em] tracking-[0.1rem] text-gray-900 hover:text-rose-600 transition-colors border-b border-black hover:border-rose-600 pb-0.5"
          >
            VIEW ALL
          </a>
        </div>

        {/* Testimonial boxes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayItems.map((t, idx) => (
            <div 
              key={t._id || t.id || idx} 
              className="bg-[#FBFBFA] border border-gray-100/50 p-4 rounded-sm shadow-sm hover:-translate-y-1 transition-all duration-300 text-left flex flex-col justify-between min-h-[180px] sm:min-h-[200px]"
            >
              <div>
                {/* Star Rating */}
                <div className="flex space-x-1 text-amber-400 mb-3 sm:mb-4">
                  {[...Array(t.stars || t.rating || 5)].map((_, i) => (
                    <FaStar key={i} className="w-3.5 h-3.5" />
                  ))}
                </div>
                {/* Comment */}
                <p className="text-xs sm:text-sm text-gray-800 font-light italic leading-relaxed tracking-wide">
                  "{t.comment}"
                </p>
              </div>
              {/* Author & Product */}
              <div className="mt-4 pt-3 border-t border-gray-100/60 flex items-center justify-between">
                <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-gray-700">
                  {t.name || t.customer}
                </h4>
                {t.productName && (
                  <span className="text-[10px] text-gray-400 font-medium truncate max-w-[120px]">
                    {t.productName}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Slider Dots */}
        {pageCount > 1 && (
          <div className="flex justify-center space-x-2 mt-8">
            {[...Array(pageCount)].map((_, i) => (
              <button 
                key={i}
                onClick={() => setTestimonialIndex(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  testimonialIndex === i ? 'bg-black w-4' : 'bg-black/20'
                }`}
                aria-label={`Go to Testimonial slide ${i + 1}`}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
}

export default CustomerTestimonials;
