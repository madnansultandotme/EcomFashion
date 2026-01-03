const productUseCases = require('../../application/useCases/ProductUseCases');

class ProductController {
  async create(req, res, next) {
    try {
      const product = await productUseCases.createProduct(req.body);
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const { page, limit, category, search } = req.query;
      const filters = {};
      if (category) filters.categoryId = category;
      
      let result;
      if (search) {
        const products = await productUseCases.searchProducts(search);
        result = { products, total: products.length };
      } else {
        result = await productUseCases.getProducts(filters, { page: parseInt(page), limit: parseInt(limit) });
      }
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const product = await productUseCases.getProductById(req.params.id);
      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const product = await productUseCases.updateProduct(req.params.id, req.body);
      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await productUseCases.deleteProduct(req.params.id);
      res.json({ success: true, message: 'Product deleted' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();
