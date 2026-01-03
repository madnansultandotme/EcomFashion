const User = require('../../domain/models/User');

class UserRepository {
  async create(userData) {
    const user = new User(userData);
    return user.save();
  }

  async findByEmail(email) {
    return User.findOne({ email, isActive: true });
  }

  async findById(id) {
    return User.findOne({ _id: id, isActive: true }).select('-passwordHash');
  }

  async update(id, userData) {
    return User.findByIdAndUpdate(id, userData, { new: true }).select('-passwordHash');
  }

  async softDelete(id) {
    return User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }
}

module.exports = new UserRepository();
