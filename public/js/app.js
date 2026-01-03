// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadCart();
  navigateTo('home');
});

// Main navigation function
function navigateTo(page, param = null) {
  // Close any open dropdowns
  document.getElementById('userDropdown')?.classList.add('hidden');
  
  switch (page) {
    case 'home': loadHomePage(); break;
    case 'categories': loadCategoriesPage(); break;
    case 'category': loadCategoryPage(param); break;
    case 'product': loadProductPage(param); break;
    case 'cart': loadCartPage(); break;
    case 'checkout': loadCheckoutPage(); break;
    case 'orders': loadOrdersPage(); break;
    case 'admin': loadAdminPage(); break;
  }
}

// ==================== DEPTH 5: CART PAGE ====================
async function loadCartPage() {
  if (!currentUser) {
    showModal('loginModal');
    return navigateTo('home');
  }

  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: 'Shopping Cart', page: 'cart' }
  ]);

  document.getElementById('mainContent').innerHTML = '<div class="text-center py-16"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>';
  
  try {
    const response = await api.getCart();
    const cart = response.data;
    cartItems = cart.items || [];
    
    if (!cartItems.length) {
      document.getElementById('mainContent').innerHTML = `
        <div class="text-center py-20">
          <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i class="fas fa-shopping-bag text-4xl text-gray-400"></i>
          </div>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p class="text-gray-500 mb-8">Looks like you haven't added anything yet</p>
          <button onclick="navigateTo('categories')" class="px-8 py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 font-medium">
            Start Shopping
          </button>
        </div>
      `;
      return;
    }

    const total = cartItems.reduce((sum, item) => sum + (item.productId?.price || 0) * item.quantity, 0);
    
    document.getElementById('mainContent').innerHTML = `
      <h1 class="text-3xl font-bold mb-8">Shopping Cart</h1>
      <div class="lg:flex gap-8">
        <div class="lg:w-2/3">
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
            ${cartItems.map(item => renderCartItem(item)).join('')}
          </div>
        </div>
        <div class="lg:w-1/3 mt-6 lg:mt-0">
          <div class="bg-white rounded-2xl shadow-sm p-6 sticky top-24 border border-gray-100">
            <h3 class="font-bold text-lg mb-6">Order Summary</h3>
            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-gray-600">
                <span>Subtotal (${cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>Rs. ${total.toFixed(0)}</span>
              </div>
              <div class="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span class="text-green-600 font-medium">Free</span>
              </div>
            </div>
            <hr class="mb-6">
            <div class="flex justify-between text-xl font-bold mb-6">
              <span>Total</span>
              <span class="text-indigo-600">Rs. ${total.toFixed(0)}</span>
            </div>
            <button onclick="checkout()" class="w-full py-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold text-lg transition">
              Proceed to Checkout
            </button>
            <button onclick="navigateTo('categories')" class="w-full py-3 mt-3 text-indigo-600 hover:bg-indigo-50 rounded-xl font-medium transition">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    showToast('Failed to load cart', 'error');
  }
}


function renderCartItem(item) {
  return `
    <div class="flex items-center p-6 border-b last:border-b-0">
      <div class="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden mr-6 flex-shrink-0">
        ${item.productId?.images?.length 
          ? `<img src="${item.productId.images[0]}" class="w-full h-full object-cover">` 
          : '<div class="w-full h-full flex items-center justify-center"><i class="fas fa-image text-gray-300"></i></div>'}
      </div>
      <div class="flex-1">
        <h3 class="font-semibold text-lg">${item.productId?.name || 'Product'}</h3>
        <p class="text-indigo-600 font-bold text-lg">Rs. ${(item.productId?.price || 0).toFixed(0)}</p>
      </div>
      <div class="flex items-center gap-6">
        <div class="flex items-center border rounded-lg">
          <button onclick="updateCartQty('${item.productId?._id}', ${item.quantity - 1})" class="px-3 py-2 hover:bg-gray-100 transition">
            <i class="fas fa-minus text-sm"></i>
          </button>
          <span class="px-4 font-medium">${item.quantity}</span>
          <button onclick="updateCartQty('${item.productId?._id}', ${item.quantity + 1})" class="px-3 py-2 hover:bg-gray-100 transition">
            <i class="fas fa-plus text-sm"></i>
          </button>
        </div>
        <span class="font-bold text-lg w-28 text-right">Rs. ${((item.productId?.price || 0) * item.quantity).toFixed(0)}</span>
        <button onclick="removeFromCart('${item.productId?._id}')" class="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `;
}

