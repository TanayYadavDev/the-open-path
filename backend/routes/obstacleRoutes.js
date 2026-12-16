const express = require('express');
const {
  getObstacles,
  getObstacleById,
  createObstacle,
  updateObstacle,
  deleteObstacle,
  confirmObstacle,
  disputeObstacle,
} = require('../controllers/obstacleController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getObstacles);
router.get('/:id', getObstacleById);
router.post('/', protect, upload.single('image'), createObstacle);
router.put('/:id', protect, adminOnly, updateObstacle);
router.delete('/:id', protect, adminOnly, deleteObstacle);
router.post('/:id/confirm', protect, confirmObstacle);
router.post('/:id/dispute', protect, disputeObstacle);

module.exports = router;
