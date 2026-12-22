// src/services/apiClient.js — Client HTTP centralisé avec refresh JWT automatique
const API_BASE = import.meta.env?.VITE_API_URL || '/api/v1';

let accessToken = null;
export const setAccessToken = (token) => { accessToken = token; };
export const clearAccessToken = () => { accessToken = null; };

async function request(path, options = {}, isRetry = false) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include', // Envoie le cookie HttpOnly refreshToken
  });

  // Renouvellement silencieux du token expiré
  if (res.status === 401 && !isRetry && !path.startsWith('/auth/')) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshRes.ok) {
      const payload = await refreshRes.json();
      setAccessToken(payload.data.accessToken);
      return request(path, options, true);
    }
    clearAccessToken();
    throw new Error('SESSION_EXPIRED');
  }

  if (options.responseType === 'blob') {
    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    return res.blob();
  }

  const json = await res.json();
  if (!res.ok || json.success === false) {
    const err = new Error(json?.error?.message || 'Erreur réseau');
    err.code = json?.error?.code || `HTTP_${res.status}`;
    err.status = res.status;
    err.fields = json?.error?.fields || null;
    throw err;
  }
  return json;
}

const toQuery = (params = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
};

export const api = {
  auth: {
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    refresh: () => request('/auth/refresh', { method: 'POST' }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
    forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  },
  dashboard: {
    summary: () => request('/dashboard/summary'),
    series: (metric, period) => request(`/dashboard/series${toQuery({ metric, period })}`),
    exportCsv: (period = 12) => request(`/dashboard/export-csv${toQuery({ period })}`, { responseType: 'blob' }),
    notifications: () => request('/notifications'),
    search: (q) => request(`/search${toQuery({ q })}`),
  },
  catalogue: {
    listProducts: (params) => request(`/products${toQuery(params)}`),
    getProduct: (id) => request(`/products/${id}`),
    createProduct: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
    updateProduct: (id, body) => request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
    restoreProduct: (id) => request(`/products/${id}/restore`, { method: 'POST' }),
    getBom: (id) => request(`/products/${id}/bom`),
    replaceBom: (id, items) => request(`/products/${id}/bom`, { method: 'PUT', body: JSON.stringify({ items }) }),
    listMaterials: (params) => request(`/materials${toQuery(params)}`),
    createMaterial: (body) => request('/materials', { method: 'POST', body: JSON.stringify(body) }),
    updateMaterial: (id, body) => request(`/materials/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    deleteMaterial: (id) => request(`/materials/${id}`, { method: 'DELETE' }),
    restoreMaterial: (id) => request(`/materials/${id}/restore`, { method: 'POST' }),
  },
  stock: {
    list: (params) => request(`/stock${toQuery(params)}`),
    alerts: () => request('/stock/alerts'),
    movements: (id) => request(`/stock/${id}/movements`),
    updateThreshold: (id, threshold) => request(`/stock/${id}/threshold`, { method: 'PATCH', body: JSON.stringify({ threshold }) }),
    adjust: (id, body) => request(`/stock/${id}/adjust`, { method: 'POST', body: JSON.stringify(body) }),
    replenish: (id, body) => request(`/stock/${id}/replenish`, { method: 'POST', body: JSON.stringify(body) }),
  },
  sales: {
    listQuotes: (params) => request(`/quotes${toQuery(params)}`),
    getQuote: (id) => request(`/quotes/${id}`),
    createQuote: (body) => request('/quotes', { method: 'POST', body: JSON.stringify(body) }),
    updateQuote: (id, body) => request(`/quotes/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    setQuoteStatus: (id, status) => request(`/quotes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    convertToBcc: (id) => request(`/quotes/${id}/convert-to-bcc`, { method: 'POST' }),
    deleteQuote: (id) => request(`/quotes/${id}`, { method: 'DELETE' }),
    restoreQuote: (id) => request(`/quotes/${id}/restore`, { method: 'POST' }),
    listOrders: (params) => request(`/orders${toQuery(params)}`),
    getOrder: (id) => request(`/orders/${id}`),
    generateInvoice: (id, trigger = 'À la livraison') =>
      request(`/orders/${id}/generate-invoice`, { method: 'POST', body: JSON.stringify({ trigger }) }),
  },
  production: {
    list: (params) => request(`/production-orders${toQuery(params)}`),
    get: (id) => request(`/production-orders/${id}`),
    create: (body) => request('/production-orders', { method: 'POST', body: JSON.stringify(body) }),
    moveStatus: (id, status) => request(`/production-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    close: (id) => request(`/production-orders/${id}/close`, { method: 'POST' }),
    remove: (id) => request(`/production-orders/${id}`, { method: 'DELETE' }),
    restore: (id) => request(`/production-orders/${id}/restore`, { method: 'POST' }),
  },
  purchasing: {
    list: (params) => request(`/purchase-orders${toQuery(params)}`),
    get: (id) => request(`/purchase-orders/${id}`),
    create: (body) => request('/purchase-orders', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/purchase-orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    send: (id) => request(`/purchase-orders/${id}/send`, { method: 'POST' }),
    receive: (id, body) => request(`/purchase-orders/${id}/receive`, { method: 'POST', body: JSON.stringify(body || {}) }),
    remove: (id) => request(`/purchase-orders/${id}`, { method: 'DELETE' }),
    restore: (id) => request(`/purchase-orders/${id}/restore`, { method: 'POST' }),
  },
  deliveries: {
    list: (params) => request(`/deliveries${toQuery(params)}`),
    stats: () => request('/deliveries/stats'),
    delayReasons: () => request('/deliveries/delay-reasons'),
    close: (bccId, body) => request(`/deliveries/${bccId}/close`, { method: 'POST', body: JSON.stringify(body) }),
  },
  invoices: {
    list: (params) => request(`/invoices${toQuery(params)}`),
    stats: () => request('/invoices/stats'),
    get: (id) => request(`/invoices/${id}`),
    create: (body) => request('/invoices', { method: 'POST', body: JSON.stringify(body) }),
    addPayment: (id, body) => request(`/invoices/${id}/payments`, { method: 'POST', body: JSON.stringify(body) }),
    updateStatus: (id, status, paymentMethod = 'Virement') => request(`/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, paymentMethod }) }),
    downloadPdf: (id) => request(`/invoices/${id}/pdf`, { responseType: 'blob' }),
    remove: (id) => request(`/invoices/${id}`, { method: 'DELETE' }),
    restore: (id) => request(`/invoices/${id}/restore`, { method: 'POST' }),
  },
};