async function updateCartQty(productId, quantity) {
  if (quantity < 1) return removeFromCart(productId);
  try {
    await api.updateCartItem(productId, quantity);
    loadCartPage();
    loadCart();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function removeFromCart(productId) {
  try {
    await api.removeFromCart(productId);
    loadCartPage();
    loadCart();
    showToast('Item removed from cart', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function checkout() {
  try {
    const response = await api.createOrder();
    showToast('Order placed successfully!', 'success');
    loadCart();
    navigateTo('orders');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ==================== ORDERS PAGE ====================
async function loadOrdersPage() {
  if (!currentUser) {
    showModal('loginModal');
    return navigateTo('home');
  }

  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: 'My Orders', page: 'orders' }
  ]);

  document.getElementById('mainContent').innerHTML = '<div class="text-center py-16"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>';
  
  try {
    const response = await api.getOrders();
    const orders = response.data;
    
    document.getElementById('mainContent').innerHTML = `
      <h1 class="text-3xl font-bold mb-8">My Orders</h1>
      ${orders.length ? orders.map(order => `
        <div class="bg-white rounded-2xl shadow-sm mb-6 overflow-hidden border border-gray-100">
          <div class="p-6 bg-gray-50 border-b flex justify-between items-center">
            <div>
              <p class="font-bold text-lg">Order #${order._id.slice(-8).toUpperCase()}</p>
              <p class="text-sm text-gray-500">${new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <span class="px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}">${order.status.toUpperCase()}</span>
          </div>
          <div class="p-6">
            ${order.items.map(item => `
              <div class="flex justify-between py-3 border-b last:border-b-0">
                <div class="flex items-center gap-3">
                  <span class="text-gray-600">${item.name}</span>
                  <span class="text-gray-400">×${item.quantity}</span>
                </div>
                <span class="font-medium">Rs. ${(item.price * item.quantity).toFixed(0)}</span>
              </div>
            `).join('')}
          </div>
          <div class="p-6 bg-gray-50 border-t flex justify-between items-center">
            <span class="text-xl font-bold">Total: Rs. ${order.totalAmount.toFixed(0)}</span>
            ${order.status === 'pending' ? `
              <button onclick="payOrder('${order._id}')" class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
                <i class="fas fa-credit-card mr-2"></i>Pay Now
              </button>
            ` : ''}
          </div>
        </div>
      `).join('') : `
        <div class="text-center py-20">
          <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i class="fas fa-box text-4xl text-gray-400"></i>
          </div>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
          <p class="text-gray-500 mb-8">Start shopping to see your orders here</p>
          <button onclick="navigateTo('categories')" class="px-8 py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 font-medium">
            Start Shopping
          </button>
        </div>
      `}
    `;
  } catch (error) {
    showToast('Failed to load orders', 'error');
  }
}

function getStatusColor(status) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-blue-100 text-blue-800',
    shipping: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

async function payOrder(orderId) {
  try {
    await api.payOrder(orderId);
    showToast('Payment successful!', 'success');
    loadOrdersPage();
  } catch (error) {
    showToast(error.message, 'error');
  }
}


// ==================== ADMIN PAGE ====================
async function loadAdminPage() {
  if (!currentUser || currentUser.role !== 'admin') {
    showToast('Access denied', 'error');
    return navigateTo('home');
  }

  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: 'Admin Panel', page: 'admin' }
  ]);

  document.getElementById('mainContent').innerHTML = `
    <h1 class="text-3xl font-bold mb-8">Admin Panel</h1>
    <div class="flex gap-4 mb-6 border-b pb-4">
      <button onclick="showAdminTab('products')" id="tabProducts" class="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium">Products</button>
      <button onclick="showAdminTab('categories')" id="tabCategories" class="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200">Categories</button>
      <button onclick="showAdminTab('orders')" id="tabOrders" class="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200">Orders</button>
    </div>
    <div id="adminContent"></div>
  `;
  
  showAdminTab('products');
}

async function showAdminTab(tab) {
  document.querySelectorAll('[id^="tab"]').forEach(btn => {
    btn.className = btn.id === `tab${tab.charAt(0).toUpperCase() + tab.slice(1)}` 
      ? 'px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium' 
      : 'px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200';
  });

  const content = document.getElementById('adminContent');
  
  if (tab === 'products') {
    content.innerHTML = `
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold">Manage Products</h2>
        <button onclick="showProductForm()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
          <i class="fas fa-plus mr-2"></i>Add Product
        </button>
      </div>
      <div id="adminProductList" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"></div>
    `;
    loadAdminProducts();
  } else if (tab === 'categories') {
    content.innerHTML = `
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold">Manage Categories</h2>
        <button onclick="showCategoryForm()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
          <i class="fas fa-plus mr-2"></i>Add Category
        </button>
      </div>
      <div id="adminCategoryList" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"></div>
    `;
    loadAdminCategories();
  } else if (tab === 'orders') {
    content.innerHTML = `
      <h2 class="text-xl font-bold mb-6">Manage Orders</h2>
      <div id="adminOrderList" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"></div>
    `;
    loadAdminOrders();
  }
}

async function loadAdminProducts() {
  try {
    const response = await api.getProducts({ limit: 100 });
    document.getElementById('adminProductList').innerHTML = `
      <table class="w-full">
        <thead class="bg-gray-50 text-left">
          <tr>
            <th class="p-4 font-semibold">Product</th>
            <th class="p-4 font-semibold">Category</th>
            <th class="p-4 font-semibold">Price</th>
            <th class="p-4 font-semibold">Stock</th>
            <th class="p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${response.data.products.map(p => `
            <tr class="border-t hover:bg-gray-50">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                    ${p.images?.length ? `<img src="${p.images[0]}" class="w-full h-full object-cover">` : ''}
                  </div>
                  <span class="font-medium">${p.name}</span>
                </div>
              </td>
              <td class="p-4 text-gray-600">${p.categoryId?.name || '-'}</td>
              <td class="p-4 font-medium">Rs. ${p.price.toFixed(0)}</td>
              <td class="p-4"><span class="px-2 py-1 rounded-full text-sm ${p.stock > 10 ? 'bg-green-100 text-green-700' : p.stock > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}">${p.stock}</span></td>
              <td class="p-4">
                <button onclick="showProductForm('${p._id}')" class="text-indigo-600 hover:underline mr-3">Edit</button>
                <button onclick="deleteProduct('${p._id}')" class="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    showToast('Failed to load products', 'error');
  }
}

async function loadAdminCategories() {
  try {
    await loadCategories();
    document.getElementById('adminCategoryList').innerHTML = `
      <table class="w-full">
        <thead class="bg-gray-50 text-left">
          <tr>
            <th class="p-4 font-semibold">Name</th>
            <th class="p-4 font-semibold">Slug</th>
            <th class="p-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${categories.map(c => `
            <tr class="border-t hover:bg-gray-50">
              <td class="p-4 font-medium">${c.name}</td>
              <td class="p-4 text-gray-600">${c.slug}</td>
              <td class="p-4">
                <button onclick="showCategoryForm('${c._id}')" class="text-indigo-600 hover:underline mr-3">Edit</button>
                <button onclick="deleteCategory('${c._id}')" class="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    showToast('Failed to load categories', 'error');
  }
}

async function loadAdminOrders() {
  try {
    const response = await api.getAllOrders();
    document.getElementById('adminOrderList').innerHTML = `
      <table class="w-full">
        <thead class="bg-gray-50 text-left">
          <tr>
            <th class="p-4 font-semibold">Order ID</th>
            <th class="p-4 font-semibold">Customer</th>
            <th class="p-4 font-semibold">Total</th>
            <th class="p-4 font-semibold">Status</th>
            <th class="p-4 font-semibold">Update Status</th>
          </tr>
        </thead>
        <tbody>
          ${response.data.map(o => `
            <tr class="border-t hover:bg-gray-50">
              <td class="p-4 font-medium">#${o._id.slice(-8).toUpperCase()}</td>
              <td class="p-4">${o.userId?.name || 'N/A'}</td>
              <td class="p-4 font-medium">Rs. ${o.totalAmount.toFixed(0)}</td>
              <td class="p-4"><span class="px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(o.status)}">${o.status}</span></td>
              <td class="p-4">
                <select onchange="updateOrderStatus('${o._id}', this.value)" class="border rounded-lg px-3 py-2 bg-white">
                  ${['pending', 'paid', 'shipping', 'delivered', 'cancelled'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                </select>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    showToast('Failed to load orders', 'error');
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await api.updateOrderStatus(orderId, status);
    showToast('Order status updated', 'success');
  } catch (error) {
    showToast(error.message, 'error');
    loadAdminOrders();
  }
}


// ==================== PRODUCT CRUD MODAL ====================
function showProductForm(productId = null) {
  const modal = document.createElement('div');
  modal.id = 'productModal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <h2 class="text-2xl font-bold mb-6">${productId ? 'Edit' : 'Add'} Product</h2>
      <form onsubmit="saveProduct(event, '${productId || ''}')">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Product Name</label>
            <input type="text" id="prodName" required class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="e.g., Classic Cotton Shirt">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Description</label>
            <textarea id="prodDesc" required rows="3" class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="Product description..."></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-2">Price ($)</label>
              <input type="number" id="prodPrice" step="0.01" min="0" required class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="49.99">
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">Stock</label>
              <input type="number" id="prodStock" min="0" required class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="50">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Category</label>
            <select id="prodCategory" class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500">
              <option value="">Select Category</option>
              ${categories.map(c => `<option value="${c._id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Image URL</label>
            <input type="text" id="prodImage" class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="https://...">
          </div>
        </div>
        <div class="flex gap-4 mt-8">
          <button type="submit" class="flex-1 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Save Product</button>
          <button type="button" onclick="document.getElementById('productModal').remove()" class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Cancel</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  if (productId) {
    api.getProduct(productId).then(res => {
      const p = res.data;
      document.getElementById('prodName').value = p.name;
      document.getElementById('prodDesc').value = p.description;
      document.getElementById('prodPrice').value = p.price;
      document.getElementById('prodStock').value = p.stock;
      document.getElementById('prodCategory').value = p.categoryId?._id || '';
      document.getElementById('prodImage').value = p.images?.[0] || '';
    });
  }
}

async function saveProduct(event, productId) {
  event.preventDefault();
  const data = {
    name: document.getElementById('prodName').value,
    description: document.getElementById('prodDesc').value,
    price: parseFloat(document.getElementById('prodPrice').value),
    stock: parseInt(document.getElementById('prodStock').value),
    categoryId: document.getElementById('prodCategory').value || undefined,
    images: document.getElementById('prodImage').value ? [document.getElementById('prodImage').value] : []
  };
  
  try {
    if (productId) await api.updateProduct(productId, data);
    else await api.createProduct(data);
    document.getElementById('productModal').remove();
    showToast(`Product ${productId ? 'updated' : 'created'} successfully!`, 'success');
    loadAdminProducts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteProduct(productId) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  try {
    await api.deleteProduct(productId);
    showToast('Product deleted successfully', 'success');
    loadAdminProducts();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ==================== CATEGORY CRUD MODAL ====================
function showCategoryForm(categoryId = null) {
  const modal = document.createElement('div');
  modal.id = 'categoryModal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl p-8 w-full max-w-md">
      <h2 class="text-2xl font-bold mb-6">${categoryId ? 'Edit' : 'Add'} Category</h2>
      <form onsubmit="saveCategory(event, '${categoryId || ''}')">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Category Name</label>
            <input type="text" id="catName" required class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="e.g., Men's Clothing">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Slug</label>
            <input type="text" id="catSlug" required class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="e.g., mens-clothing">
          </div>
        </div>
        <div class="flex gap-4 mt-8">
          <button type="submit" class="flex-1 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Save Category</button>
          <button type="button" onclick="document.getElementById('categoryModal').remove()" class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Cancel</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  if (categoryId) {
    const cat = categories.find(c => c._id === categoryId);
    if (cat) {
      document.getElementById('catName').value = cat.name;
      document.getElementById('catSlug').value = cat.slug;
    }
  }
}

async function saveCategory(event, categoryId) {
  event.preventDefault();
  const data = {
    name: document.getElementById('catName').value,
    slug: document.getElementById('catSlug').value
  };
  
  try {
    if (categoryId) await api.updateCategory(categoryId, data);
    else await api.createCategory(data);
    document.getElementById('categoryModal').remove();
    showToast(`Category ${categoryId ? 'updated' : 'created'} successfully!`, 'success');
    await loadCategories();
    loadAdminCategories();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteCategory(categoryId) {
  if (!confirm('Are you sure you want to delete this category?')) return;
  try {
    await api.deleteCategory(categoryId);
    showToast('Category deleted successfully', 'success');
    await loadCategories();
    loadAdminCategories();
  } catch (error) {
    showToast(error.message, 'error');
  }
}
