// ─── STATE ──────────────────────────────
let currentRole = null;          // 'farmer' | 'consumer'
let authenticated = false;       // true after successful login/create
let isSignIn = true;
let consumerData = { name: 'Consumer', email: 'consumer@example.com', location: 'Cape Town' };
let farmerData = { name: 'Farmer', email: 'farmer@example.com', location: 'Mthatha' };
let products = [];
let orders = [];
let cart = [];
let supportPosts = [
    { author: 'Mthatha', content: 'Sustainable farming leads to long-term savings.', date: '26/10/2025 16:04' },
    { author: 'Pufsdam', content: 'Spinach prices are trending in East London Market.', date: '26/10/2025 16:04' },
    { author: 'Mthatha', content: 'Heavy rainfall expected in Mthatha next week.', date: '26/10/2025 16:04' },
];
let orderCounter = 1000;

// ─── NAV RENDERING ──────────────────────
function renderNav() {
    const nav = document.getElementById('navLinks');
    let html = '';
    if (authenticated && currentRole) {
        const roleLabel = currentRole === 'farmer' ? '👨‍🌾 Farmer' : '🛒 Consumer';
        html += `<span class="role-badge">${roleLabel}</span>`;
        if (currentRole === 'farmer') {
            html += `<a onclick="showScreen('screen-farmer')" class="active">Dashboard</a>`;
            html += `<a onclick="showScreen('screen-farmer-add')">Add Product</a>`;
            html += `<a onclick="showScreen('screen-farmer-orders')">Orders</a>`;
            html += `<a onclick="showScreen('screen-farmer-support')">Support</a>`;
            html += `<a onclick="showScreen('screen-farmer-profile')">Profile</a>`;
        } else {
            html += `<a onclick="showScreen('screen-consumer')" class="active">Dashboard</a>`;
            html += `<a onclick="showScreen('screen-consumer-cart')">Cart</a>`;
            html += `<a onclick="showScreen('screen-consumer-orders')">Orders</a>`;
            html += `<a onclick="showScreen('screen-consumer-profile')">Profile</a>`;
        }
        html += `<button class="btn-logout" onclick="goToRole()"><i class="fas fa-sign-out-alt"></i> Log Out</button>`;
    } else {
        html += `<a onclick="goToRole()" class="active">Home</a>`;
    }
    nav.innerHTML = html;
}

// ─── SCREEN NAVIGATION ──────────────────
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // update nav active states (only if authenticated)
    document.querySelectorAll('.top-nav .nav-links a').forEach(a => a.classList.remove('active'));
    const activeLink = document.querySelector(`.top-nav .nav-links a[onclick*="${id}"]`);
    if (activeLink) activeLink.classList.add('active');
    renderNav(); // refresh highlights
}

// ─── ROLE SELECTION ─────────────────────
function selectRole(role) {
    currentRole = role;
    document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('role-' + role).classList.add('selected');
    document.getElementById('roleContinueBtn').disabled = false;
}

function goToAuth() {
    if (!currentRole) return;
    document.getElementById('authRoleDisplay').textContent = currentRole === 'farmer' ? 'Farmer' : 'Consumer';
    document.getElementById('authTitle').textContent = isSignIn ? 'Sign In' : 'Create Account';
    document.getElementById('authSub').textContent = isSignIn ?
        'Welcome back — sign in to your ' + (currentRole === 'farmer' ? 'farmer' : 'consumer') + ' account' :
        'Join Harvest Hub as a ' + (currentRole === 'farmer' ? 'farmer' : 'consumer');
    document.getElementById('authActionBtn').innerHTML = isSignIn ?
        'Sign In <i class="fas fa-arrow-right"></i>' :
        'Create Account <i class="fas fa-arrow-right"></i>';
    document.getElementById('authToggleText').textContent = isSignIn ?
        "Don't have an account?" :
        'Already have an account?';
    document.getElementById('authToggleLink').textContent = isSignIn ? 'Create one' : 'Sign in';
    document.getElementById('createExtra').style.display = isSignIn ? 'none' : 'block';
    // clear fields
    document.getElementById('authEmail').value = '';
    document.getElementById('authPassword').value = '';
    document.getElementById('authName').value = '';
    document.getElementById('authLocation').value = '';
    document.getElementById('authConfirm').value = '';
    // Nav remains "Home" because authenticated is still false
    showScreen('screen-auth');
    renderNav();
}

