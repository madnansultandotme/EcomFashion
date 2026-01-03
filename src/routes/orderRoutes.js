const express = require('express');
const router = express.Router();
const orderController = require('../presentation/controllers/OrderController');
const { authenticate, authorize } = require('../presentation/middleware/auth');

router.use(authenticate);

router.post('/', orderController.create);
router.get('/', orderController.getUserOrders);
router.get('/all', authorize('admin'), orderController.getAllOrders);
router.get('/:id', orderController.getById);
router.put('/:id/status', authorize('admin'), orderController.updateStatus);
router.post('/:id/pay', orderController.mockPayment);

module.exports = router;
