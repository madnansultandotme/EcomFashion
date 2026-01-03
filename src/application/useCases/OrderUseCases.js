const orderRepository = require('../../infrastructure/repositories/OrderRepository');
const cartRepository = require('../../infrastructure/repositories/CartRepository');
const productRepository = require('../../infrastructure/repositories/ProductRepository');

class OrderUseCases {
  async createOrder(userId) {
    const cart = await cartRepository.findByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw { status: 400, message: 'Cart is empty' };
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.productId;
      if (!product || product.stock < item.quantity) {
        throw { status: 400, message: `Insufficient stock for ${product?.name || 'product'}` };
      }
      
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity
      });
      totalAmount += product.price * item.quantity;

      // Update stock
      await productRepository.update(product._id, { stock: product.stock - item.quantity });
    }

    const order = await orderRepository.create({
      userId,
      items: orderItems,
      totalAmount,
      status: 'pending'
    });

    // Clear cart after order
    await cartRepository.clear(userId);

    return order;
  }

  async getUserOrders(userId) {
    return orderRepository.findByUserId(userId);
  }

  async getOrderById(id, userId, isAdmin) {
    const order = await orderRepository.findById(id);
    if (!order) throw { status: 404, message: 'Order not found' };
    if (!isAdmin && order.userId.toString() !== userId) {
      throw { status: 403, message: 'Access denied' };
    }
    return order;
  }

  async getAllOrders() {
    return orderRepository.findAll();
  }

  async updateOrderStatus(id, status) {
    const order = await orderRepository.updateStatus(id, status);
    if (!order) throw { status: 404, message: 'Order not found' };
    return order;
  }

  async mockPayment(orderId, userId) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw { status: 404, message: 'Order not found' };
    if (order.userId.toString() !== userId) throw { status: 403, message: 'Access denied' };
    if (order.status !== 'pending') throw { status: 400, message: 'Order cannot be paid' };
    
    return orderRepository.updateStatus(orderId, 'paid');
  }
}

module.exports = new OrderUseCases();
