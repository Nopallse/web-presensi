import { useState, useCallback } from 'react'

// API Client Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

// Types
export interface ApiResponse<T = any> {
  data: T
  message?: string
  status: number
  success: boolean
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Token management utilities
export const tokenManager = {
  getAccessToken: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('accessToken')
  },
  
  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('refreshToken')
  },
  
  setTokens: (accessToken: string, refreshToken: string) => {
    if (typeof window === 'undefined') return
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
  },
  
  clearTokens: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
  }
}

// API Client Class
class ApiClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    isRetry: boolean = false
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    
    // Get token
    const accessToken = tokenManager.getAccessToken()
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Add Authorization header if token exists
    if (accessToken) {
      defaultHeaders['Authorization'] = `Bearer ${accessToken}`
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    }

    try {
      console.log('API Request:', { url, method: config.method, isRetry })
      
      const response = await fetch(url, config)
      
      // Handle token refresh for 401 errors (but only on first attempt)
      if (response.status === 401 && accessToken && !isRetry) {
        console.log('Access token invalid, attempting refresh...')
        
        // Check if response contains TOKEN_EXPIRED error
        let errorData = {}
        try {
          errorData = await response.clone().json()
        } catch (e) {
          // If can't parse JSON, continue with refresh attempt
        }
        
        const refreshed = await this.refreshAccessToken()
        if (refreshed) {
          // Retry the original request with new token
          const newToken = tokenManager.getAccessToken()
          const newConfig = {
            ...options,
            headers: {
              ...defaultHeaders,
              ...options.headers,
              'Authorization': `Bearer ${newToken}`
            }
          }
          console.log('Retrying request with new access token')
          return this.request<T>(endpoint, newConfig, true)
        } else {
          // Refresh failed, redirect to login
          console.log('Token refresh failed, clearing tokens and redirecting to login')
          tokenManager.clearTokens()
          if (typeof window !== 'undefined') {
            window.location.href = '/login'
          }
          throw new ApiError('Session expired. Please login again.', 401, 'TOKEN_EXPIRED')
        }
      }
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new ApiError(
          errorData.error || errorData.message || `HTTP error! status: ${response.status}`,
          response.status,
          errorData.code
        )
      }

      const data = await response.json()
      return data
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new ApiError('Network error. Please check your connection.', 0)
      }
      
      throw new ApiError('An unexpected error occurred.', 500)
    }
  }

  private async refreshAccessToken(): Promise<boolean> {
    try {
      const refreshToken = tokenManager.getRefreshToken()
      if (!refreshToken) {
        console.log('No refresh token available')
        return false
      }

      console.log('Attempting to refresh access token...')
      const response = await fetch(`${this.baseURL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        console.log('Refresh token failed:', response.status)
        return false
      }

      const data = await response.json()
      console.log('Token refreshed successfully')
      tokenManager.setTokens(data.accessToken, data.refreshToken)
      return true
    } catch (error) {
      console.error('Error refreshing token:', error)
      return false
    }
  }

  // HTTP Methods
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const searchParams = params ? `?${new URLSearchParams(params)}` : ''
    return this.request<T>(`${endpoint}${searchParams}`, { method: 'GET' })
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // File upload
  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    const accessToken = tokenManager.getAccessToken()
    
    const headers: Record<string, string> = {}

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    return this.request<T>(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    })
  }
}

// Create singleton instance
export const apiClient = new ApiClient()

// Types for Jam Dinas
export interface JamDinas {
  id: number;
  nama: string;
  hari_kerja: number;
  menit: number;
  status: number;
  details?: JamDinasDetail[];
}

export interface JamDinasDetail {
  id: number;
  id_jamdinas: number;
  hari: 'senin' | 'selasa' | 'rabu' | 'kamis' | 'jumat' | 'sabtu';
  tipe: 'normal' | 'ramadhan';
  jam_masuk_mulai: string;
  jam_masuk_selesai: string;
  jam_pulang_mulai: string;
  jam_pulang_selesai: string;
}

export interface CreateJamDinasDto {
  nama: string;
  hari_kerja: number;
  menit: number;
  status?: number;
}

export interface UpdateJamDinasDto {
  nama?: string;
  hari_kerja?: number;
  menit?: number;
  status?: number;
}

export interface CreateJamDinasDetailDto {
  id_jamdinas: number;
  hari: 'senin' | 'selasa' | 'rabu' | 'kamis' | 'jumat' | 'sabtu';
  tipe?: 'normal' | 'ramadhan';
  jam_masuk_mulai: string;
  jam_masuk_selesai: string;
  jam_pulang_mulai: string;
  jam_pulang_selesai: string;
}

// Admin Service for managing Jam Dinas
export class AdminService {
  static async getAllJamDinas(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<JamDinas>> {
    return apiClient.get('/superadmin/jam-dinas', params);
  }

  static async getJamDinasById(id: number): Promise<{ data: JamDinas }> {
    return apiClient.get(`/superadmin/jam-dinas/${id}`);
  }

  static async createJamDinas(data: CreateJamDinasDto): Promise<{ data: JamDinas }> {
    return apiClient.post('/superadmin/jam-dinas', data);
  }

  static async updateJamDinas(id: number, data: UpdateJamDinasDto): Promise<{ data: JamDinas }> {
    return apiClient.put(`/superadmin/jam-dinas/${id}`, data);
  }

  static async deleteJamDinas(id: number): Promise<void> {
    return apiClient.delete(`/superadmin/jam-dinas/${id}`);
  }

  static async createJamDinasDetail(data: CreateJamDinasDetailDto): Promise<{ data: JamDinasDetail }> {
    return apiClient.post('/superadmin/jam-dinas-detail', data);
  }

  // Update jam dinas detail
  static async updateJamDinasDetail(id: number, data: {
    hari?: string;
    tipe?: string;
    jam_masuk_mulai?: string;
    jam_masuk_selesai?: string;
    jam_pulang_mulai?: string;
    jam_pulang_selesai?: string;
  }): Promise<{ data: JamDinasDetail }> {
    return apiClient.put(`/superadmin/jam-dinas-details/${id}`, data);
  }

  // Delete jam dinas detail
  static async deleteJamDinasDetail(id: number): Promise<void> {
    return apiClient.delete(`/superadmin/jam-dinas-details/${id}`);
  }

  static async getJamDinasForOrganization(params?: {
    id_skpd?: string;
    id_satker?: string;
    id_bidang?: string;
    page?: number;
    limit?: number;
  }): Promise<{ 
    success: boolean;
      data: Array<{
        dinset_id: number;
        dinset_nama: string;
        id_skpd: string;
        id_satker: string;
        id_bidang: string | null;
        id_jamdinas: number;
        status: number;
        createdAt: string;
        updatedAt: string;
        jamDinas: {
          id: number;
          nama: string;
          hari_kerja: number;
          menit: number;
          status: number;
          createdAt: string;
          updatedAt: string;
        };
      }>;
      pagination: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        itemsPerPage: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
      };
  }> {
    return apiClient.get('/superadmin/jam-dinas/organization', params);
  }

  // Get organization assignment by ID
  static async getOrganizationAssignmentById(id: number) {
    return apiClient.get(`/superadmin/jam-dinas/organization/${id}`);
  }

  // Create organization assignment
  static async createOrganizationAssignment(data: {
    dinset_nama: string;
    id_skpd: string;
    id_satker?: string;
    id_bidang?: string;
    id_jamdinas: number;
    status?: number;
  }) {
    return apiClient.post('/superadmin/jam-dinas/organization', data);
  }

  // Update organization assignment
  static async updateOrganizationAssignment(id: number, data: {
    dinset_nama?: string;
    id_skpd?: string;
    id_satker?: string;
    id_bidang?: string;
    id_jamdinas?: number;
    status?: number;
  }) {
    return apiClient.put(`/superadmin/jam-dinas/organization/${id}`, data);
  }

  // Delete organization assignment
  static async deleteOrganizationAssignment(id: number) {
    return apiClient.delete(`/superadmin/jam-dinas/organization/${id}`);
  }
}

export class AuthService {
  static async login(credentials: { username: string; password: string }) {
    // Call backend API directly from client-side
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(errorData.error || 'Login failed', response.status)
    }

    const data = await response.json()
    
    // Save tokens and user data
    tokenManager.setTokens(data.accessToken, data.refreshToken)
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    
    return data
  }

  static async refreshToken() {
    try {
      const refreshToken = tokenManager.getRefreshToken()
      if (!refreshToken) {
        throw new ApiError('No refresh token available', 401, 'NO_REFRESH_TOKEN')
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new ApiError(
          errorData.error || 'Token refresh failed', 
          response.status,
          errorData.code
        )
      }

      const data = await response.json()
      tokenManager.setTokens(data.accessToken, data.refreshToken)
      return data
    } catch (error) {
      tokenManager.clearTokens()
      throw error
    }
  }

  static logout() {
    tokenManager.clearTokens()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }

  static getCurrentUser() {
    if (typeof window === 'undefined') return null
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  }

  static isAuthenticated(): boolean {
    const token = tokenManager.getAccessToken()
    console.log('AuthService.isAuthenticated: token =', token ? 'exists' : 'null')
    return !!token
  }
}

// API Service Classes
export class LocationService {
  static async getLocations(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/lokasi', { page, limit })
  }
  static async getLocation(id: number) {
    return apiClient.get<ApiResponse<any>>(`/superadmin/lokasi/${id}`)
  }
  static async createLocation(data: any) {
    return apiClient.post<ApiResponse<any>>('/superadmin/lokasi', data)
  }
  static async updateLocation(id: number, data: Partial<any>) {
    return apiClient.patch<ApiResponse<any>>(`/superadmin/lokasi/${id}`, data)
  }
  static async deleteLocation(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/superadmin/lokasi/${id}`)
  }
  static async searchLocations(query: string, page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/lokasi/search', { query, page, limit })
  }
}

