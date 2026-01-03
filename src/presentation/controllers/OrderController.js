const orderUseCases = require('../../application/useCases/OrderUseCases');

class OrderController {
  async create(req, res, next) {
    try {
      const order = await orderUseCases.createOrder(req.user.id);
      res.status(201).json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async getUserOrders(req, res, next) {
    try {
      const orders = await orderUseCases.getUserOrders(req.user.id);
      res.json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  }

  async getAllOrders(req, res, next) {
    try {
      const orders = await orderUseCases.getAllOrders();
      res.json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const isAdmin = req.user.role === 'admin';
      const order = await orderUseCases.getOrderById(req.params.id, req.user.id, isAdmin);
      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const order = await orderUseCases.updateOrderStatus(req.params.id, req.body.status);
      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async mockPayment(req, res, next) {
    try {
      const order = await orderUseCases.mockPayment(req.params.id, req.user.id);
      res.json({ success: true, data: order, message: 'Payment successful' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
