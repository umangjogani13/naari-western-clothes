import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { 
  FiPlus, 
  FiMinus, 
  FiPhoneCall,
  FiTruck,
  FiRotateCcw,
  FiLock,
  FiHeart
} from 'react-icons/fi';

function Faqs() {
  const [faqs, setFaqs] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await axiosClient.get('/faqs');
        if (res && res.success && Array.isArray(res.faqs)) {
          setFaqs(res.faqs);
        }
      } catch (err) {
        console.warn('Failed to fetch FAQs:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="container mx-auto px-4 py-8 select-none font-sans min-h-[900px] text-left">
      
      {/* Breadcrumbs */}
      <nav className="text-xs text-gray-400 font-light mb-8 flex items-center gap-2.5 uppercase tracking-widest text-left">
        <Link to="/" className="hover:text-black transition-colors duration-200">Home</Link>
        <span className="text-gray-300">/</span>
        <span className="text-gray-800 font-medium">FAQs</span>
      </nav>

      {/* Top Banner (Split layout matching mockup) */}
      <div className="bg-[#FAF6F0] rounded-sm overflow-hidden border border-gray-100/50 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          
          {/* Left Text details */}
          <div className="md:col-span-7 p-8 sm:p-12 lg:p-16 text-left">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-gray-950 uppercase tracking-[0.2em] mb-4 leading-snug">
              Frequently Asked<br />Questions
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-light leading-relaxed tracking-wide max-w-xl">
              Find answers to the most common questions about our products, orders and services.
            </p>
          </div>

          {/* Right Image */}
          <div className="md:col-span-5 h-[240px] md:h-[320px] w-full">
            <img 
              src="/images/newsletter_model.jpg" 
              alt="FAQs Fashion Look" 
              className="w-full h-full object-cover object-top filter contrast-[0.98] brightness-[0.98]" 
            />
          </div>

        </div>
      </div>

      {/* Accordion list */}
      <div className="max-w-3xl mx-auto my-16 divide-y divide-gray-100">
        {loading ? (
          <div className="py-12 text-center text-xs text-gray-400">Loading FAQs...</div>
        ) : faqs.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">No FAQs available at the moment.</div>
        ) : (
          faqs.map((faq, index) => {
            const isOpen = activeIndex === index;
            return (
              <div key={faq._id || index} className="py-5 text-left">
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex justify-between items-center text-xs sm:text-xs font-bold uppercase tracking-widest text-gray-900 focus:outline-none py-1 group"
                >
                <span className="group-hover:text-rose-600 transition-colors">{faq.question}</span>
                <span className="text-gray-400 group-hover:text-black transition-colors ml-4 flex-shrink-0">
                  {isOpen ? <FiMinus className="w-3.5 h-3.5" /> : <FiPlus className="w-3.5 h-3.5" />}
                </span>
              </button>

              {/* Collapsible Content */}
              <div 
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? 'max-h-[200px] opacity-100 mt-4' : 'max-h-0 opacity-0'
                }`}
              >
                <p className="text-xs sm:text-[13px] text-gray-500 font-light tracking-wide leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        }))}
      </div>

      {/* Still Have Questions Box Widget */}
      <div className="max-w-3xl mx-auto bg-[#FAF6F0] border border-gray-100/50 p-6 sm:p-8 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-6 my-16 text-left">
        <div className="flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-gray-800 flex-shrink-0 shadow-sm">
            <FiPhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900">
              Still Have Questions?
            </h3>
            <p className="text-[11px] text-gray-400 font-light tracking-wide mt-1">
              Our customer support team is here to help you.
            </p>
          </div>
        </div>
        
        <Link 
          to="/contact" 
          className="bg-black hover:bg-rose-600 text-white text-[10px] font-bold tracking-[0.2em] uppercase py-3.5 px-8 rounded-sm shadow-sm transition-all duration-300 active:scale-[0.98]"
        >
          Contact Us
        </Link>
      </div>

      {/* Bottom Trust Promises Banner Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10 border-t border-b border-gray-100/80 my-16 text-center bg-[#FAF6F0]/20 rounded-sm">
        <div className="flex flex-col items-center gap-2 group cursor-default">
          <FiTruck className="w-5 h-5 text-gray-800 transition-transform duration-300 group-hover:scale-110 group-hover:text-rose-600" />
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-900">Free Shipping</h4>
            <p className="text-[9px] text-gray-400 font-light mt-0.5">On orders above ₹999</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 group cursor-default">
          <FiRotateCcw className="w-5 h-5 text-gray-800 transition-transform duration-300 group-hover:scale-110 group-hover:text-rose-600" />
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-900">Easy Returns</h4>
            <p className="text-[9px] text-gray-400 font-light mt-0.5">7-day return policy</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 group cursor-default">
          <FiLock className="w-5 h-5 text-gray-800 transition-transform duration-300 group-hover:scale-110 group-hover:text-rose-600" />
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-900">Secure Payment</h4>
            <p className="text-[9px] text-gray-400 font-light mt-0.5">100% secure checkout</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 group cursor-default">
          <FiHeart className="w-5 h-5 text-gray-800 transition-transform duration-300 group-hover:scale-110 group-hover:text-rose-600" />
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-900">Customer Support</h4>
            <p className="text-[9px] text-gray-400 font-light mt-0.5">We're here to help you</p>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Faqs;
