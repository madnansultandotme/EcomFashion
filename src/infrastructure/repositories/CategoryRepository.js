const Category = require('../../domain/models/Category');

class CategoryRepository {
  async create(categoryData) {
    const category = new Category(categoryData);
    return category.save();
  }

  async findAll() {
    return Category.find().populate('parentId', 'name slug');
  }

  async findById(id) {
    return Category.findById(id).populate('parentId', 'name slug');
  }

  async findBySlug(slug) {
    return Category.findOne({ slug });
  }

  async update(id, categoryData) {
    return Category.findByIdAndUpdate(id, categoryData, { new: true });
  }

  async delete(id) {
    return Category.findByIdAndDelete(id);
  }
}

module.exports = new CategoryRepository();
