import axios from 'axios';

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';
const TOKEN_KEY = 'inventory_auth_token';
const USERNAME_KEY = 'inventory_auth_username';
const ROLE_KEY = 'inventory_auth_role';

const api = axios.create({
  baseURL: API_BASE,
});

export const authStorage = {
  getRole: () => localStorage.getItem(ROLE_KEY) as UserRole | null,
  setRole: (role: UserRole) => localStorage.setItem(ROLE_KEY, role),
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getUsername: () => localStorage.getItem(USERNAME_KEY),
  setUsername: (username: string) => localStorage.setItem(USERNAME_KEY, username),
  setSession: (token: string, username: string, role: UserRole) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    localStorage.setItem(ROLE_KEY, role);
  },
  clearToken: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROLE_KEY);
  },
  clearSession: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROLE_KEY);
  },
  isAuthenticated: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      return false;
    }

    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) {
        authStorage.clearSession();
        return false;
      }
      const payload = decodeJwtPayload(token);
      if (!payload.exp) {
        authStorage.clearSession();
        return false;
      }
      const isExpired = Date.now() >= payload.exp * 1000;
      if (isExpired) {
        authStorage.clearSession();
        return false;
      }
      return true;
    } catch {
      authStorage.clearSession();
      return false;
    }
  },
};

const decodeJwtPayload = (token: string): { exp?: number; role?: UserRole } => {
  const payloadPart = token.split('.')[1];
  if (!payloadPart) {
    return {};
  }
  const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return JSON.parse(atob(padded)) as { exp?: number; role?: UserRole };
};

export const getCurrentRole = (): UserRole | null => {
  const role = authStorage.getRole();
  if (role) {
    return role;
  }
  const token = authStorage.getToken();
  if (!token) {
    return null;
  }
  const payloadRole = decodeJwtPayload(token).role;
  if (payloadRole === 'ADMIN' || payloadRole === 'MANAGER' || payloadRole === 'STAFF') {
    authStorage.setRole(payloadRole);
    return payloadRole;
  }
  return null;
};

export const hasAnyRole = (...roles: UserRole[]) => {
  const currentRole = getCurrentRole();
  return currentRole !== null && roles.includes(currentRole);
};

api.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      authStorage.clearSession();
      if (window.location.pathname !== '/auth') {
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  },
);

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  quantity: number;
  minStock: number;
  supplierId?: string | null;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT';
  quantity: number;
  date: string;
}

export interface AuthPayload {
  username: string;
  email?: string;
  password: string;
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF';

export interface AuthResponse {
  token: string;
  username: string;
  role: UserRole;
}

export interface AccountResponse {
  id: string;
  username: string;
  email?: string | null;
  role: UserRole;
  createdAt?: string;
  lowStockEmailNotificationsEnabled: boolean;
  outOfStockEmailNotificationsEnabled: boolean;
  token: string;
}

export interface AppUser {
  id: string;
  username: string;
  email?: string;
  role: UserRole;
  createdAt?: string;
}

export const productAPI = {
  getAll: () => api.get<Product[]>('/products').then(r => r.data),
  getById: (id: string) => api.get<Product>(`/products/${id}`).then(r => r.data),
  create: (p: Omit<Product, 'id'>) => api.post<Product>('/products', p).then(r => r.data),
  update: (id: string, p: Omit<Product, 'id'>) => api.put<Product>(`/products/${id}`, p).then(r => r.data),
  delete: (id: string) => api.delete(`/products/${id}`),
  stockIn: (id: string, qty: number) => api.post<Product>(`/products/${id}/stock-in?qty=${qty}`).then(r => r.data),
  stockOut: (id: string, qty: number) => api.post<Product>(`/products/${id}/stock-out?qty=${qty}`).then(r => r.data),
};

export const supplierAPI = {
  getAll: () => api.get<Supplier[]>('/suppliers').then(r => r.data),
  getById: (id: string) => api.get<Supplier>(`/suppliers/${id}`).then(r => r.data),
  create: (supplier: Omit<Supplier, 'id'>) => api.post<Supplier>('/suppliers', supplier).then(r => r.data),
  update: (id: string, supplier: Omit<Supplier, 'id'>) => api.put<Supplier>(`/suppliers/${id}`, supplier).then(r => r.data),
  delete: (id: string) => api.delete(`/suppliers/${id}`),
};

export const authAPI = {
  signup: (payload: AuthPayload) => api.post<AuthResponse>('/auth/signup', payload).then(r => r.data),
  login: (payload: AuthPayload) => api.post<AuthResponse>('/auth/login', payload).then(r => r.data),
  forgotPassword: (email: string) => api.post<{ message: string }>('/auth/forgot-password', { email }).then(r => r.data),
  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/reset-password', payload).then(r => r.data),
};

export const accountAPI = {
  get: () => api.get<AccountResponse>('/account').then(r => r.data),
  update: (payload: {
    username: string;
    email: string;
    currentPassword?: string;
    newPassword?: string;
    lowStockEmailNotificationsEnabled: boolean;
    outOfStockEmailNotificationsEnabled: boolean;
  }) => api.patch<AccountResponse>('/account', payload).then(r => r.data),
};

export const userAPI = {
  getAll: () => api.get<AppUser[]>('/users').then(r => r.data),
  updateRole: (id: string, role: UserRole) =>
    api.patch<AppUser>(`/users/${id}/role`, { role }).then(r => r.data),
};
