const TOKEN_KEY = 'uetm_es_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Please choose a JPG, PNG, WebP, or GIF image.'));
    }
    if (file.size > 5 * 1024 * 1024) {
      return reject(new Error('Image must be 5 MB or smaller.'));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach backend server. Make sure it is running (npm run dev:all).');
  }

  let data = null;
  if ((response.headers.get('content-type') || '').includes('application/json')) {
    data = await response.json();
  }
  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status}).`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const api = {
  getPublicData: () => request('/api/public/data'),
  searchPublic: (q) => request(`/api/public/search?q=${encodeURIComponent(q)}`),
  likeTeamMember: (id) => request(`/api/team/${id}/like`, { method: 'POST' }),

  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: () => request('/api/auth/me', { auth: true }),

  submitMembership: (payload) =>
    request('/api/memberships', { method: 'POST', body: payload, auth: Boolean(getStoredToken()) }),
  registerForEvent: (eventId, payload) =>
    request(`/api/events/${eventId}/register`, {
      method: 'POST',
      body: payload,
      auth: Boolean(getStoredToken()),
    }),
  submitContact: (payload) => request('/api/contact', { method: 'POST', body: payload }),
  subscribeNewsletter: (email) =>
    request('/api/newsletter', { method: 'POST', body: { email } }),

  // Admin APIs
  uploadImage: (dataUrl) =>
    request('/api/admin/upload', { method: 'POST', body: { dataUrl }, auth: true }),
  adminOverview: () => request('/api/admin/overview', { auth: true }),
  markNotificationsRead: () =>
    request('/api/admin/notifications/read-all', { method: 'PATCH', auth: true }),
  deleteNotification: (id) =>
    request(`/api/admin/notifications/${id}`, { method: 'DELETE', auth: true }),

  updateUserStatus: (id, status) =>
    request(`/api/admin/users/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE', auth: true }),

  updateMembershipStatus: (id, status) =>
    request(`/api/admin/memberships/${id}`, { method: 'PATCH', body: { status }, auth: true }),
  deleteMembership: (id) =>
    request(`/api/admin/memberships/${id}`, { method: 'DELETE', auth: true }),

  deleteContact: (id) => request(`/api/admin/contacts/${id}`, { method: 'DELETE', auth: true }),
  deleteRegistration: (id) =>
    request(`/api/admin/registrations/${id}`, { method: 'DELETE', auth: true }),
  deleteNewsletter: (id) =>
    request(`/api/admin/newsletter/${id}`, { method: 'DELETE', auth: true }),

  createEvent: (payload) =>
    request('/api/admin/events', { method: 'POST', body: payload, auth: true }),
  deleteEvent: (id) => request(`/api/admin/events/${id}`, { method: 'DELETE', auth: true }),

  createNews: (payload) =>
    request('/api/admin/news', { method: 'POST', body: payload, auth: true }),
  deleteNews: (id) => request(`/api/admin/news/${id}`, { method: 'DELETE', auth: true }),

  updateTeamMember: (id, payload) =>
    request(`/api/admin/team/${id}`, { method: 'PUT', body: payload, auth: true }),
  createTeamMember: (payload) =>
    request('/api/admin/team', { method: 'POST', body: payload, auth: true }),
  deleteTeamMember: (id) => request(`/api/admin/team/${id}`, { method: 'DELETE', auth: true }),

  createGalleryItem: (payload) =>
    request('/api/admin/gallery', { method: 'POST', body: payload, auth: true }),
  deleteGalleryItem: (id) => request(`/api/admin/gallery/${id}`, { method: 'DELETE', auth: true }),

  createTestimonial: (payload) =>
    request('/api/admin/testimonials', { method: 'POST', body: payload, auth: true }),
  deleteTestimonial: (id) =>
    request(`/api/admin/testimonials/${id}`, { method: 'DELETE', auth: true }),

  createFaq: (payload) =>
    request('/api/admin/faqs', { method: 'POST', body: payload, auth: true }),
  deleteFaq: (id) => request(`/api/admin/faqs/${id}`, { method: 'DELETE', auth: true }),

  updateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: payload, auth: true }),
};