export class UserService {
  // Get all users with pagination
  static async getUsers(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/users', { page, limit })
  }

  // Get user by ID
  static async getUser(id: number) {
    return apiClient.get<ApiResponse<any>>(`/superadmin/users/${id}`)
  }

  // Create new user
  static async createUser(data: {
    username: string
    email: string
    password: string
    level: string
    status: number
  }) {
    return apiClient.post<ApiResponse<any>>('/superadmin/users', data)
  }

  // Update user
  static async updateUser(id: number, data: Partial<any>) {
    return apiClient.put<ApiResponse<any>>(`/superadmin/users/${id}`, data)
  }

  // Delete user
  static async deleteUser(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/superadmin/users/${id}`)
  }

  // Search users
  static async searchUsers(query: string) {
    return apiClient.get<any[]>(`/superadmin/users/search?query=${encodeURIComponent(query)}`)
  }
}

export class UserLocationService {
  // Add multiple locations to a user (admin)
  static async addMultipleUserLokasi(userId: number, lokasi_ids: number[]) {
    return apiClient.post<ApiResponse<any>>(`/superadmin/users/${userId}/lokasi`, { lokasi_ids })
  }

  // Remove user from a location
  static async removeUserLokasi(userId: number, lokasiId: number) {
    return apiClient.delete<ApiResponse<any>>(`/superadmin/users/${userId}/${lokasiId}`)
  }

  // Get users for a specific location
  static async getLocationUsers(locationId: number) {
    return apiClient.get<ApiResponse<any[]>>(`/superadmin/skpd-lokasi/lokasi/${locationId}`)
  }

  // Get locations for a specific user
  static async getUserLocations(userId: number) {
    return apiClient.get<ApiResponse<any[]>>(`/user-lokasi/user/${userId}`)
  }

  // Add user to location (legacy, single)
  static async addUserToLocation(data: { user_id: number; lokasi_id: number }) {
    return apiClient.post<ApiResponse<any>>('/user-lokasi', data)
  }
}

export class AttendanceService {
  // Get attendance records
  static async getAttendance(params?: {
    page?: number
    limit?: number
    locationId?: number
    userId?: number
    date?: string
  }) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/kehadiran', params)
  }

  // Get attendance by ID
  static async getAttendanceById(id: number) {
    return apiClient.get<ApiResponse<any>>(`/superadmin/kehadiran/${id}`)
  }

  // Create attendance record
  static async createAttendance(data: any) {
    return apiClient.post<ApiResponse<any>>('/superadmin/kehadiran', data)
  }

  // Update attendance record
  static async updateAttendance(id: number, data: Partial<any>) {
    return apiClient.put<ApiResponse<any>>(`/superadmin/kehadiran/${id}`, data)
  }
}

export class SkpdService {
  // Get all SKPD with pagination
  static async getSkpd(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/skpd', { page, limit })
  }

  // Get SKPD by status with pagination
  static async getSkpdByStatus(status: string, page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/skpd/status', { status, page, limit })
  }

  // Get SKPD by ID
  static async getSkpdById(id: string) {
    return apiClient.get<ApiResponse<any>>(`/superadmin/skpd/${id}`)
  }

  // Search SKPD
  static async searchSkpd(query: string, page: number = 1, limit: number = 10) {
    return apiClient.get<{data: any[], searchQuery: string}>('/superadmin/skpd/search', { query, page, limit })
  }
}

export class SatkerService {
  // Search Satker dalam SKPD tertentu
  static async searchSatkerInSkpd(kdskpd: string, query: string) {
    return apiClient.get<{data: any[], searchQuery: string}>(`/superadmin/skpd/${kdskpd}/satker/search`, { query })
  }
}

export class BidangService {
  // Search Bidang dalam Satker tertentu
  static async searchBidangInSatker(kdskpd: string, kdsatker: string, query: string) {
    return apiClient.get<{data: any[], searchQuery: string}>(`/superadmin/skpd/${kdskpd}/satker/${kdsatker}/bidang/search`, { query })
  }
}

export class KegiatanService {
  // Get all kegiatan with pagination
  static async getAll(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/superadmin/kegiatan', { page, limit })
  }

  // Get kegiatan by ID
  static async getById(id: number) {
    return apiClient.get<ApiResponse<any>>(`/superadmin/kegiatan/${id}`)
  }

  // Create new kegiatan
  static async create(data: {
    tanggal_kegiatan: string
    jenis_kegiatan: string
    keterangan: string
  }) {
    return apiClient.post<ApiResponse<any>>('/superadmin/kegiatan', data)
  }

  // Update kegiatan
  static async update(id: number, data: {
    tanggal_kegiatan?: string
    jenis_kegiatan?: string
    keterangan?: string
  }) {
    return apiClient.put<ApiResponse<any>>(`/superadmin/kegiatan/${id}`, data)
  }

  // Delete kegiatan
  static async delete(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/superadmin/kegiatan/${id}`)
  }

  // Add lokasi to kegiatan
  static async addLokasiToKegiatan(id_kegiatan: number, data: {
    lokasi_id: number
    kdskpd_list: string[]
  }) {
    return apiClient.post<ApiResponse<any>>(`/superadmin/jadwal-kegiatan/${id_kegiatan}/lokasi`, data)
  }

  // Remove lokasi from kegiatan
  static async removeLokasiFromKegiatan(id_kegiatan: number, lokasi_id: number) {
    return apiClient.delete<ApiResponse<any>>(`/superadmin/jadwal-kegiatan/${id_kegiatan}/lokasi/${lokasi_id}`)
  }

  // Mendapatkan lokasi untuk kegiatan tertentu
  static async getLokasiByKegiatanId(idKegiatan: number): Promise<any> {
    return apiClient.get(`/superadmin/jadwal-kegiatan-lokasi-skpd/${idKegiatan}/lokasi`)
  }
}

