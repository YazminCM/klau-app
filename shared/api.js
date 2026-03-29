// ============================================================
// KLAU — api.js (compartido por Admin y POS)
// ============================================================

const API_URL = 'http://localhost:5070';

const api = {

  // ── Token helpers ─────────────────────────────────────────
  getToken:    () => localStorage.getItem('klau_token'),
  setToken:    (t) => localStorage.setItem('klau_token', t),
  removeToken: () => localStorage.removeItem('klau_token'),

  getUser: () => {
    const raw = localStorage.getItem('klau_user');
    return raw ? JSON.parse(raw) : null;
  },
  setUser:    (u) => localStorage.setItem('klau_user', JSON.stringify(u)),
  removeUser: () => localStorage.removeItem('klau_user'),

  isAuthenticated: () => !!localStorage.getItem('klau_token'),

  getRole: () => {
    const user = api.getUser();
    return user?.rol ?? null;
  },

  // ── Request base ──────────────────────────────────────────
  async request(method, endpoint, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = api.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${API_URL}${endpoint}`, options);

    if (res.status === 401) {
      api.logout();
      window.location.href = '/frontend/login.html';
      return;
    }

    return await res.json();
  },

  get:    (endpoint)       => api.request('GET',    endpoint),
  post:   (endpoint, body) => api.request('POST',   endpoint, body),
  put:    (endpoint, body) => api.request('PUT',    endpoint, body),
  delete: (endpoint)       => api.request('DELETE', endpoint),

  // ── Auth ──────────────────────────────────────────────────
  async login(email, password) {
    const res = await api.post('/api/auth/login', { email, password });
    if (res?.success) {
      api.setToken(res.data.token);
      api.setUser({
        email:  res.data.email,
        nombre: res.data.nombre,
        rol:    res.data.rol,
        expira: res.data.expira
      });
    }
    return res;
  },

  logout() {
    api.removeToken();
    api.removeUser();
    window.location.href = '/frontend/login.html';
  },

  // ── Catálogo ──────────────────────────────────────────────
  vehicles: {
    getAll:  (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return api.get(`/api/vehicles${q ? '?' + q : ''}`);
    },
    getById: (id)       => api.get(`/api/vehicles/${id}`),
    create:  (data)     => api.post('/api/vehicles', data),
    update:  (id, data) => api.put(`/api/vehicles/${id}`, data),
    delete:  (id)       => api.delete(`/api/vehicles/${id}`)
  },

  carkeys: {
    getByVehicle: (vehicleId) => api.get(`/api/carkeys/vehicle/${vehicleId}`),
    getById:      (id)        => api.get(`/api/carkeys/${id}`),
    create:       (data)      => api.post('/api/carkeys', data),
    update:       (id, data)  => api.put(`/api/carkeys/${id}`, data),
    delete:       (id)        => api.delete(`/api/carkeys/${id}`),
    setPrice:     (id, amount) => api.put(`/api/carkeys/${id}/price`, { keyId: id, amount })
  },

  brands: {
    getAll:  ()         => api.get('/api/brands'),
    getById: (id)       => api.get(`/api/brands/${id}`),
    create:  (data)     => api.post('/api/brands', data),
    update:  (id, data) => api.put(`/api/brands/${id}`, data),
    delete:  (id)       => api.delete(`/api/brands/${id}`)
  }
};

export default api;