const Cart = require('../../domain/models/Cart');

class CartRepository {
  async findByUserId(userId) {
    return Cart.findOne({ userId }).populate('items.productId');
  }

  async createOrUpdate(userId, items) {
    return Cart.findOneAndUpdate(
      { userId },
      { userId, items },
      { new: true, upsert: true }
    ).populate('items.productId');
  }

  async addItem(userId, productId, quantity) {
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({ userId, items: [{ productId, quantity }] });
    } else {
      const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
    }
    
    await cart.save();
    return cart.populate('items.productId');
  }

  async updateItemQuantity(userId, productId, quantity) {
    const cart = await Cart.findOne({ userId });
    if (!cart) return null;
    
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();
    }
    return cart.populate('items.productId');
  }

  async removeItem(userId, productId) {
    const cart = await Cart.findOne({ userId });
    if (!cart) return null;
    
    cart.items = cart.items.filter(item => item.productId.toString() !== productId);
    await cart.save();
    return cart.populate('items.productId');
  }

  async clear(userId) {
    return Cart.findOneAndUpdate({ userId }, { items: [] }, { new: true });
  }
}

module.exports = new CartRepository();
