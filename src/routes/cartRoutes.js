const express = require('express');
const router = express.Router();
const cartController = require('../presentation/controllers/CartController');
const { authenticate } = require('../presentation/middleware/auth');

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/', cartController.addItem);
router.put('/item', cartController.updateItem);
router.delete('/item/:id', cartController.removeItem);

module.exports = router;
