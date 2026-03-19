import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — try refresh, otherwise force logout
api.interceptors.response.use(
  res => res,
  async err => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const { data } = await axios.post('/api/v1/auth/token/refresh', { refreshToken });
          localStorage.setItem('access_token', data.accessToken);
          localStorage.setItem('refresh_token', data.refreshToken);
          orig.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(orig);
        }
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  registerCustomer:  data => api.post('/auth/register/customer', data),
  registerProvider:  data => api.post('/auth/register/provider', data),
  verifyOtp:         data => api.post('/auth/otp/verify', data),
  resendOtp:         email => api.post(`/auth/otp/resend?email=${email}`),
  login:             data => api.post('/auth/login', data),
  refreshToken:      data => api.post('/auth/token/refresh', data),
  forgotPassword:    data => api.post('/auth/password/forgot', data),
  resetPassword:     data => api.post('/auth/password/reset', data),
};

// ─── Providers ────────────────────────────────────────────────────────────────
export const providerApi = {
  search:     (params) => api.get('/providers', { params }),
  getById:    (id)     => api.get(`/providers/${id}`),
  getSlots:   (id, date) => api.get(`/providers/${id}/slots`, { params: { date } }),

  // Provider dashboard
  getMyProfile:   ()    => api.get('/provider/profile'),
  updateProfile:  data  => api.patch('/provider/profile', data),
  addStaff:       data  => api.post('/provider/staff', data),
  removeStaff:    id    => api.delete(`/provider/staff/${id}`),
  generateSlots:       data => api.post("/provider/slots/generate", data),
  generateSlotsDirect: data => api.post("/provider/slots/generate-direct", data),
  getProviderBookings: (params) => api.get("/provider/bookings", { params }),
};

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const bookingApi = {
  create:      data       => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/me', { params }),
  cancel:      (id, data) => api.patch(`/bookings/${id}/cancel`, data),
  reschedule:  (id, data) => api.patch(`/bookings/${id}/reschedule`, data),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats:        ()           => api.get('/admin/stats'),
  getProviders:    (params)     => api.get('/admin/providers', { params }),
  approveProvider: (id)         => api.patch(`/admin/providers/${id}/approve`),
  rejectProvider:  (id, data)   => api.patch(`/admin/providers/${id}/reject`, data),
  suspendProvider: (id)         => api.patch(`/admin/providers/${id}/suspend`),
};

export default api;
