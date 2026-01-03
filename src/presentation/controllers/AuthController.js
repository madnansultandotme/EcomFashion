const authUseCases = require('../../application/useCases/AuthUseCases');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authUseCases.register(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authUseCases.login(email, password);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const user = await authUseCases.getProfile(req.user.id);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await authUseCases.updateProfile(req.user.id, req.body);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async deleteAccount(req, res, next) {
    try {
      await authUseCases.deleteAccount(req.user.id);
      res.json({ success: true, message: 'Account deleted' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
