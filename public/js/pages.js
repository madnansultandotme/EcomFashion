let categories = [];
let cartItems = [];
let currentCategory = null;
let currentProduct = null;

// Breadcrumb management for 5-depth navigation
const breadcrumbTrail = [];

function updateBreadcrumb(items) {
  const nav = document.getElementById('breadcrumbNav');
  nav.innerHTML = items.map((item, i) => `
    <span class="breadcrumb-item ${i === items.length - 1 ? 'text-indigo-600 font-medium' : 'hover:text-indigo-600 cursor-pointer'}"
      ${i < items.length - 1 ? `onclick="navigateTo('${item.page}'${item.param ? `, '${item.param}'` : ''})"` : ''}>
      ${item.label}
    </span>
  `).join('');
}

async function loadCategories() {
  try {
    const response = await api.getCategories();
    categories = response.data;
  } catch (error) {
    console.error('Failed to load categories');
  }
}

async function loadCart() {
  if (!currentUser) return;
  try {
    const response = await api.getCart();
    cartItems = response.data.items || [];
    updateCartCount(cartItems.reduce((sum, item) => sum + item.quantity, 0));
  } catch (error) {
    console.error('Failed to load cart');
  }
}

function updateCartCount(count) {
  const cartCount = document.getElementById('cartCount');
  if (count > 0) {
    cartCount.textContent = count;
    cartCount.classList.remove('hidden');
  } else {
    cartCount.classList.add('hidden');
  }
}

// ==================== DEPTH 1: HOME PAGE ====================
function renderHomePage() {
  updateBreadcrumb([{ label: '<i class="fas fa-home"></i> Home', page: 'home' }]);
  
  return `
    <!-- Hero Section -->
    <section class="relative rounded-3xl overflow-hidden mb-12">
      <div class="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 py-20 px-8 text-white">
        <div class="max-w-2xl">
          <span class="bg-white/20 px-4 py-1 rounded-full text-sm font-medium">New Collection 2026</span>
          <h1 class="text-5xl font-bold mt-4 mb-4">Discover Your Style</h1>
          <p class="text-xl opacity-90 mb-8">Explore our curated collection of premium clothing and accessories for every occasion.</p>
          <button onclick="navigateTo('categories')" class="bg-white text-indigo-600 px-8 py-4 rounded-full font-semibold hover:bg-gray-100 transition shadow-lg">
            Browse Categories <i class="fas fa-arrow-right ml-2"></i>
          </button>
        </div>
      </div>
    </section>
    
    <!-- Categories Preview -->
    <section class="mb-12">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Shop by Category</h2>
        <a href="#" onclick="navigateTo('categories')" class="text-indigo-600 hover:underline font-medium">View All <i class="fas fa-arrow-right ml-1"></i></a>
      </div>
      <div id="homeCategoryGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div class="text-center py-8 col-span-6"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>
      </div>
    </section>
    
    <!-- Featured Products -->
    <section>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Trending Now</h2>
      </div>
      <div id="featuredProducts" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="text-center py-8 col-span-4"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>
      </div>
    </section>
  `;
}

async function loadHomePage() {
  document.getElementById('mainContent').innerHTML = renderHomePage();
  
  try {
    await loadCategories();
    
    // Render category cards
    const categoryIcons = {
      'mens-clothing': 'fa-male',
      'womens-clothing': 'fa-female',
      'kids-clothing': 'fa-child',
      'accessories': 'fa-gem',
      'footwear': 'fa-shoe-prints',
      'sportswear': 'fa-running'
    };
    
    document.getElementById('homeCategoryGrid').innerHTML = categories.map(cat => `
      <button onclick="navigateTo('category', '${cat._id}')" 
        class="bg-white p-6 rounded-2xl shadow-sm hover:shadow-lg transition group text-center border border-gray-100">
        <div class="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-indigo-100 transition">
          <i class="fas ${categoryIcons[cat.slug] || 'fa-tag'} text-2xl text-indigo-600"></i>
        </div>
        <p class="font-semibold text-gray-800">${cat.name}</p>
      </button>
    `).join('');
    
    // Load featured products
    const productsRes = await api.getProducts({ limit: 8 });
    document.getElementById('featuredProducts').innerHTML = productsRes.data.products.length 
      ? productsRes.data.products.map(renderProductCard).join('')
      : '<p class="text-gray-500 col-span-4 text-center">No products available</p>';
  } catch (error) {
    showToast('Failed to load content', 'error');
  }
}