function toggleAuthMode() {
    isSignIn = !isSignIn;
    goToAuth();
}
document.getElementById('authToggleLink').addEventListener('click', toggleAuthMode);

function goToRole() {
    // Logout: reset everything
    authenticated = false;
    currentRole = null;
    isSignIn = true;
    document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('roleContinueBtn').disabled = true;
    showScreen('screen-role');
    renderNav();
}

// ─── AUTH HANDLING ──────────────────────
function handleAuth() {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value.trim();
    if (!email || !password) { alert('Please fill in all fields.'); return; }
    if (!isSignIn) {
        const name = document.getElementById('authName').value.trim();
        const location = document.getElementById('authLocation').value.trim();
        const confirm = document.getElementById('authConfirm').value.trim();
        if (!name || !location || !confirm) { alert('Please fill in all fields.'); return; }
        if (password !== confirm) { alert('Passwords do not match.'); return; }
        if (currentRole === 'farmer') {
            farmerData.name = name; farmerData.email = email; farmerData.location = location || 'Mthatha';
        } else {
            consumerData.name = name; consumerData.email = email; consumerData.location = location || 'Cape Town';
        }
    }
    // Successful authentication
    authenticated = true;
    if (currentRole === 'farmer') {
        document.getElementById('farmerName').textContent = farmerData.name;
        document.getElementById('farmerProfileName').textContent = farmerData.name;
        document.getElementById('farmerProfileEmail').textContent = farmerData.email;
        document.getElementById('farmerProfileLocation').textContent = farmerData.location;
        document.getElementById('farmerEditName').value = farmerData.name;
        document.getElementById('farmerEditLocation').value = farmerData.location;
        renderFarmerProducts();
        showScreen('screen-farmer');
    } else {
        document.getElementById('consumerName').textContent = consumerData.name;
        document.getElementById('consumerProfileName').textContent = consumerData.name;
        document.getElementById('consumerProfileEmail').textContent = consumerData.email;
        document.getElementById('consumerProfileLocation').textContent = consumerData.location;
        document.getElementById('consumerEditName').value = consumerData.name;
        document.getElementById('consumerEditLocation').value = consumerData.location;
        renderConsumerMarketplace();
        showScreen('screen-consumer');
    }
    renderNav();
    updateCounts();
}

// ─── PROFILE UPDATES ────────────────────
function updateConsumerProfile() {
    const name = document.getElementById('consumerEditName').value.trim() || consumerData.name;
    const location = document.getElementById('consumerEditLocation').value.trim() || consumerData.location;
    const password = document.getElementById('consumerEditPassword').value.trim();
    consumerData.name = name; consumerData.location = location;
    document.getElementById('consumerName').textContent = name;
    document.getElementById('consumerProfileName').textContent = name;
    document.getElementById('consumerProfileLocation').textContent = location;
    if (password) alert('Password updated successfully.');
    alert('Profile updated!');
}

function updateFarmerProfile() {
    const name = document.getElementById('farmerEditName').value.trim() || farmerData.name;
    const location = document.getElementById('farmerEditLocation').value.trim() || farmerData.location;
    const password = document.getElementById('farmerEditPassword').value.trim();
    farmerData.name = name; farmerData.location = location;
    document.getElementById('farmerName').textContent = name;
    document.getElementById('farmerProfileName').textContent = name;
    document.getElementById('farmerProfileLocation').textContent = location;
    if (password) alert('Password updated successfully.');
    alert('Profile updated!');
}

// ─── PRODUCTS (Farmer) ──────────────────
function addProduct() {
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const pack = document.getElementById('productPack').value.trim();
    const location = document.getElementById('productLocation').value.trim() || farmerData.location;
    if (!name || isNaN(price) || price <= 0 || isNaN(stock) || stock < 0) {
        alert('Please fill in all fields correctly.');
        return;
    }
    products.push({ id: Date.now(), name, price, stock, pack: pack || 'unit', location, farmer: farmerData.name });
    document.getElementById('productName').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productStock').value = '';
    document.getElementById('productPack').value = '';
    alert('Product "' + name + '" listed successfully!');
    renderFarmerProducts();
    updateCounts();
    showScreen('screen-farmer');
}

