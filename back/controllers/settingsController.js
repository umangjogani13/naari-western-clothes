const Settings = require('../models/settingsModel');

const settingsController = {
  // GET /api/settings (Public - store settings, contact details, announcements)
  getSettings: async (req, res) => {
    try {
      let doc = await Settings.findOne().lean();
      if (!doc) {
        doc = await Settings.create({});
      }
      res.json({ success: true, settings: doc });
    } catch (error) {
      console.error('[Settings getSettings error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to fetch settings' });
    }
  },

  // PUT /api/settings (Admin: update store settings)
  updateSettings: async (req, res) => {
    try {
      let doc = await Settings.findOne();
      if (!doc) {
        doc = new Settings(req.body);
      } else {
        Object.assign(doc, req.body);
      }
      await doc.save();
      res.json({ success: true, message: 'Store settings updated successfully', settings: doc });
    } catch (error) {
      console.error('[Settings updateSettings error]:', error.message);
      res.status(500).json({ success: false, message: 'Failed to update settings' });
    }
  }
};

module.exports = settingsController;
