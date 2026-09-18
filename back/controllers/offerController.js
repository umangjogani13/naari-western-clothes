const mongoose = require('mongoose');
const Offer = require('../models/offerModel');
const Product = require('../models/productModel');

/**
 * Calculation helper: Evaluates active offers against a product
 * and returns the best applicable discount details.
 */
const calculateBestDiscount = (product, activeOffers) => {
  if (!product || !product.price || !Array.isArray(activeOffers) || activeOffers.length === 0) {
    return {
      discountedPrice: product?.salePrice || product?.price || 0,
      originalPrice: product?.price || 0,
      savings: 0,
      appliedOffer: null
    };
  }

  const now = new Date();
  let bestOffer = null;
  let maxSavings = 0;
  let finalDiscountedPrice = product.price;

  for (const offer of activeOffers) {
    // 1. Status check
    if (offer.status !== 'Active') continue;

    // 2. Date validity check
    if (offer.startDate && new Date(offer.startDate) > now) continue;
    if (offer.endDate && new Date(offer.endDate) < now) continue;

    // 3. Minimum purchase / price check
    if (offer.minPurchaseAmount > 0 && product.price < offer.minPurchaseAmount) {
      continue;
    }

    // 4. Target scope check
    let isTargetMatch = false;
    if (offer.targetType === 'all_products') {
      isTargetMatch = true;
    } else if (offer.targetType === 'category') {
      const prodCategory = (product.category || '').trim().toLowerCase();
      isTargetMatch = (offer.targetCategories || []).some(
        (cat) => cat.trim().toLowerCase() === prodCategory
      );
    } else if (offer.targetType === 'specific_products') {
      const prodId = (product._id || product.id || '').toString();
      isTargetMatch = (offer.targetProducts || []).some(
        (tp) => (tp._id || tp || '').toString() === prodId
      );
    }

    if (!isTargetMatch) continue;

    // 5. Calculate discount
    let discountAmount = 0;
    if (offer.discountType === 'percentage') {
      discountAmount = (product.price * Number(offer.discountValue)) / 100;
      if (offer.maxDiscountAmount > 0 && discountAmount > offer.maxDiscountAmount) {
        discountAmount = offer.maxDiscountAmount;
      }
    } else if (offer.discountType === 'fixed') {
      discountAmount = Math.min(product.price, Number(offer.discountValue));
    }

    discountAmount = Math.round(discountAmount);

    if (discountAmount > maxSavings) {
      maxSavings = discountAmount;
      bestOffer = offer;
      finalDiscountedPrice = Math.max(0, Math.round(product.price - discountAmount));
    }
  }

  if (bestOffer && maxSavings > 0) {
    const effectiveDiscountPercent = Math.round((maxSavings / product.price) * 100);
    return {
      discountedPrice: finalDiscountedPrice,
      originalPrice: product.price,
      savings: maxSavings,
      effectiveDiscount: effectiveDiscountPercent,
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

  return {
    discountedPrice: product.salePrice || product.price,
    originalPrice: product.oldPrice || product.price,
    savings: product.price > (product.salePrice || product.price) ? product.price - (product.salePrice || product.price) : 0,
    appliedOffer: null
  };
};

const offerController = {
  calculateBestDiscount,

  // GET /api/offers (Public: Active & currently valid offers)
  getActiveOffers: async (req, res) => {
    try {
      const now = new Date();
      const offers = await Offer.find({
        status: 'Active',
        $and: [
          { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
          { $or: [{ endDate: null }, { endDate: { $gte: now } }] }
        ]
      })
        .populate('targetProducts', 'name image price category')
        .sort({ priority: -1, createdAt: -1 })
        .lean();

      res.json({
        success: true,
        count: offers.length,
        offers
      });
    } catch (error) {
      console.error('[Offer getActiveOffers error]:', error.message);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch active offers',
        error: error.message,
        offers: []
      });
    }
  },

  // GET /api/offers/admin (Admin: All offers with statistics)
  getAllOffersAdmin: async (req, res) => {
    try {
      const { search, status, targetType, discountType } = req.query;
      const filter = {};

      if (search) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [{ title: regex }, { description: regex }, { badgeText: regex }];
      }

      if (status && status !== 'All') {
        filter.status = status;
      }

      if (targetType && targetType !== 'All') {
        filter.targetType = targetType;
      }

      if (discountType && discountType !== 'All') {
        filter.discountType = discountType;
      }

      const offers = await Offer.find(filter)
        .populate('targetProducts', 'name image price category')
        .sort({ createdAt: -1 })
        .lean();

      // Compute statistics
      const allOffers = await Offer.find().lean();
      const now = new Date();

      let activeCount = 0;
      let expiredCount = 0;
      let inactiveCount = 0;
      let percentageCount = 0;
      let fixedCount = 0;

      for (const o of allOffers) {
        if (o.status === 'Inactive') {
          inactiveCount++;
        } else if (o.endDate && new Date(o.endDate) < now) {
          expiredCount++;
        } else {
          activeCount++;
        }

        if (o.discountType === 'percentage') percentageCount++;
        if (o.discountType === 'fixed') fixedCount++;
      }

      res.json({
        success: true,
        count: offers.length,
        stats: {
          total: allOffers.length,
          active: activeCount,
          inactive: inactiveCount,
          expired: expiredCount,
          percentage: percentageCount,
          fixed: fixedCount
        },
        offers
      });
    } catch (error) {
      console.error('[Offer getAllOffersAdmin error]:', error.message);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch admin offers',
        error: error.message,
        offers: []
      });
    }
  },

  // GET /api/offers/:id (Public / Admin: Single offer)
  getOfferById: async (req, res) => {
    try {
      const { id } = req.params;
      const offer = await Offer.findById(id)
        .populate('targetProducts', 'name image price category')
        .lean();

      if (!offer) {
        return res.status(404).json({ success: false, message: 'Offer not found' });
      }

      res.json({ success: true, offer });
    } catch (error) {
      console.error('[Offer getOfferById error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to fetch offer', error: error.message });
    }
  },

  // POST /api/offers (Admin: Create new offer)
  createOffer: async (req, res) => {
    try {
      const {
        title,
        description,
        badgeText,
        discountType,
        discountValue,
        minPurchaseAmount,
        maxDiscountAmount,
        startDate,
        endDate,
        targetType,
        targetCategories,
        targetProducts,
        status,
        priority
      } = req.body;

      if (!title || !discountValue) {
        return res.status(400).json({
          success: false,
          message: 'Offer title and discount value are required.'
        });
      }

      if (discountType === 'percentage' && (Number(discountValue) <= 0 || Number(discountValue) > 100)) {
        return res.status(400).json({
          success: false,
          message: 'Percentage discount must be between 1 and 100%.'
        });
      }

      if (discountType === 'fixed' && Number(discountValue) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Fixed discount must be greater than 0.'
        });
      }

      if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date.'
        });
      }

      const newOffer = new Offer({
        title: title.trim(),
        description: description ? description.trim() : '',
        badgeText: badgeText ? badgeText.trim().toUpperCase() : 'SPECIAL OFFER',
        discountType: discountType === 'fixed' ? 'fixed' : 'percentage',
        discountValue: Number(discountValue),
        minPurchaseAmount: Number(minPurchaseAmount) || 0,
        maxDiscountAmount: Number(maxDiscountAmount) || 0,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        targetType: ['category', 'specific_products'].includes(targetType) ? targetType : 'all_products',
        targetCategories: Array.isArray(targetCategories) ? targetCategories : [],
        targetProducts: Array.isArray(targetProducts) ? targetProducts : [],
        status: status === 'Inactive' ? 'Inactive' : 'Active',
        priority: Number(priority) || 1
      });

      await newOffer.save();

      res.status(201).json({
        success: true,
        message: 'Offer created successfully',
        offer: newOffer
      });
    } catch (error) {
      console.error('[Offer createOffer error]:', error.message);
      res.status(500).json({ success: false, message: 'Server error creating offer', error: error.message });
    }
  },

  // PUT /api/offers/:id (Admin: Update offer)
  updateOffer: async (req, res) => {
    try {
      const { id } = req.params;
      const {
        title,
        description,
        badgeText,
        discountType,
        discountValue,
        minPurchaseAmount,
        maxDiscountAmount,
        startDate,
        endDate,
        targetType,
        targetCategories,
        targetProducts,
        status,
        priority
      } = req.body;

      if (!title || !discountValue) {
        return res.status(400).json({
          success: false,
          message: 'Offer title and discount value are required.'
        });
      }

      if (discountType === 'percentage' && (Number(discountValue) <= 0 || Number(discountValue) > 100)) {
        return res.status(400).json({
          success: false,
          message: 'Percentage discount must be between 1 and 100%.'
        });
      }

      if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date.'
        });
      }

      const updated = await Offer.findByIdAndUpdate(
        id,
        {
          title: title.trim(),
          description: description ? description.trim() : '',
          badgeText: badgeText ? badgeText.trim().toUpperCase() : 'SPECIAL OFFER',
          discountType: discountType === 'fixed' ? 'fixed' : 'percentage',
          discountValue: Number(discountValue),
          minPurchaseAmount: Number(minPurchaseAmount) || 0,
          maxDiscountAmount: Number(maxDiscountAmount) || 0,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          targetType: ['category', 'specific_products'].includes(targetType) ? targetType : 'all_products',
          targetCategories: Array.isArray(targetCategories) ? targetCategories : [],
          targetProducts: Array.isArray(targetProducts) ? targetProducts : [],
          status: status === 'Inactive' ? 'Inactive' : 'Active',
          priority: Number(priority) || 1
        },
        { returnDocument: 'after', runValidators: true }
      );

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Offer not found' });
      }

      res.json({
        success: true,
        message: 'Offer updated successfully',
        offer: updated
      });
    } catch (error) {
      console.error('[Offer updateOffer error]:', error.message);
      res.status(500).json({ success: false, message: 'Server error updating offer', error: error.message });
    }
  },

  // DELETE /api/offers/:id (Admin: Delete offer)
  deleteOffer: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await Offer.findByIdAndDelete(id);

      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Offer not found' });
      }

      res.json({
        success: true,
        message: 'Offer deleted successfully',
        id
      });
    } catch (error) {
      console.error('[Offer deleteOffer error]:', error.message);
      res.status(500).json({ success: false, message: 'Server error deleting offer', error: error.message });
    }
  },

  // PATCH /api/offers/:id/status (Admin: Toggle Active/Inactive)
  toggleOfferStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const offer = await Offer.findById(id);

      if (!offer) {
        return res.status(404).json({ success: false, message: 'Offer not found' });
      }

      offer.status = offer.status === 'Active' ? 'Inactive' : 'Active';
      await offer.save();

      res.json({
        success: true,
        message: `Offer marked as ${offer.status}`,
        offer
      });
    } catch (error) {
      console.error('[Offer toggleOfferStatus error]:', error.message);
      res.status(500).json({ success: false, message: 'Server error toggling offer status', error: error.message });
    }
  },

  // POST /api/offers/calculate (Public: Calculate discount for arbitrary product or items)
  calculateOfferDiscount: async (req, res) => {
    try {
      const { product, items } = req.body;
      const now = new Date();

      const activeOffers = await Offer.find({
        status: 'Active',
        $and: [
          { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
          { $or: [{ endDate: null }, { endDate: { $gte: now } }] }
        ]
      })
        .sort({ priority: -1, createdAt: -1 })
        .lean();

      if (product) {
        const result = calculateBestDiscount(product, activeOffers);
        return res.json({ success: true, result });
      }

      if (Array.isArray(items)) {
        const results = items.map((item) => ({
          cartItemId: item.cartItemId,
          ...calculateBestDiscount(item, activeOffers)
        }));
        return res.json({ success: true, results });
      }

      res.status(400).json({ success: false, message: 'Product or items array required for calculation' });
    } catch (error) {
      console.error('[Offer calculateOfferDiscount error]:', error.message);
      res.status(500).json({ success: false, message: 'Discount calculation failed', error: error.message });
    }
  },

  // POST /api/offers/apply-to-catalog (Admin: Batch sync discount prices to Product database)
  applyOffersToCatalog: async (req, res) => {
    try {
      const now = new Date();
      const activeOffers = await Offer.find({
        status: 'Active',
        $and: [
          { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
          { $or: [{ endDate: null }, { endDate: { $gte: now } }] }
        ]
      })
        .sort({ priority: -1, createdAt: -1 })
        .lean();

      const products = await Product.find().lean();
      let updatedCount = 0;

      for (const p of products) {
        const discountResult = calculateBestDiscount(p, activeOffers);
        if (discountResult.appliedOffer) {
          await Product.findByIdAndUpdate(p._id, {
            salePrice: discountResult.discountedPrice,
            oldPrice: p.price,
            discount: discountResult.effectiveDiscount
          });
          updatedCount++;
        }
      }

      res.json({
        success: true,
        message: `Catalog synchronized: updated discount pricing on ${updatedCount} products.`,
        updatedCount
      });
    } catch (error) {
      console.error('[Offer applyOffersToCatalog error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to sync catalog prices', error: error.message });
    }
  }
};

module.exports = offerController;
