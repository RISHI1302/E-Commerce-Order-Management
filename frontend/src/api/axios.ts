import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ------------------ Mock helpers ------------------

function getMockProducts(): any[] {
  const raw = localStorage.getItem('mock_products');
  if (raw) return JSON.parse(raw);
  const initial = [
    { id: 1, name: 'Sample Product A', description: 'A product', price: 10, stock: 100, category: 'General', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 2, name: 'Sample Product B', description: 'B product', price: 20, stock: 50, category: 'General', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ];
  localStorage.setItem('mock_products', JSON.stringify(initial));
  localStorage.setItem('mock_next_product_id', '3');
  return initial;
}

function saveMockProducts(items: any[]) {
  localStorage.setItem('mock_products', JSON.stringify(items));
}

function getMockOrders(): any[] {
  const raw = localStorage.getItem('mock_orders');
  if (raw) return JSON.parse(raw);
  const initial: any[] = [];
  localStorage.setItem('mock_orders', JSON.stringify(initial));
  localStorage.setItem('mock_next_order_id', '1');
  localStorage.setItem('mock_next_order_item_id', '1');
  return initial;
}

function saveMockOrders(items: any[]) { localStorage.setItem('mock_orders', JSON.stringify(items)); }

function nextId(key: string) {
  const cur = Number(localStorage.getItem(key) || '1');
  localStorage.setItem(key, String(cur + 1));
  return cur;
}

function isMock() {
  return localStorage.getItem('mock') === 'true';
}

// Mocked API helpers (used when mock mode enabled)
export async function apiGet(path: string, opts?: any) {
  if (!isMock()) return api.get(path, opts);

  // Mock behavior
  if (path === '/products') {
    const page = Number(opts?.params?.page) || 1;
    const limit = Number(opts?.params?.limit) || 10;
    const search = String(opts?.params?.search || '').toLowerCase();
    const category = opts?.params?.category;
    let items = getMockProducts();
    if (search) items = items.filter((p) => p.name.toLowerCase().includes(search));
    if (category) items = items.filter((p) => p.category === category);
    const total = items.length;
    const paged = items.slice((page - 1) * limit, (page - 1) * limit + limit);
    return Promise.resolve({ data: { page, limit, total, items: paged } });
  }

  if (path.startsWith('/products/')) {
    const id = Number(path.split('/')[2]);
    const p = getMockProducts().find((x) => x.id === id);
    if (!p) return Promise.reject({ response: { status: 404, data: { message: 'Product not found' } } });
    return Promise.resolve({ data: p });
  }

  if (path === '/orders') {
    const orders = getMockOrders();
    return Promise.resolve({ data: orders });
  }

  if (path.startsWith('/orders/')) {
    const id = Number(path.split('/')[2]);
    const order = getMockOrders().find((o) => o.id === id);
    if (!order) return Promise.reject({ response: { status: 404, data: { message: 'Order not found' } } });
    return Promise.resolve({ data: order });
  }

  return Promise.reject({ response: { status: 404, data: { message: 'Not mocked' } } });
}

export async function apiPost(path: string, body?: any) {
  if (!isMock()) return api.post(path, body);

  if (path === '/auth/login') {
    const { email, password } = body || {};
    // simple mock credential
    if (email === 'admin@test.com' && password === '123456') {
      localStorage.setItem('token', 'mock-token');
      return Promise.resolve({ data: { token: 'mock-token' } });
    }
    return Promise.reject({ response: { status: 401, data: { message: 'Invalid credentials' } } });
  }

  if (path === '/products') {
    const products = getMockProducts();
    const id = nextId('mock_next_product_id');
    const newP = { id, ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    products.push(newP);
    saveMockProducts(products);
    return Promise.resolve({ data: newP });
  }

  if (path === '/orders') {
    const products = getMockProducts();
    const orders = getMockOrders();
    const items = body?.items || [];
    if (!items || !Array.isArray(items) || items.length === 0) return Promise.reject({ response: { status: 400, data: { message: 'Order items required' } } });

    // validate stock
    for (const it of items) {
      const p = products.find((x) => x.id === Number(it.productId));
      if (!p) return Promise.reject({ response: { status: 400, data: { message: `Product ${it.productId} not found` } } });
      if (p.stock < Number(it.quantity)) return Promise.reject({ response: { status: 400, data: { message: `Insufficient stock for product ${p.id}` } } });
    }

    let total = 0;
    const orderItems: any[] = [];
    for (const it of items) {
      const p = products.find((x) => x.id === Number(it.productId));
      const qty = Number(it.quantity);
      total += p.price * qty;
      const oiId = nextId('mock_next_order_item_id');
      orderItems.push({ id: oiId, productId: p.id, quantity: qty, priceAtPurchase: p.price, product: p });
      p.stock -= qty;
    }
    saveMockProducts(products);

    const orderId = nextId('mock_next_order_id');
    const order = { id: orderId, userId: 1, total, status: 'CREATED', createdAt: new Date().toISOString(), items: orderItems, user: { id: 1, email: 'admin@test.com' } };
    orders.push(order);
    saveMockOrders(orders);
    return Promise.resolve({ data: order });
  }

  if (path.match(/^\/orders\/\d+\/cancel$/)) {
    const id = Number(path.split('/')[2]);
    const orders = getMockOrders();
    const order = orders.find((o) => o.id === id);
    if (!order) return Promise.reject({ response: { status: 404, data: { message: 'Order not found' } } });
    if (order.status === 'CANCELLED') return Promise.reject({ response: { status: 400, data: { message: 'Order already cancelled' } } });
    const products = getMockProducts();
    for (const it of order.items) {
      const p = products.find((x) => x.id === it.productId);
      if (p) p.stock += it.quantity;
    }
    saveMockProducts(products);
    order.status = 'CANCELLED';
    saveMockOrders(orders);
    return Promise.resolve({ data: { message: 'Order cancelled' } });
  }

  return Promise.reject({ response: { status: 404, data: { message: 'Not mocked POST' } } });
}

export async function apiPut(path: string, body?: any) {
  if (!isMock()) return api.put(path, body);

  if (path.startsWith('/products/')) {
    const id = Number(path.split('/')[2]);
    const products = getMockProducts();
    const idx = products.findIndex((x) => x.id === id);
    if (idx === -1) return Promise.reject({ response: { status: 404, data: { message: 'Product not found' } } });
    const updated = { ...products[idx], ...body, updatedAt: new Date().toISOString() };
    products[idx] = updated;
    saveMockProducts(products);
    return Promise.resolve({ data: updated });
  }

  return Promise.reject({ response: { status: 404, data: { message: 'Not mocked PUT' } } });
}

export async function apiDelete(path: string) {
  if (!isMock()) return api.delete(path);

  if (path.startsWith('/products/')) {
    const id = Number(path.split('/')[2]);
    let products = getMockProducts();
    products = products.filter((x) => x.id !== id);
    saveMockProducts(products);
    return Promise.resolve({ data: { message: 'Deleted' } });
  }

  return Promise.reject({ response: { status: 404, data: { message: 'Not mocked DELETE' } } });
}

export default api;
