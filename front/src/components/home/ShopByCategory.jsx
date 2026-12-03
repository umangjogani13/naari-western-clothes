import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { fetchFeaturedCategories } from '../../store/slices/categorySlice';

function ShopByCategory() {
  const dispatch = useDispatch();
  const { featured = [], loading } = useSelector((state) => state.categories || {});
  const categoryRef = useRef(null);

  // Dynamically fetch active featured categories from Redux
  useEffect(() => {
    dispatch(fetchFeaturedCategories());
  }, [dispatch]);

  const categoryList = (featured || []).map(cat => ({
    ...cat,
    link: `/category/${cat.slug || cat.name.toLowerCase()}`
  }));

  const scrollContainer = (direction) => {
    if (categoryRef.current) {
      const { scrollLeft, clientWidth } = categoryRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth / 1.5 : clientWidth / 1.5;
      categoryRef.current.scrollTo({ left: scrollLeft + scrollAmount, behavior: 'smooth' });
    }
  };

  // Do not render the Categories section if loading or if no category data is available from backend
  if (loading || !categoryList || categoryList.length === 0) {
    return null;
  }

  return (
    <section id="categories" className="container mx-auto px-4 md:py-8 py-4 relative group/section select-none">
      {/* Header */}
      <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
        <h2 className="text-md sm:text-2xl font-serif font-medium sm:tracking-[0.2em] tracking-[0.1rem] text-gray-950 uppercase">
          SHOP BY CATEGORY
        </h2>
        <Link 
          to="/shop" 
          className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gray-900 hover:text-rose-600 transition-colors border-b border-black hover:border-rose-600 pb-0.5"
        >
          VIEW ALL
        </Link>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Scroll Buttons */}
        <button 
          onClick={() => scrollContainer('left')}
          className="absolute -left-4 top-[40%] -translate-y-1/2 w-9 h-9 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-800 hover:text-rose-600 active:scale-95 transition-all opacity-0 group-hover/section:opacity-100 z-10 duration-300"
          aria-label="Scroll left"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>
        
        <button 
          onClick={() => scrollContainer('right')}
          className="absolute -right-4 top-[40%] -translate-y-1/2 w-9 h-9 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-800 hover:text-rose-600 active:scale-95 transition-all opacity-0 group-hover/section:opacity-100 z-10 duration-300"
          aria-label="Scroll right"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>

        {/* Category List */}
        <div 
          ref={categoryRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory"
        >
          {categoryList.map((cat, i) => {
            const targetUrl = cat.link || `/category/${cat.slug || cat.name.toLowerCase()}`;
            return (
              <div 
                key={cat._id || i} 
                className="min-w-[150px] w-[180px] sm:w-[220px] bg-white border border-gray-50 flex flex-col items-center group cursor-pointer snap-start"
              >
                {/* Category Image */}
                <Link to={targetUrl} className="w-full aspect-[3/4] overflow-hidden bg-gray-50 relative rounded-sm block">
                  <img 
                    src={cat.image || '/images/cat_dresses.jpg'} 
                    alt={cat.name} 
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </Link>

                {/* Title & Link */}
                <div className="py-4 text-center w-full">
                  <h3 className="text-xs sm:text-sm font-bold tracking-[0.2em] text-gray-900 uppercase truncate px-2">
                    <Link to={targetUrl} className="hover:text-rose-600 transition-colors">
                      {cat.name}
                    </Link>
                  </h3>
                  <Link 
                    to={targetUrl}
                    className="inline-block text-[9px] sm:text-[11px] font-semibold text-gray-400 hover:text-black uppercase tracking-widest mt-1.5 border-b border-transparent hover:border-black transition-all duration-200"
                  >
                    SHOP NOW
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ShopByCategory;