export class DashboardService {
  static async getOverview() {
    return apiClient.get<{data: any}>('/superadmin/dashboard/overview')
  }

  static async getWeeklyStats() {
    return apiClient.get<{data: any[]}>('/superadmin/dashboard/weekly-stats')
  }

  static async getTopUsers() {
    return apiClient.get<{data: any[]}>('/superadmin/dashboard/top-users')
  }

  static async getLocationStats() {
    return apiClient.get<{data: any[]}>('/superadmin/dashboard/location-stats')
  }

  static async getRealtimeStats() {
    return apiClient.get<{data: any}>('/superadmin/dashboard/realtime')
  }
}

export class SettingsService {
  // Get jam kerja settings
  static async getJamKerja() {
    return apiClient.get<ApiResponse<any>>('/superadmin/setjam')
  }

  // Update jam kerja settings
  static async updateJamKerja(data: {
    jam_checkin: string
    jam_checkout: string
  }) {
    return apiClient.put<ApiResponse<any>>('/superadmin/setjam', data)
  }

  // Get current schedule type
  static async getTipeJadwal() {
    return apiClient.get<ApiResponse<{
      tipe: 'normal' | 'ramadhan'
      updated_at: string
    }>>('/superadmin/system-settings/tipe-jadwal')
  }

  // Update schedule type
  static async updateTipeJadwal(tipe: 'normal' | 'ramadhan') {
    return apiClient.put<ApiResponse<{
      tipe: 'normal' | 'ramadhan'
      updated_at: string
    }>>('/superadmin/system-settings/tipe-jadwal', { tipe })
  }
}

