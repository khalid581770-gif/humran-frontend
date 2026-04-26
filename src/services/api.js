import axios from 'axios';


const api = axios.create({
 baseURL: 'https://humran-backend.onrender.com/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }ثص
    return Promise.reject(err);
  }
);

export const authAPI = {
  login:          (data)     => api.post('/api/auth/login', data),
  me:             ()         => api.get('/auth/me'),
  changePassword: (data)     => api.put('/auth/change-password', data),
};

export const coursesAPI = {
  getAll:       (params)   => api.get('/courses', { params }),
  getOne:       (id)       => api.get(`/courses/${id}`),
  create:       (data)     => api.post('/courses', data),
  update:       (id, data) => api.put(`/courses/${id}`, data),
  remove:       (id)       => api.delete(`/courses/${id}`),
  getDashboard: (params)   => api.get('/courses/stats/dashboard', { params }),
};

export const paymentsAPI = {
  getByCourse: (id)       => api.get(`/payments/${id}`),
  create:      (data)     => api.post('/payments', data),
  remove:      (id)       => api.delete(`/payments/${id}`),
  getReport:   (params)   => api.get('/payments/report', { params }),
};

export const calendarAPI = {
  getEvents:  (params)   => api.get('/calendar', { params }),
  updateDate: (id, data) => api.put(`/calendar/${id}`, data),
};

export const institutesAPI = {
  getAll:  ()         => api.get('/institutes'),
  create:  (data)     => api.post('/institutes', data),
  update:  (id, data) => api.put(`/institutes/${id}`, data),
  remove:  (id)       => api.delete(`/institutes/${id}`),
};

export const messagesAPI = {
  getAll: ()     => api.get('/messages'),
  send:   (data) => api.post('/messages/send', data),
};

export const settingsAPI = {
  getAll:     ()     => api.get('/settings'),
  update:     (data) => api.put('/settings', data),
  uploadLogo: (form) => api.post('/settings/logo', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getUsers:   ()     => api.get('/settings/users'),
  createUser: (data) => api.post('/settings/users', data),
};

export const excelAPI = {
  import: (form) => api.post('/excel/import', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  export: ()     => api.get('/excel/export', { responseType: 'blob' }),
};

export default api;
