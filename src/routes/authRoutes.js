const express = require('express');
const router = express.Router();
const authController = require('../presentation/controllers/AuthController');
const { authenticate } = require('../presentation/middleware/auth');
const { registerValidator, loginValidator } = require('../presentation/validators/authValidator');

router.post('/register', registerValidator, authController.register);
router.post('/login', loginValidator, authController.login);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);
router.delete('/profile', authenticate, authController.deleteAccount);

module.exports = router;