export class DeviceResetService {
  // Get all reset requests
  static async getResetRequests(params?: {
    status?: string
    page?: number
    limit?: number
  }) {
    return apiClient.get<{
      data: Array<{
        id: number
        user_id: number
        reason: string
        status: 'pending' | 'approved' | 'rejected'
        admin_response: string | null
        approved_by: number | null
        approved_at: string | null
        created_at: string
        updated_at: string
        user: {
          id: number
          username: string
          email: string | null
          level: string
          id_opd: number | null
          id_upt: number | null
          nama: string
          nip: string
          kdskpd: string
          kdsatker: string
          bidangf: string
          kdpangkat: string
          jenis_jabatan: string
          kdjenkel: number
          tempatlhr: string
          tgllhr: string
          agama: number
          alamat: string
          notelp: string
          noktp: string
          foto: string
          jenis_pegawai: string
          status_aktif: string
          skpd: {
            kdskpd: string
            nmskpd: string
            status_skpd: string
          }
          satker: {
            kdsatker: string
            nmsatker: string
          }
          bidang: {
            bidangf: string
            nmbidang: string
          }
        }
        admin: {
          id: number
          username: string
          email: string | null
        } | null
      }>
      pagination: {
        total: number
        page: number
        limit: number
        totalPages: number
      }
    }>('/admin/device-reset/requests', params)
  }