function renderFarmerProducts() {
    const container = document.getElementById('farmerProductList');
    if (!container) return;
    if (products.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-box-open"></i><p>No products listed.</p></div>`;
        return;
    }
    let html = '';
    products.forEach(p => {
        html += `
        <div class="product-item">
          <div class="product-info">
            <h4>${p.name}</h4>
            <p>${p.stock} units · ${p.pack} · ${p.location}</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="product-price">R${p.price.toFixed(2)}</span>
            <div class="product-actions">
              <button class="edit-btn" onclick="editProduct(${p.id})"><i class="fas fa-edit"></i></button>
              <button class="delete-btn" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
            </div>
          </div>
        </div>`;
    });
    container.innerHTML = html;
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        products = products.filter(p => p.id !== id);
        renderFarmerProducts();
        updateCounts();
        alert('Product deleted.');
    }
}

function editProduct(id) {
    const p = products.find(pr => pr.id === id);
    if (!p) return;
    const newName = prompt('Product name:', p.name);
    if (newName === null) return;
    const newPrice = prompt('Price (R):', p.price);
    if (newPrice === null) return;
    const newStock = prompt('Stock quantity:', p.stock);
    if (newStock === null) return;
    const newPack = prompt('Pack size:', p.pack);
    if (newPack === null) return;
    p.name = newName.trim() || p.name;
    p.price = parseFloat(newPrice) || p.price;
    p.stock = parseInt(newStock) || p.stock;
    p.pack = newPack.trim() || p.pack;
    renderFarmerProducts();
    updateCounts();
    alert('Product updated!');
}

// ─── CONSUMER MARKETPLACE ───────────────
function renderConsumerMarketplace() {
    const container = document.getElementById('consumerMarketplace');
    if (!container) return;
    if (products.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-store"></i><p>No products listed yet.</p></div>`;
        return;
    }
    let html = '';
    products.forEach(p => {
        html += `
        <div class="product-item">
          <div class="product-info">
            <h4>${p.name}</h4>
            <p>${p.stock} units · ${p.pack} · ${p.location}</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="product-price">R${p.price.toFixed(2)}</span>
            <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">
              <i class="fas fa-plus"></i> Add
            </button>
          </div>
        </div>`;
    });
    container.innerHTML = html;
}

// ─── CART ────────────────────────────────
function addToCart(productId) {
    const p = products.find(pr => pr.id === productId);
    if (!p) return;
    const existing = cart.find(item => item.id === p.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...p, qty: 1 });
    }
    updateCartUI();
    alert('Added to cart!');
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').textContent = `Cart: ${count} items`;
    const container = document.getElementById('cartItems');
    const paymentSection = document.getElementById('paymentSection');
    if (cart.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-shopping-cart"></i><p>Your cart is empty.</p></div>`;
        paymentSection.style.display = 'none';
        return;
    }
    let html = '';
    let subtotal = 0;
    cart.forEach(item => {
        const total = item.price * item.qty;
        subtotal += total;
        html += `
        <div class="product-item">
          <div class="product-info">
            <h4>${item.name}</h4>
            <p>${item.qty} × R${item.price.toFixed(2)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span>R${total.toFixed(2)}</span>
            <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})" style="width:auto;padding:4px 10px;">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>`;
    });
    container.innerHTML = html;
    document.getElementById('cartSubtotal').textContent = `R${subtotal.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `R${subtotal.toFixed(2)}`;
    document.getElementById('paySubtotal').textContent = `R${subtotal.toFixed(2)}`;
    document.getElementById('payTotal').textContent = `R${subtotal.toFixed(2)}`;
    paymentSection.style.display = 'block';
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

// ─── PAYMENT ─────────────────────────────
function handlePayment() {
    if (cart.length === 0) { alert('Your cart is empty.'); return; }
    const orderId = 'HH-' + String(orderCounter++).padStart(4, '0');
    document.getElementById('orderIdDisplay').textContent = orderId;
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    orders.push({ id: orderId, date: new Date().toLocaleDateString(), total: `R${total.toFixed(2)}`, status: 'Pending' });
    cart = [];
    updateCartUI();
    renderConsumerOrders();
    updateCounts();
    showScreen('screen-order-success');
}

// ─── CONSUMER ORDERS ─────────────────────
function renderConsumerOrders() {
    const container = document.getElementById('consumerOrdersList');
    if (!container) return;
    if (orders.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No orders yet.</p></div>`;
        return;
    }
    let html = '';
    orders.forEach(o => {
        html += `
        <div class="order-item">
          <div class="flex-between">
            <span class="order-id">${o.id}</span>
            <span class="order-status ${o.status === 'Pending' ? 'pending' : 'completed'}">${o.status}</span>
          </div>
          <div class="order-details">${o.date} · ${o.total}</div>
        </div>`;
    });
    container.innerHTML = html;
}

