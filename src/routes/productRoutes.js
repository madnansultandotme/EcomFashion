const express = require('express');
const router = express.Router();
const productController = require('../presentation/controllers/ProductController');
const { authenticate, authorize } = require('../presentation/middleware/auth');
const { productValidator, productUpdateValidator } = require('../presentation/validators/productValidator');

router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.post('/', authenticate, authorize('admin'), productValidator, productController.create);
router.put('/:id', authenticate, authorize('admin'), productUpdateValidator, productController.update);
router.delete('/:id', authenticate, authorize('admin'), productController.delete);

module.exports = router;