  // Update reset request status
  static async updateResetRequestStatus(id: number, data: {
    status: 'approved' | 'rejected'
    admin_response?: string
  }) {
    return apiClient.put<{
      message: string
      data: {
        id: number
        status: string
        admin_response: string | null
        approved_at: string | null
      }
    }>(`/admin/device-reset/requests/${id}`, data)
  }
}

// Admin OPD/UPT Services (Level 2 & 3) - menggunakan /admin/
export class AdminLocationService {
  static async getLocations(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/lokasi', { page, limit })
  }
  static async getLocation(id: number) {
    return apiClient.get<ApiResponse<any>>(`/admin/lokasi/${id}`)
  }
  static async createLocation(data: any) {
    return apiClient.post<ApiResponse<any>>('/admin/lokasi', data)
  }
  static async updateLocation(id: number, data: Partial<any>) {
    return apiClient.patch<ApiResponse<any>>(`/admin/lokasi/${id}`, data)
  }
  static async deleteLocation(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/admin/lokasi/${id}`)
  }
  static async searchLocations(query: string, page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/lokasi/search', { query, page, limit })
  }
}

export class AdminUserService {
  // Get all users with pagination
  static async getUsers(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/users', { page, limit })
  }

  // Get user by ID
  static async getUser(id: number) {
    return apiClient.get<ApiResponse<any>>(`/admin/users/${id}`)
  }

  // Create new user
  static async createUser(data: {
    username: string
    email: string
    password: string
    level: string
    status: number
  }) {
    return apiClient.post<ApiResponse<any>>('/admin/users', data)
  }

  // Update user
  static async updateUser(id: number, data: Partial<any>) {
    return apiClient.put<ApiResponse<any>>(`/admin/users/${id}`, data)
  }

  // Delete user
  static async deleteUser(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/admin/users/${id}`)
  }

  // Search users
  static async searchUsers(query: string) {
    return apiClient.get<any[]>(`/admin/users/search?query=${encodeURIComponent(query)}`)
  }
}

