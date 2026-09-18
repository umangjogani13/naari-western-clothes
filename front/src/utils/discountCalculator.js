
export const calculateProductOffer = (product, activeOffers = []) => {
  if (!product || !product.price) {
    return {
      finalPrice: 0,
      originalPrice: 0,
      savings: 0,
      discountPercent: 0,
      appliedOffer: null
    };
  }

  // If backend already attached an appliedOffer, use it
  if (product.appliedOffer) {
    const orig = Number(product.oldPrice || product.price);
    const finalP = Number(product.discountedPrice || product.salePrice || product.price);
    const savings = Math.max(0, orig - finalP);
    const percent = orig > 0 ? Math.round((savings / orig) * 100) : 0;
    return {
      finalPrice: finalP,
      originalPrice: orig,
      savings,
      discountPercent: percent,
      appliedOffer: product.appliedOffer
    };
  }

  const basePrice = Number(product.price);
  if (!Array.isArray(activeOffers) || activeOffers.length === 0) {
    const saleP = product.salePrice ? Number(product.salePrice) : null;
    const finalP = saleP && saleP < basePrice ? saleP : basePrice;
    const savings = Math.max(0, basePrice - finalP);
    const percent = basePrice > 0 ? Math.round((savings / basePrice) * 100) : 0;
    return {
      finalPrice: finalP,
      originalPrice: basePrice,
      savings,
      discountPercent: percent,
      appliedOffer: null
    };
  }

  const now = new Date();
  let bestOffer = null;
  let maxSavings = 0;
  let finalPrice = basePrice;

  for (const offer of activeOffers) {
    // Status check
    if (offer.status !== 'Active') continue;

    // Date validity check
    if (offer.startDate && new Date(offer.startDate) > now) continue;
    if (offer.endDate && new Date(offer.endDate) < now) continue;

    // Minimum purchase check
    if (offer.minPurchaseAmount > 0 && basePrice < offer.minPurchaseAmount) {
      continue;
    }

    // Target scope check
    let matches = false;
    if (offer.targetType === 'all_products') {
      matches = true;
    } else if (offer.targetType === 'category') {
      const prodCategory = (product.category || '').trim().toLowerCase();
      matches = (offer.targetCategories || []).some(
        (c) => c.trim().toLowerCase() === prodCategory
      );
    } else if (offer.targetType === 'specific_products') {
      const prodId = (product._id || product.id || '').toString();
      matches = (offer.targetProducts || []).some(
        (tp) => (tp._id || tp.id || tp || '').toString() === prodId
      );
    }

    if (!matches) continue;

    // Calculate discount amount
    let discountAmount = 0;
    if (offer.discountType === 'percentage') {
      discountAmount = (basePrice * Number(offer.discountValue)) / 100;
      if (offer.maxDiscountAmount > 0 && discountAmount > offer.maxDiscountAmount) {
        discountAmount = offer.maxDiscountAmount;
      }
    } else if (offer.discountType === 'fixed') {
      discountAmount = Math.min(basePrice, Number(offer.discountValue));
    }

    discountAmount = Math.round(discountAmount);

    if (discountAmount > maxSavings) {
      maxSavings = discountAmount;
      bestOffer = offer;
      finalPrice = Math.max(0, basePrice - discountAmount);
    }
  }

  if (bestOffer && maxSavings > 0) {
    const percent = Math.round((maxSavings / basePrice) * 100);
    return {
      finalPrice,
      originalPrice: basePrice,
      savings: maxSavings,
      discountPercent: percent,
      appliedOffer: {
        _id: bestOffer._id,
        title: bestOffer.title,
        badgeText: bestOffer.badgeText || (bestOffer.discountType === 'percentage' ? `${bestOffer.discountValue}% OFF` : `₹${bestOffer.discountValue} OFF`),
        discountType: bestOffer.discountType,
        discountValue: bestOffer.discountValue,
        minPurchaseAmount: bestOffer.minPurchaseAmount,
        maxDiscountAmount: bestOffer.maxDiscountAmount,
        endDate: bestOffer.endDate,
        savings: maxSavings
      }
    };
  }

  // Fallback to product salePrice if exists
  const saleP = product.salePrice ? Number(product.salePrice) : null;
  const finalP = saleP && saleP < basePrice ? saleP : basePrice;
  const savings = Math.max(0, basePrice - finalP);
  const percent = basePrice > 0 ? Math.round((savings / basePrice) * 100) : 0;

  return {
    finalPrice: finalP,
    originalPrice: basePrice,
    savings,
    discountPercent: percent,
    appliedOffer: null
  };
};

/**
 * Format currency in Indian format
 */
export const formatPrice = (amount) => {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
};
