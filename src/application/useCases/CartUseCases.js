const cartRepository = require('../../infrastructure/repositories/CartRepository');
const productRepository = require('../../infrastructure/repositories/ProductRepository');

class CartUseCases {
  async getCart(userId) {
    const cart = await cartRepository.findByUserId(userId);
    return cart || { userId, items: [] };
  }

  async addToCart(userId, productId, quantity = 1) {
    const product = await productRepository.findById(productId);
    if (!product) throw { status: 404, message: 'Product not found' };
    if (product.stock < quantity) throw { status: 400, message: 'Insufficient stock' };
    
    return cartRepository.addItem(userId, productId, quantity);
  }

  async updateCartItem(userId, productId, quantity) {
    const product = await productRepository.findById(productId);
    if (!product) throw { status: 404, message: 'Product not found' };
    if (product.stock < quantity) throw { status: 400, message: 'Insufficient stock' };
    
    return cartRepository.updateItemQuantity(userId, productId, quantity);
  }

  async removeFromCart(userId, productId) {
    return cartRepository.removeItem(userId, productId);
  }

  async clearCart(userId) {
    return cartRepository.clear(userId);
  }
}

module.exports = new CartUseCases();
