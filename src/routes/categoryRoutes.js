const express = require('express');
const router = express.Router();
const categoryController = require('../presentation/controllers/CategoryController');
const { authenticate, authorize } = require('../presentation/middleware/auth');

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);
router.post('/', authenticate, authorize('admin'), categoryController.create);
router.put('/:id', authenticate, authorize('admin'), categoryController.update);
router.delete('/:id', authenticate, authorize('admin'), categoryController.delete);

module.exports = router;
