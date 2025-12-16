// API Client for Papan Info Tani-Nelayan NTB Backend

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: { message: string };
}

interface PaginatedResponse<T> extends ApiResponse<T> {
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Get token from sessionStorage
function getToken(): string | null {
  return sessionStorage.getItem('admin_token');
}

// Save token to sessionStorage
export function setToken(token: string): void {
  sessionStorage.setItem('admin_token', token);
}

// Remove token from sessionStorage
export function clearToken(): void {
  sessionStorage.removeItem('admin_token');
}

// Generic fetch wrapper
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'An error occurred');
  }

  return data;
}

// ==================== LOCATIONS ====================
export async function getLocations() {
  return apiFetch<Location[]>('/locations');
}

export async function getLocation(id: string) {
  return apiFetch<Location>(`/locations/${id}`);
}

// ==================== PORTS ====================
export async function getPorts() {
  return apiFetch<Port[]>('/ports');
}

export async function getPort(id: string) {
  return apiFetch<Port>(`/ports/${id}`);
}

// ==================== WAREHOUSES ====================
export async function getWarehouses(locationId?: string) {
  const query = locationId ? `?locationId=${locationId}` : '';
  return apiFetch<Warehouse[]>(`/warehouses${query}`);
}

export async function getWarehouse(id: string) {
  return apiFetch<Warehouse>(`/warehouses/${id}`);
}

export async function updateWarehouseStatus(
  id: string,
  data: { status: string; waitTime?: string; capacity?: string }
) {
  return apiFetch<Warehouse>(`/warehouses/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function createWarehouse(data: {
  name: string;
  address: string;
  locationId: string;
  status?: string;
  waitTime?: string;
  capacity?: string;
  phone?: string;
}) {
  return apiFetch<Warehouse>('/warehouses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateWarehouse(
  id: string,
  data: {
    name?: string;
    address?: string;
    locationId?: string;
    status?: string;
    waitTime?: string;
    capacity?: string;
    phone?: string;
  }
) {
  return apiFetch<Warehouse>(`/warehouses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteWarehouse(id: string) {
  return apiFetch<void>(`/warehouses/${id}`, {
    method: 'DELETE',
  });
}

// ==================== ICE VENDORS ====================
export async function getIceVendors(portId?: string) {
  const query = portId ? `?portId=${portId}` : '';
  return apiFetch<IceVendor[]>(`/ice-vendors${query}`);
}

export async function getIceVendor(id: string) {
  return apiFetch<IceVendor>(`/ice-vendors/${id}`);
}

export async function updateIceVendorStatus(
  id: string,
  data: { status: string; restockTime?: string }
) {
  return apiFetch<IceVendor>(`/ice-vendors/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function createIceVendor(data: {
  name: string;
  portId: string;
  status?: string;
  openHours?: string;
  phone?: string;
  restockTime?: string;
}) {
  return apiFetch<IceVendor>('/ice-vendors', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateIceVendor(
  id: string,
  data: {
    name?: string;
    portId?: string;
    status?: string;
    openHours?: string;
    phone?: string;
    restockTime?: string;
  }
) {
  return apiFetch<IceVendor>(`/ice-vendors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteIceVendor(id: string) {
  return apiFetch<void>(`/ice-vendors/${id}`, {
    method: 'DELETE',
  });
}

// ==================== PRICES ====================
export async function getPrices() {
  return apiFetch<PriceInfo>('/prices');
}

export async function updatePrices(data: { hpp: number; tengkulak: number }) {
  return apiFetch<PriceInfo>('/prices', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ==================== AUTH ====================
export interface LoginResponse {
  token: string;
  expiresAt: string;
  admin: {
    id: string;
    username: string;
    role: string;
  };
}

export async function login(pin: string) {
  const response = await apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
  
  if (response.success && response.data.token) {
    setToken(response.data.token);
  }
  
  return response;
}

export async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    clearToken();
  }
}

export async function getCurrentAdmin() {
  return apiFetch<{ id: string; username: string; role: string }>('/auth/me');
}

// ==================== REPORTS ====================
export interface CreateReportResponse {
  id: string;
  type: string;
  whatsappUrl: string;
  whatsappNumber: string;
}

export async function createReport(data: {
  type: 'pertanian' | 'perikanan';
  message: string;
  phone?: string;
}) {
  return apiFetch<CreateReportResponse>('/reports', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function markReportSent(id: string) {
  return apiFetch(`/reports/${id}/sent`, {
    method: 'PATCH',
  });
}

export async function getReports(params?: { type?: string; page?: number; limit?: number }) {
  const query = new URLSearchParams();
  if (params?.type) query.set('type', params.type);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  
  const queryString = query.toString() ? `?${query.toString()}` : '';
  return apiFetch<Report[]>(`/reports${queryString}`) as Promise<PaginatedResponse<Report[]>>;
}

// ==================== TYPES ====================
// Re-export types for convenience
export interface Location {
  id: string;
  name: string;
  district: string;
}

export interface Port {
  id: string;
  name: string;
  district: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  locationId: string;
  status: 'green' | 'yellow' | 'red';
  waitTime: string;
  capacity: string;
  phone?: string;
  updatedAt: string;
}

export interface IceVendor {
  id: string;
  name: string;
  portId: string;
  status: 'available' | 'unavailable' | 'low';
  openHours: string;
  phone: string;
  restockTime?: string;
  updatedAt: string;
}

export interface PriceInfo {
  hpp: number;
  tengkulak: number;
  updatedAt: string;
}

export interface Report {
  id: string;
  type: 'pertanian' | 'perikanan';
  message: string;
  phone?: string;
  whatsappNumber: string;
  whatsappSent: boolean;
  createdAt: string;
}
