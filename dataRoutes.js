// Data Routes Handler
const express = require('express');
const router = express.Router();
const fileManager = require('../utils/fileManager');
const dataParser = require('../utils/dataParser');

// Save data endpoint
router.post('/save-data', async (req, res) => {
  try {
    const data = req.body;
    
    if (!data || !data.type || !data.site) {
      return res.status(400).json({
        error: 'Invalid data format',
        required: ['type', 'site']
      });
    }

    // Parse and validate data
    const parsedData = dataParser.parseData(data);
    
    // Save to appropriate folder
    const savedPath = await fileManager.saveData(parsedData);
    
    console.log(`✅ Data saved: ${savedPath}`);
    
    res.json({
      success: true,
      message: 'Data saved successfully',
      path: savedPath,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error saving data:', error);
    res.status(500).json({
      error: 'Failed to save data',
      message: error.message
    });
  }
});

// Get today's stats
router.get('/stats/today', async (req, res) => {
  try {
    const stats = await fileManager.getTodayStats();
    res.json(stats);
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      error: 'Failed to get stats',
      message: error.message
    });
  }
});

// Get recent activity
router.get('/activity/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const activities = await fileManager.getRecentActivity(limit);
    res.json(activities);
  } catch (error) {
    console.error('Error getting recent activity:', error);
    res.status(500).json({
      error: 'Failed to get recent activity',
      message: error.message
    });
  }
});

// Get data by site and date
router.get('/data/:site/:date', async (req, res) => {
  try {
    const { site, date } = req.params;
    const data = await fileManager.getDataBySiteAndDate(site, date);
    res.json(data);
  } catch (error) {
    console.error('Error getting data:', error);
    res.status(500).json({
      error: 'Failed to get data',
      message: error.message
    });
  }
});

// List all sites with data
router.get('/sites', async (req, res) => {
  try {
    const sites = await fileManager.listSites();
    res.json(sites);
  } catch (error) {
    console.error('Error listing sites:', error);
    res.status(500).json({
      error: 'Failed to list sites',
      message: error.message
    });
  }
});

module.exports = router;