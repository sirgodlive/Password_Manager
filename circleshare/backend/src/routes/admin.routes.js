const express = require('express');
const router = express.Router();
const {
  addPlatform,
  getPlatforms,
  updatePlatform,
  deletePlatform,
  getStats,
} = require('../controllers/admin.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

router.use(authenticateToken, authorizeAdmin);

router.post('/platforms', addPlatform);
router.get('/platforms', getPlatforms);
router.put('/platforms/:id', updatePlatform);
router.delete('/platforms/:id', deletePlatform);
router.get('/stats', getStats);

module.exports = router;