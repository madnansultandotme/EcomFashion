const categoryRepository = require('../../infrastructure/repositories/CategoryRepository');

class CategoryUseCases {
  async createCategory(categoryData) {
    const existing = await categoryRepository.findBySlug(categoryData.slug);
    if (existing) throw { status: 400, message: 'Category slug already exists' };
    return categoryRepository.create(categoryData);
  }

  async getCategories() {
    return categoryRepository.findAll();
  }

  async getCategoryById(id) {
    const category = await categoryRepository.findById(id);
    if (!category) throw { status: 404, message: 'Category not found' };
    return category;
  }

  async updateCategory(id, categoryData) {
    const category = await categoryRepository.update(id, categoryData);
    if (!category) throw { status: 404, message: 'Category not found' };
    return category;
  }

  async deleteCategory(id) {
    const category = await categoryRepository.delete(id);
    if (!category) throw { status: 404, message: 'Category not found' };
    return category;
  }
}

module.exports = new CategoryUseCases();
