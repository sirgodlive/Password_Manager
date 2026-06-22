const express = require('express');
const router = express.Router();
const {
  createGroup,
  getAllGroups,
  getGroupById,
  joinGroup,
  approveMember,
  updateCredentials,
  getCredentials,
  leaveGroup,
} = require('../controllers/group.controller');
const { authenticateToken, authorizeHost } = require('../middleware/auth.middleware');

router.post('/create', authenticateToken, createGroup);
router.get('/', getAllGroups);
router.get('/:groupId', getGroupById);
router.post('/:groupId/join', authenticateToken, joinGroup);
router.put('/:groupId/approve/:userId', authenticateToken, approveMember);
router.put('/:groupId/credentials', authenticateToken, updateCredentials);
router.get('/:groupId/credentials', authenticateToken, getCredentials);
router.post('/:groupId/leave', authenticateToken, leaveGroup);

module.exports = router;