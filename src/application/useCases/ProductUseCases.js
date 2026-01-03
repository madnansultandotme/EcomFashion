const productRepository = require('../../infrastructure/repositories/ProductRepository');

class ProductUseCases {
  async createProduct(productData) {
    return productRepository.create(productData);
  }

  async getProducts(filters = {}, options = {}) {
    const products = await productRepository.findAll(filters, options);
    const total = await productRepository.count(filters);
    return { products, total, page: options.page || 1, limit: options.limit || 12 };
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) throw { status: 404, message: 'Product not found' };
    return product;
  }

  async updateProduct(id, productData) {
    const product = await productRepository.update(id, productData);
    if (!product) throw { status: 404, message: 'Product not found' };
    return product;
  }

  async deleteProduct(id) {
    const product = await productRepository.delete(id);
    if (!product) throw { status: 404, message: 'Product not found' };
    return product;
  }

  async searchProducts(searchTerm) {
    return productRepository.search(searchTerm);
  }
}

module.exports = new ProductUseCases();
