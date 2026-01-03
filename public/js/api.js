const API_URL = '/api';

const api = {
  getToken() {
    return localStorage.getItem('token');
  },

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();
    
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
  },

  // Auth
  register: (data) => api.request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => api.request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => api.request('/auth/profile'),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.request(`/products${query ? '?' + query : ''}`);
  },
  getProduct: (id) => api.request(`/products/${id}`),
  createProduct: (data) => api.request('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => api.request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => api.request(`/products/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => api.request('/categories'),
  createCategory: (data) => api.request('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => api.request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => api.request(`/categories/${id}`, { method: 'DELETE' }),

  // Cart
  getCart: () => api.request('/cart'),
  addToCart: (productId, quantity = 1) => api.request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateCartItem: (productId, quantity) => api.request('/cart/item', { method: 'PUT', body: JSON.stringify({ productId, quantity }) }),
  removeFromCart: (productId) => api.request(`/cart/item/${productId}`, { method: 'DELETE' }),

  // Orders
  getOrders: () => api.request('/orders'),
  getAllOrders: () => api.request('/orders/all'),
  getOrder: (id) => api.request(`/orders/${id}`),
  createOrder: () => api.request('/orders', { method: 'POST' }),
  updateOrderStatus: (id, status) => api.request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  payOrder: (id) => api.request(`/orders/${id}/pay`, { method: 'POST' })
};
