const Product = require('../../domain/models/Product');

class ProductRepository {
  async create(productData) {
    const product = new Product(productData);
    return product.save();
  }

  async findAll(filters = {}, options = {}) {
    const query = { status: 'active', ...filters };
    const { page = 1, limit = 12, sort = '-createdAt' } = options;
    
    return Product.find(query)
      .populate('categoryId', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async count(filters = {}) {
    return Product.countDocuments({ status: 'active', ...filters });
  }

  async findById(id) {
    return Product.findById(id).populate('categoryId', 'name slug');
  }

  async update(id, productData) {
    return Product.findByIdAndUpdate(id, productData, { new: true });
  }

  async delete(id) {
    return Product.findByIdAndUpdate(id, { status: 'inactive' }, { new: true });
  }

  async search(searchTerm) {
    return Product.find({ $text: { $search: searchTerm }, status: 'active' })
      .populate('categoryId', 'name slug');
  }
}

module.exports = new ProductRepository();