// ─── FARMER ORDERS ──────────────────────
function renderFarmerOrders() {
    const container = document.getElementById('farmerOrdersList');
    if (!container) return;
    if (orders.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No orders yet.</p></div>`;
        document.getElementById('farmerPendingBadge').textContent = 'Pending: 0';
        document.getElementById('farmerCompletedBadge').textContent = 'Completed: 0';
        return;
    }
    let pending = 0, completed = 0;
    let html = '';
    orders.forEach(o => {
        if (o.status === 'Pending') pending++; else completed++;
        html += `
        <div class="order-item">
          <div class="flex-between">
            <span class="order-id">${o.id}</span>
            <span class="order-status ${o.status === 'Pending' ? 'pending' : 'completed'}">${o.status}</span>
          </div>
          <div class="order-details">${o.date} · ${o.total}</div>
          ${o.status === 'Pending' ? `<button class="btn btn-success btn-sm" onclick="markOrderComplete('${o.id}')" style="width:auto;margin-top:4px;">Mark Complete</button>` : ''}
        </div>`;
    });
    container.innerHTML = html;
    document.getElementById('farmerPendingBadge').textContent = `Pending: ${pending}`;
    document.getElementById('farmerCompletedBadge').textContent = `Completed: ${completed}`;
}

function markOrderComplete(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = 'Completed';
        renderFarmerOrders();
        renderConsumerOrders();
        updateCounts();
        alert('Order marked as completed.');
    }
}

// ─── SUPPORT HUB ────────────────────────
function addSupportPost() {
    const input = document.getElementById('supportPostInput');
    const content = input.value.trim();
    if (!content) return;
    const now = new Date();
    const dateStr =
        `${now.getDate()}/${now.getMonth()+1}/${now.getFullYear()} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
    supportPosts.unshift({ author: farmerData.name || 'Farmer', content, date: dateStr });
    input.value = '';
    renderSupportPosts();
}

function renderSupportPosts() {
    const container = document.getElementById('supportPosts');
    if (!container) return;
    let html = '';
    supportPosts.forEach(post => {
        html += `
        <div class="post-item">
          <div class="post-meta">
            <span class="author">${post.author}</span>
            <span>${post.date}</span>
          </div>
          <div class="post-content">${post.content}</div>
        </div>`;
    });
    container.innerHTML = html;
}

// ─── UPDATE COUNTS ──────────────────────
function updateCounts() {
    const pCount = products.length;
    const oCount = orders.length;
    const revenue = orders.reduce((sum, o) => {
        const val = parseFloat(o.total.replace('R', '')) || 0;
        return sum + (o.status === 'Completed' ? val : 0);
    }, 0);
    document.getElementById('farmerProductCount').textContent = pCount;
    document.getElementById('farmerOrderCount').textContent = oCount;
    document.getElementById('farmerRevenue').textContent = `R${revenue.toFixed(2)}`;
    renderFarmerOrders();
    renderConsumerOrders();
}

// ─── INIT ────────────────────────────────
renderNav();
renderSupportPosts();
renderFarmerProducts();
renderConsumerMarketplace();
renderConsumerOrders();
renderFarmerOrders();
updateCounts();
console.log('🌾 Harvest Hub website loaded (separate files).');