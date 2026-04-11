const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

async function fetchApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await res.json();

    if (!res.ok && res.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, error: 'Gagal terhubung ke server' };
  }
}

// ==================== AUTH ====================
export const authApi = {
  getGoogleUrl: () => fetchApi<{ url: string }>('/auth/google'),
  callback: (code: string) => fetchApi('/auth/callback', {
    method: 'POST',
    body: JSON.stringify({ code }),
  }),
  me: () => fetchApi('/auth/me'),
  logout: () => fetchApi('/auth/logout', { method: 'POST' }),
};

// ==================== USERS ====================
export const usersApi = {
  getMe: () => fetchApi('/api/users/me'),
  updateMe: (data: { name?: string; avatar?: string }) =>
    fetchApi('/api/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
  list: (params?: { page?: number; limit?: number; role?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.role) q.set('role', params.role);
    return fetchApi(`/api/users?${q.toString()}`);
  },
};

// ==================== CLASSES ====================
export const classesApi = {
  list: (params?: { page?: number; limit?: number; subject?: string; search?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.subject) q.set('subject', params.subject);
    if (params?.search) q.set('search', params.search);
    if (params?.status) q.set('status', params.status);
    return fetchApi(`/api/classes?${q.toString()}`);
  },
  getBySlug: (slug: string) => fetchApi(`/api/classes/slug/${slug}`),
  getById: (id: string) => fetchApi(`/api/classes/${id}`),
  create: (data: Record<string, unknown>) =>
    fetchApi('/api/classes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/api/classes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/api/classes/${id}`, { method: 'DELETE' }),
};

// ==================== SUBJECTS ====================
export const subjectsApi = {
  list: (active = true) => fetchApi(`/api/subjects?active=${active}`),
  getById: (id: string) => fetchApi(`/api/subjects/${id}`),
  create: (data: { name: string; category?: string; description?: string }) =>
    fetchApi('/api/subjects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/api/subjects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/api/subjects/${id}`, { method: 'DELETE' }),
};

// ==================== TUTORS ====================
export const tutorsApi = {
  list: (active = true) => fetchApi(`/api/tutors?active=${active}`),
  getById: (id: string) => fetchApi(`/api/tutors/${id}`),
  create: (data: Record<string, unknown>) =>
    fetchApi('/api/tutors', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/api/tutors/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

// ==================== ENROLLMENTS ====================
export const enrollmentsApi = {
  my: () => fetchApi('/api/enrollments/my'),
  getById: (id: string) => fetchApi(`/api/enrollments/${id}`),
  create: (classId: string) =>
    fetchApi('/api/enrollments', { method: 'POST', body: JSON.stringify({ class_id: classId }) }),
  cancel: (id: string) =>
    fetchApi(`/api/enrollments/${id}/cancel`, { method: 'POST' }),
};

// ==================== PAYMENTS ====================
export const paymentsApi = {
  create: (enrollmentId: string) =>
    fetchApi('/api/payments/create', { method: 'POST', body: JSON.stringify({ enrollment_id: enrollmentId }) }),
  my: () => fetchApi('/api/payments/my'),
  getByOrderId: (orderId: string) => fetchApi(`/api/payments/${orderId}`),
};

// ==================== MATERIALS ====================
export const materialsApi = {
  getByClassId: (classId: string) => fetchApi(`/api/materials/class/${classId}`),
  getDownloadUrl: (id: string) => fetchApi(`/api/materials/${id}/download`),
  create: (data: Record<string, unknown>) =>
    fetchApi('/api/materials', { method: 'POST', body: JSON.stringify(data) }),
  upload: (formData: FormData) =>
    fetch(`${API_URL}/api/materials`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    }).then(r => r.json()),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/api/materials/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/api/materials/${id}`, { method: 'DELETE' }),
};

// ==================== SUMMARIES ====================
export const summariesApi = {
  getByClassId: (classId: string) => fetchApi(`/api/summaries/class/${classId}`),
  getById: (id: string) => fetchApi(`/api/summaries/${id}`),
  create: (data: Record<string, unknown>) =>
    fetchApi('/api/summaries', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/api/summaries/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/api/summaries/${id}`, { method: 'DELETE' }),
};

// ==================== ADMIN ====================
export const adminApi = {
  dashboard: () => fetchApi('/api/admin/dashboard'),
  payments: (params?: { page?: number; limit?: number; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.status) q.set('status', params.status);
    return fetchApi(`/api/admin/payments?${q.toString()}`);
  },
  enrollments: (params?: { page?: number; limit?: number; class_id?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.class_id) q.set('class_id', params.class_id);
    if (params?.status) q.set('status', params.status);
    return fetchApi(`/api/admin/enrollments?${q.toString()}`);
  },
  auditLogs: (params?: { page?: number; limit?: number; entity_type?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.entity_type) q.set('entity_type', params.entity_type);
    return fetchApi(`/api/admin/audit-logs?${q.toString()}`);
  },
  updateUserRole: (userId: string, role: string) =>
    fetchApi(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  toggleUser: (userId: string) =>
    fetchApi(`/api/admin/users/${userId}/toggle`, { method: 'PATCH' }),
};

// ==================== SETTINGS ====================
export const settingsApi = {
  list: () => fetchApi('/api/settings'),
  get: (key: string) => fetchApi(`/api/settings/${key}`),
  update: (key: string, data: { value: string; description?: string }) =>
    fetchApi(`/api/settings/${key}`, { method: 'PUT', body: JSON.stringify(data) }),
};
