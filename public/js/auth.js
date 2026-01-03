let currentUser = null;

function checkAuth() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (token && user) {
    currentUser = JSON.parse(user);
    updateAuthUI(true);
  } else {
    updateAuthUI(false);
  }
}

function updateAuthUI(isLoggedIn) {
  const authButtons = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  const userName = document.getElementById('userName');
  const adminLink = document.getElementById('adminLink');

  if (isLoggedIn && currentUser) {
    authButtons.classList.add('hidden');
    userMenu.classList.remove('hidden');
    userName.textContent = currentUser.name;
    
    if (currentUser.role === 'admin') {
      adminLink.classList.remove('hidden');
      adminLink.classList.add('block');
    }
  } else {
    authButtons.classList.remove('hidden');
    userMenu.classList.add('hidden');
  }
}

async function login(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await api.login({ email, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    currentUser = response.data.user;
    
    hideModal('loginModal');
    updateAuthUI(true);
    showToast('Login successful!', 'success');
    loadCart();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function register(event) {
  event.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;

  try {
    const response = await api.register({ name, email, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    currentUser = response.data.user;
    
    hideModal('registerModal');
    updateAuthUI(true);
    showToast('Registration successful!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
  updateAuthUI(false);
  showPage('home');
  showToast('Logged out successfully', 'success');
  updateCartCount(0);
}

function toggleDropdown(id) {
  const dropdown = document.getElementById(id);
  dropdown.classList.toggle('hidden');
}

function showModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function hideModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${
    type === 'success' ? 'bg-green-500 text-white' :
    type === 'error' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
  }`;
  
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('#userMenu')) {
    document.getElementById('userDropdown').classList.add('hidden');
  }
});