// ==================== DEPTH 2: CATEGORIES LIST ====================
async function loadCategoriesPage() {
  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: 'Categories', page: 'categories' }
  ]);
  
  await loadCategories();
  
  const categoryImages = {
    'mens-clothing': 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400',
    'womens-clothing': 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400',
    'kids-clothing': 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=400',
    'accessories': 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400',
    'footwear': 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400',
    'sportswear': 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400'
  };
  
  document.getElementById('mainContent').innerHTML = `
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">Shop by Category</h1>
      <p class="text-gray-600">Browse our collection organized by category. Click on any category to explore products.</p>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${categories.map(cat => `
        <button onclick="navigateTo('category', '${cat._id}')" 
          class="relative h-64 rounded-2xl overflow-hidden group shadow-lg">
          <img src="${categoryImages[cat.slug] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'}" 
            alt="${cat.name}" class="w-full h-full object-cover group-hover:scale-110 transition duration-500">
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h3 class="text-2xl font-bold mb-1">${cat.name}</h3>
            <p class="text-sm opacity-80">Explore Collection <i class="fas fa-arrow-right ml-1"></i></p>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}

// ==================== DEPTH 3: CATEGORY PRODUCTS ====================
async function loadCategoryPage(categoryId) {
  document.getElementById('mainContent').innerHTML = '<div class="text-center py-16"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>';
  
  await loadCategories();
  currentCategory = categories.find(c => c._id === categoryId);
  
  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: 'Categories', page: 'categories' },
    { label: currentCategory?.name || 'Category', page: 'category', param: categoryId }
  ]);
  
  document.getElementById('mainContent').innerHTML = `
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">${currentCategory?.name || 'Category'}</h1>
      <p class="text-gray-600">Browse all products in this category. Click on any product to view details.</p>
    </div>
    
    <div class="flex gap-8">
      <!-- Filters Sidebar -->
      <aside class="w-64 hidden lg:block">
        <div class="bg-white rounded-2xl shadow-sm p-6 sticky top-24 border border-gray-100">
          <h3 class="font-bold mb-4">Categories</h3>
          <ul class="space-y-2">
            ${categories.map(cat => `
              <li>
                <a href="#" onclick="navigateTo('category', '${cat._id}')" 
                  class="flex items-center justify-between py-2 px-3 rounded-lg ${cat._id === categoryId ? 'bg-indigo-50 text-indigo-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}">
                  ${cat.name}
                  <i class="fas fa-chevron-right text-xs"></i>
                </a>
              </li>
            `).join('')}
          </ul>
        </div>
      </aside>
      
      <!-- Products Grid -->
      <div class="flex-1">
        <div class="flex justify-between items-center mb-6">
          <p id="productCount" class="text-gray-600"></p>
          <select id="sortSelect" onchange="loadCategoryProducts('${categoryId}')" class="px-4 py-2 border rounded-lg bg-white">
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="name">Name: A-Z</option>
          </select>
        </div>
        <div id="productGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="text-center py-8 col-span-3"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>
        </div>
        <div id="pagination" class="mt-8 flex justify-center"></div>
      </div>
    </div>
  `;
  
  loadCategoryProducts(categoryId);
}

async function loadCategoryProducts(categoryId, page = 1) {
  try {
    const sort = document.getElementById('sortSelect')?.value || '-createdAt';
    const response = await api.getProducts({ category: categoryId, page, limit: 9, sort });
    const { products, total, limit } = response.data;
    
    document.getElementById('productCount').textContent = `${total} products found`;
    document.getElementById('productGrid').innerHTML = products.length
      ? products.map(renderProductCard).join('')
      : '<p class="text-gray-500 col-span-3 text-center py-8">No products in this category</p>';
    
    const totalPages = Math.ceil(total / limit);
    document.getElementById('pagination').innerHTML = totalPages > 1 ? `
      <div class="flex space-x-2">
        ${Array.from({ length: totalPages }, (_, i) => `
          <button onclick="loadCategoryProducts('${categoryId}', ${i + 1})" 
            class="px-4 py-2 rounded-lg ${page === i + 1 ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-gray-100 border'}">${i + 1}</button>
        `).join('')}
      </div>
    ` : '';
  } catch (error) {
    showToast('Failed to load products', 'error');
  }
}

