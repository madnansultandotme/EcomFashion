const jwt = require('jsonwebtoken');
const userRepository = require('../../infrastructure/repositories/UserRepository');

class AuthUseCases {
  async register(userData) {
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw { status: 400, message: 'Email already registered' };
    }
    
    const user = await userRepository.create({
      name: userData.name,
      email: userData.email,
      passwordHash: userData.password,
      role: userData.role || 'user'
    });
    
    const token = this.generateToken(user);
    return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
  }

  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await user.comparePassword(password))) {
      throw { status: 401, message: 'Invalid credentials' };
    }
    
    const token = this.generateToken(user);
    return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
  }

  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
  }

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw { status: 404, message: 'User not found' };
    return user;
  }

  async updateProfile(userId, userData) {
    return userRepository.update(userId, userData);
  }

  async deleteAccount(userId) {
    return userRepository.softDelete(userId);
  }
}

module.exports = new AuthUseCases();
