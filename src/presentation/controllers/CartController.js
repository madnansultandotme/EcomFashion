const cartUseCases = require('../../application/useCases/CartUseCases');

class CartController {
  async getCart(req, res, next) {
    try {
      const cart = await cartUseCases.getCart(req.user.id);
      res.json({ success: true, data: cart });
    } catch (error) {
      next(error);
    }
  }

  async addItem(req, res, next) {
    try {
      const { productId, quantity } = req.body;
      const cart = await cartUseCases.addToCart(req.user.id, productId, quantity);
      res.json({ success: true, data: cart });
    } catch (error) {
      next(error);
    }
  }

  async updateItem(req, res, next) {
    try {
      const { productId, quantity } = req.body;
      const cart = await cartUseCases.updateCartItem(req.user.id, productId, quantity);
      res.json({ success: true, data: cart });
    } catch (error) {
      next(error);
    }
  }

  async removeItem(req, res, next) {
    try {
      const cart = await cartUseCases.removeFromCart(req.user.id, req.params.id);
      res.json({ success: true, data: cart });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CartController();
