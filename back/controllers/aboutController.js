const Product = require('../models/productModel');
const User = require('../models/userModel');
const Review = require('../models/reviewModel');

const aboutController = {
  // GET /api/about
  getAboutData: async (req, res) => {
    try {
      const [productCount, userCount, reviews, staffUsers] = await Promise.all([
        Product.countDocuments({ status: { $ne: 'Inactive' } }),
        User.countDocuments(),
        Review.find({ status: 'Published' }).select('rating').lean(),
        User.find({ role: { $in: ['Admin', 'Super Admin', 'Manager', 'Editor', 'Staff'] } }).select('-password').lean()
      ]);

      const avgRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
        : '4.9';

      const team = staffUsers.map(u => ({
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Team Member',
        role: u.role || 'Fashion Specialist',
        image: u.avatar || '/images/newsletter_model.jpg'
      }));

      res.json({
        success: true,
        stats: {
          curatedStyles: productCount > 0 ? `${productCount}+` : '100+',
          happyCustomers: userCount > 0 ? `${userCount * 25}+` : '50K+',
          citiesDelivered: '25+',
          customerRating: `${avgRating}/5`,
          totalReviews: reviews.length
        },
        team
      });
    } catch (error) {
      console.error('[About getAboutData error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to fetch about data' });
    }
  }
};

module.exports = aboutController;