export class AdminUserLocationService {
  // Add multiple locations to a user (admin)
  static async addMultipleUserLokasi(userId: number, lokasi_ids: number[]) {
    return apiClient.post<ApiResponse<any>>(`/admin/users/${userId}/lokasi`, { lokasi_ids })
  }

  // Remove user from a location
  static async removeUserLokasi(userId: number, lokasiId: number) {
    return apiClient.delete<ApiResponse<any>>(`/admin/users/${userId}/${lokasiId}`)
  }

  // Get users for a specific location
  static async getLocationUsers(locationId: number) {
    return apiClient.get<ApiResponse<any[]>>(`/admin/skpd-lokasi/lokasi/${locationId}`)
  }

  // Get locations for a specific user
  static async getUserLocations(userId: number) {
    return apiClient.get<ApiResponse<any[]>>(`/admin/user-lokasi/user/${userId}`)
  }

  // Add user to location (legacy, single)
  static async addUserToLocation(data: { user_id: number; lokasi_id: number }) {
    return apiClient.post<ApiResponse<any>>('/admin/user-lokasi', data)
  }
}

export class AdminAttendanceService {
  // Get attendance records
  static async getAttendance(params?: {
    page?: number
    limit?: number
    locationId?: number
    userId?: number
    date?: string
  }) {
    return apiClient.get<PaginatedResponse<any>>('/admin/kehadiran', params)
  }

  // Get attendance by ID
  static async getAttendanceById(id: number) {
    return apiClient.get<ApiResponse<any>>(`/admin/kehadiran/${id}`)
  }

  // Create attendance record
  static async createAttendance(data: any) {
    return apiClient.post<ApiResponse<any>>('/admin/kehadiran', data)
  }

  // Update attendance record
  static async updateAttendance(id: number, data: Partial<any>) {
    return apiClient.put<ApiResponse<any>>(`/admin/kehadiran/${id}`, data)
  }
}

export class AdminSkpdService {
  // Get all SKPD with pagination
  static async getSkpd(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/skpd', { page, limit })
  }

  // Get SKPD by status with pagination
  static async getSkpdByStatus(status: string, page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/skpd/status', { status, page, limit })
  }

  // Get SKPD by ID
  static async getSkpdById(id: string) {
    return apiClient.get<ApiResponse<any>>(`/admin/skpd/${id}`)
  }

