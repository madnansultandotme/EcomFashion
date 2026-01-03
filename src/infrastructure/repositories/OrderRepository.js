const Order = require('../../domain/models/Order');

class OrderRepository {
  async create(orderData) {
    const order = new Order(orderData);
    return order.save();
  }

  async findByUserId(userId) {
    return Order.find({ userId }).sort('-createdAt');
  }

  async findById(id) {
    return Order.findById(id).populate('userId', 'name email');
  }

  async findAll(filters = {}) {
    return Order.find(filters).populate('userId', 'name email').sort('-createdAt');
  }

  async updateStatus(id, status) {
    return Order.findByIdAndUpdate(id, { status }, { new: true });
  }
}

module.exports = new OrderRepository();