function renderProductCard(product) {
  return `
    <div class="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition group border border-gray-100">
      <div class="relative h-56 bg-gray-100 overflow-hidden">
        ${product.images?.length 
          ? `<img src="${product.images[0]}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">` 
          : '<div class="w-full h-full flex items-center justify-center"><i class="fas fa-image text-4xl text-gray-300"></i></div>'}
        ${product.stock < 5 && product.stock > 0 ? '<span class="absolute top-3 left-3 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">Low Stock</span>' : ''}
        ${product.stock === 0 ? '<span class="absolute top-3 left-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full">Sold Out</span>' : ''}
      </div>
      <div class="p-5">
        <p class="text-xs text-indigo-600 font-medium mb-1">${product.categoryId?.name || 'Uncategorized'}</p>
        <h3 class="font-semibold text-lg mb-2 text-gray-800 line-clamp-1">${product.name}</h3>
        <p class="text-gray-500 text-sm mb-3 line-clamp-2">${product.description}</p>
        <div class="flex justify-between items-center">
          <span class="text-xl font-bold text-gray-900">Rs. ${product.price.toFixed(0)}</span>
        </div>
        <div class="mt-4 flex gap-2">
          <button onclick="navigateTo('product', '${product._id}')" 
            class="flex-1 px-4 py-2.5 border-2 border-indigo-600 text-indigo-600 rounded-xl hover:bg-indigo-50 font-medium transition">
            View Details
          </button>
          <button onclick="quickAddToCart('${product._id}')" ${product.stock === 0 ? 'disabled' : ''} 
            class="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// ==================== DEPTH 4: PRODUCT DETAIL ====================
async function loadProductPage(productId) {
  document.getElementById('mainContent').innerHTML = '<div class="text-center py-16"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>';
  
  try {
    const response = await api.getProduct(productId);
    currentProduct = response.data;
    
    updateBreadcrumb([
      { label: '<i class="fas fa-home"></i> Home', page: 'home' },
      { label: 'Categories', page: 'categories' },
      { label: currentProduct.categoryId?.name || 'Category', page: 'category', param: currentProduct.categoryId?._id },
      { label: currentProduct.name, page: 'product', param: productId }
    ]);
    
    document.getElementById('mainContent').innerHTML = `
      <div class="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
        <div class="lg:flex">
          <!-- Product Image -->
          <div class="lg:w-1/2 h-96 lg:h-auto bg-gray-100 flex items-center justify-center p-8">
            ${currentProduct.images?.length 
              ? `<img src="${currentProduct.images[0]}" alt="${currentProduct.name}" class="max-h-full max-w-full object-contain rounded-2xl">` 
              : '<i class="fas fa-image text-8xl text-gray-300"></i>'}
          </div>
          
          <!-- Product Info -->
          <div class="lg:w-1/2 p-8 lg:p-12">
            <span class="inline-block bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full text-sm font-medium mb-4">
              ${currentProduct.categoryId?.name || 'Uncategorized'}
            </span>
            
            <h1 class="text-3xl font-bold text-gray-900 mb-4">${currentProduct.name}</h1>
            
            <div class="flex items-center gap-4 mb-6">
              <span class="text-4xl font-bold text-indigo-600">Rs. ${currentProduct.price.toFixed(0)}</span>
              <span class="px-3 py-1 rounded-full text-sm font-medium ${currentProduct.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                ${currentProduct.stock > 0 ? `${currentProduct.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            
            <p class="text-gray-600 mb-8 leading-relaxed">${currentProduct.description}</p>
            
            <!-- Quantity Selector -->
            <div class="mb-8">
              <label class="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
              <div class="flex items-center gap-4">
                <div class="flex items-center border-2 rounded-xl overflow-hidden">
                  <button onclick="updateQty(-1)" class="px-4 py-3 hover:bg-gray-100 transition">
                    <i class="fas fa-minus"></i>
                  </button>
                  <input type="number" id="productQty" value="1" min="1" max="${currentProduct.stock}" 
                    class="w-16 text-center py-3 border-x-2 font-medium">
                  <button onclick="updateQty(1)" class="px-4 py-3 hover:bg-gray-100 transition">
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- Action Buttons - DEPTH 5 ACTIONS -->
            <div class="space-y-4">
              <button onclick="addToCartFromDetail()" ${currentProduct.stock === 0 ? 'disabled' : ''} 
                class="w-full py-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold text-lg transition flex items-center justify-center gap-2">
                <i class="fas fa-shopping-bag"></i> Add to Cart
              </button>
              <button onclick="buyNow()" ${currentProduct.stock === 0 ? 'disabled' : ''} 
                class="w-full py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold text-lg transition flex items-center justify-center gap-2">
                <i class="fas fa-bolt"></i> Buy Now
              </button>
            </div>
            
            <!-- Product Features -->
            <div class="mt-8 pt-8 border-t">
              <div class="grid grid-cols-2 gap-4">
                <div class="flex items-center gap-3 text-gray-600">
                  <i class="fas fa-truck text-indigo-600"></i>
                  <span class="text-sm">Free Shipping</span>
                </div>
                <div class="flex items-center gap-3 text-gray-600">
                  <i class="fas fa-undo text-indigo-600"></i>
                  <span class="text-sm">30-Day Returns</span>
                </div>
                <div class="flex items-center gap-3 text-gray-600">
                  <i class="fas fa-shield-alt text-indigo-600"></i>
                  <span class="text-sm">Secure Payment</span>
                </div>
                <div class="flex items-center gap-3 text-gray-600">
                  <i class="fas fa-headset text-indigo-600"></i>
                  <span class="text-sm">24/7 Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Related Products -->
      <section class="mt-12">
        <h2 class="text-2xl font-bold mb-6">You May Also Like</h2>
        <div id="relatedProducts" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="text-center py-8 col-span-4"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>
        </div>
      </section>
    `;
    
    // Load related products
    if (currentProduct.categoryId?._id) {
      const related = await api.getProducts({ category: currentProduct.categoryId._id, limit: 4 });
      const filtered = related.data.products.filter(p => p._id !== productId);
      document.getElementById('relatedProducts').innerHTML = filtered.length
        ? filtered.slice(0, 4).map(renderProductCard).join('')
        : '<p class="text-gray-500 col-span-4 text-center">No related products</p>';
    }
  } catch (error) {
    showToast('Failed to load product', 'error');
    navigateTo('categories');
  }
}

function updateQty(delta) {
  const input = document.getElementById('productQty');
  const newVal = parseInt(input.value) + delta;
  if (newVal >= 1 && newVal <= parseInt(input.max)) input.value = newVal;
}

// ==================== DEPTH 5: CART ACTIONS ====================
async function quickAddToCart(productId) {
  if (!currentUser) {
    showModal('loginModal');
    return;
  }
  
  try {
    await api.addToCart(productId, 1);
    await loadCart();
    showToast('Added to cart!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function addToCartFromDetail() {
  if (!currentUser) {
    showModal('loginModal');
    return;
  }
  
  const quantity = parseInt(document.getElementById('productQty').value);
  try {
    await api.addToCart(currentProduct._id, quantity);
    await loadCart();
    showToast(`Added ${quantity} item(s) to cart!`, 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function buyNow() {
  if (!currentUser) {
    showModal('loginModal');
    return;
  }
  
  const quantity = parseInt(document.getElementById('productQty').value);
  try {
    await api.addToCart(currentProduct._id, quantity);
    await loadCart();
    navigateTo('cart');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function searchProducts() {
  const search = document.getElementById('searchInput').value.trim();
  if (!search) return;
  
  updateBreadcrumb([
    { label: '<i class="fas fa-home"></i> Home', page: 'home' },
    { label: `Search: "${search}"`, page: 'search' }
  ]);
  
  document.getElementById('mainContent').innerHTML = `
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">Search Results</h1>
      <p class="text-gray-600">Showing results for "${search}"</p>
    </div>
    <div id="searchResults" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="text-center py-8 col-span-4"><i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i></div>
    </div>
  `;
  
  try {
    const response = await api.getProducts({ search });
    document.getElementById('searchResults').innerHTML = response.data.products.length
      ? response.data.products.map(renderProductCard).join('')
      : '<p class="text-gray-500 col-span-4 text-center py-8">No products found matching your search</p>';
  } catch (error) {
    showToast('Search failed', 'error');
  }
}
