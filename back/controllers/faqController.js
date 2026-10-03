const Faq = require('../models/faqModel');

const faqController = {
  // GET /api/faqs (Public: Active FAQs)
  getFaqs: async (req, res) => {
    try {
      const faqs = await Faq.find({ status: 'Active' }).sort({ order: 1, createdAt: 1 }).lean();
      res.json({ success: true, count: faqs.length, faqs: faqs || [] });
    } catch (error) {
      console.error('[Faq getFaqs error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to fetch FAQs', faqs: [] });
    }
  },

  // POST /api/faqs (Admin: Create FAQ)
  createFaq: async (req, res) => {
    try {
      const { question, answer, category, order, status } = req.body;
      const faq = new Faq({ question, answer, category, order, status });
      await faq.save();
      res.status(201).json({ success: true, faq });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // PUT /api/faqs/:id (Admin: Update FAQ)
  updateFaq: async (req, res) => {
    try {
      const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json({ success: true, faq });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // DELETE /api/faqs/:id (Admin: Delete FAQ)
  deleteFaq: async (req, res) => {
    try {
      await Faq.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'FAQ deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = faqController;