  // Search SKPD
  static async searchSkpd(query: string, page: number = 1, limit: number = 10) {
    return apiClient.get<{data: any[], searchQuery: string}>('/admin/skpd/search', { query, page, limit })
  }
}

export class AdminSatkerService {
  // Search Satker dalam SKPD tertentu
  static async searchSatkerInSkpd(kdskpd: string, query: string) {
    return apiClient.get<{data: any[], searchQuery: string}>(`/admin/skpd/${kdskpd}/satker/search`, { query })
  }
}

export class AdminBidangService {
  // Search Bidang dalam Satker tertentu
  static async searchBidangInSatker(kdskpd: string, kdsatker: string, query: string) {
    return apiClient.get<{data: any[], searchQuery: string}>(`/admin/skpd/${kdskpd}/satker/${kdsatker}/bidang/search`, { query })
  }
}

export class AdminKegiatanService {
  // Get all kegiatan with pagination
  static async getAll(page: number = 1, limit: number = 10) {
    return apiClient.get<PaginatedResponse<any>>('/admin/kegiatan', { page, limit })
  }

  // Get kegiatan by ID
  static async getById(id: number) {
    return apiClient.get<ApiResponse<any>>(`/admin/kegiatan/${id}`)
  }

  // Create new kegiatan
  static async create(data: {
    tanggal_kegiatan: string
    jenis_kegiatan: string
    keterangan: string
  }) {
    return apiClient.post<ApiResponse<any>>('/admin/kegiatan', data)
  }

  // Update kegiatan
  static async update(id: number, data: {
    tanggal_kegiatan?: string
    jenis_kegiatan?: string
    keterangan?: string
  }) {
    return apiClient.put<ApiResponse<any>>(`/admin/kegiatan/${id}`, data)
  }

  // Delete kegiatan
  static async delete(id: number) {
    return apiClient.delete<ApiResponse<any>>(`/admin/kegiatan/${id}`)
  }

  // Add lokasi to kegiatan
  static async addLokasiToKegiatan(id_kegiatan: number, data: {
    lokasi_id: number
    kdskpd_list: string[]
  }) {
    return apiClient.post<ApiResponse<any>>(`/admin/jadwal-kegiatan/${id_kegiatan}/lokasi`, data)
  }

  // Remove lokasi from kegiatan
  static async removeLokasiFromKegiatan(id_kegiatan: number, lokasi_id: number) {
    return apiClient.delete<ApiResponse<any>>(`/admin/jadwal-kegiatan/${id_kegiatan}/lokasi/${lokasi_id}`)
  }

  // Mendapatkan lokasi untuk kegiatan tertentu
  static async getLokasiByKegiatanId(idKegiatan: number): Promise<any> {
    return apiClient.get(`/admin/jadwal-kegiatan-lokasi-skpd/${idKegiatan}/lokasi`)
  }
}

export class AdminDashboardService {
  static async getOverview() {
    return apiClient.get<{data: any}>('/admin/dashboard/overview')
  }

  static async getWeeklyStats() {
    return apiClient.get<{data: any[]}>('/admin/dashboard/weekly-stats')
  }

  static async getTopUsers() {
    return apiClient.get<{data: any[]}>('/admin/dashboard/top-users')
  }

  static async getLocationStats() {
    return apiClient.get<{data: any[]}>('/admin/dashboard/location-stats')
  }

  static async getRealtimeStats() {
    return apiClient.get<{data: any}>('/admin/dashboard/realtime')
  }
}

export class AdminSettingsService {
  // Get jam kerja settings
  static async getJamKerja() {
    return apiClient.get<ApiResponse<any>>('/admin/setjam')
  }

  // Update jam kerja settings
  static async updateJamKerja(data: {
    jam_checkin: string
    jam_checkout: string
  }) {
    return apiClient.put<ApiResponse<any>>('/admin/setjam', data)
  }

