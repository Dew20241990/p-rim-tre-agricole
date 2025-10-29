import express from 'express';
import { getDashboardStats, getSettlementData, getAdministrativeIssues, getRecentProcedures } from '../controllers/dashboard.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Ensure all routes are protected and return JSON
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error in /stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error getting dashboard statistics',
      error: error.message
    });
  }
});

router.get('/settlement', auth, async (req, res) => {
  try {
    const settlement = await getSettlementData();
    res.json({ success: true, data: settlement });
  } catch (error) {
    console.error('Error in /settlement:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error getting settlement data',
      error: error.message
    });
  }
});

router.get('/issues', auth, async (req, res) => {
  try {
    const issues = await getAdministrativeIssues();
    res.json({ success: true, data: issues });
  } catch (error) {
    console.error('Error in /issues:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error getting administrative issues',
      error: error.message
    });
  }
});

router.get('/procedures', auth, async (req, res) => {
  try {
    const procedures = await getRecentProcedures();
    res.json({ success: true, data: procedures });
  } catch (error) {
    console.error('Error in /procedures:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error getting recent procedures',
      error: error.message
    });
  }
});

export default router;