  // Get current schedule type
  static async getTipeJadwal() {
    return apiClient.get<ApiResponse<{
      tipe: 'normal' | 'ramadhan'
      updated_at: string
    }>>('/admin/system-settings/tipe-jadwal')
  }

  // Update schedule type
  static async updateTipeJadwal(tipe: 'normal' | 'ramadhan') {
    return apiClient.put<ApiResponse<{
      tipe: 'normal' | 'ramadhan'
      updated_at: string
    }>>('/admin/system-settings/tipe-jadwal', { tipe })
  }
}

// Service Helper - memilih service berdasarkan level user
export const getServiceByLevel = () => {
  const user = AuthService.getCurrentUser()
  const isLevel1 = user?.level === "1"
  
  return {
    // Location Services
    LocationService: isLevel1 ? LocationService : AdminLocationService,
    
    // User Services  
    UserService: isLevel1 ? UserService : AdminUserService,
    
    // User Location Services
    UserLocationService: isLevel1 ? UserLocationService : AdminUserLocationService,
    
    // Attendance Services
    AttendanceService: isLevel1 ? AttendanceService : AdminAttendanceService,
    
    // SKPD Services
    SkpdService: isLevel1 ? SkpdService : AdminSkpdService,
    
    // Satker Services
    SatkerService: isLevel1 ? SatkerService : AdminSatkerService,
    
    // Bidang Services
    BidangService: isLevel1 ? BidangService : AdminBidangService,
    
    // Kegiatan Services
    KegiatanService: isLevel1 ? KegiatanService : AdminKegiatanService,
    
    // Dashboard Services
    DashboardService: isLevel1 ? DashboardService : AdminDashboardService,
    
    // Settings Services
    SettingsService: isLevel1 ? SettingsService : AdminSettingsService,
    
    // Device Reset Services (hanya untuk admin OPD/UPT)
    DeviceResetService: DeviceResetService,
  }
}

// Utility functions
export const handleApiError = (error: unknown): string => {
  if (error instanceof ApiError) {
    // Handle specific token errors
    if (error.code === 'TOKEN_EXPIRED') {
      console.log('Token expired error detected, attempting refresh...')
      // Try to refresh token automatically
      AuthService.refreshToken().catch(() => {
        // If refresh fails, redirect to login
        tokenManager.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
      })
      return 'Session expired. Please wait while we refresh your session...'
    }
    return error.message
  }
  
  if (error instanceof Error) {
    return error.message
  }
  
  return 'An unexpected error occurred'
}

// Global error handler for API calls
export const handleTokenError = async (error: unknown): Promise<boolean> => {
  if (error instanceof ApiError && error.code === 'TOKEN_EXPIRED') {
    try {
      console.log('Attempting to refresh token due to TOKEN_EXPIRED error...')
      await AuthService.refreshToken()
      console.log('Token refreshed successfully')
      return true
    } catch (refreshError) {
      console.log('Token refresh failed, redirecting to login')
      tokenManager.clearTokens()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      return false
    }
  }
  return false
}

// Hook for API calls with loading and error states
export const useApiCall = <T, P extends any[]>(
  apiFunction: (...args: P) => Promise<T>
) => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (...args: P) => {
    try {
      setLoading(true)
      setError(null)
      const result = await apiFunction(...args)
      setData(result)
      return result
    } catch (err) {
      // Handle token errors automatically
      const tokenRefreshed = await handleTokenError(err)
      if (tokenRefreshed) {
        // Retry the request after token refresh
        try {
          const result = await apiFunction(...args)
          setData(result)
          return result
        } catch (retryErr) {
          const errorMessage = handleApiError(retryErr)
          setError(errorMessage)
          throw retryErr
        }
      } else {
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        throw err
      }
    } finally {
      setLoading(false)
    }
  }, [apiFunction])

  return {
    data,
    loading,
    error,
    execute,
    setData,
    setError,
  }
} 