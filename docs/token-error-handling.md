# Token Error Handling & Refresh Token Implementation

## Overview

Sistem ini menangani error `TOKEN_EXPIRED` secara otomatis dengan melakukan refresh token dan retry request. Implementasi ini mencakup:

1. **Automatic Token Refresh** - Ketika access token expired, sistem akan otomatis mencoba refresh token
2. **Request Retry** - Setelah token berhasil di-refresh, request akan diulang dengan token yang baru
3. **Error Boundary** - Menangani error di level komponen
4. **Custom Hooks** - Hook untuk menangani error token di komponen

## Komponen Utama

### 1. API Client (`lib/api-client.ts`)

#### Token Management
```typescript
export const tokenManager = {
  getAccessToken: (): string | null
  getRefreshToken: (): string | null
  setTokens: (accessToken: string, refreshToken: string) => void
  clearTokens: () => void
}
```

#### Automatic Token Refresh
API client secara otomatis menangani error 401 dengan:
1. Mendeteksi error `TOKEN_EXPIRED`
2. Memanggil endpoint `/auth/refresh-token`
3. Menyimpan token baru
4. Retry request dengan token yang baru

#### Error Handling Functions
```typescript
// Handle API errors dengan token refresh otomatis
export const handleApiError = (error: unknown): string

// Handle token error secara eksplisit
export const handleTokenError = async (error: unknown): Promise<boolean>
```

### 2. Token Error Boundary (`components/token-error-boundary.tsx`)

Error boundary khusus untuk menangani error token di level komponen:

```tsx
import { TokenErrorBoundary } from '@/components/token-error-boundary'

function App() {
  return (
    <TokenErrorBoundary>
      <YourComponent />
    </TokenErrorBoundary>
  )
}
```

### 3. Custom Hook (`hooks/use-token-error-handler.ts`)

Hook untuk menangani error token di komponen:

```typescript
import { useTokenErrorHandler } from '@/hooks/use-token-error-handler'

function MyComponent() {
  const { executeWithTokenRetry, handleError } = useTokenErrorHandler()
  
  const fetchData = async () => {
    try {
      // Otomatis handle token refresh jika diperlukan
      const result = await executeWithTokenRetry(async () => {
        return await SomeService.getData()
      })
      
      setData(result)
    } catch (error) {
      // Handle error lainnya
      setError(error.message)
    }
  }
}
```

## Cara Penggunaan

### 1. Menggunakan API Client Langsung

```typescript
import { DashboardService } from '@/lib/api-client'

// API client sudah menangani token refresh otomatis
const data = await DashboardService.getOverview()
```

### 2. Menggunakan useApiCall Hook

```typescript
import { useApiCall, DashboardService } from '@/lib/api-client'

function MyComponent() {
  const { data, loading, error, execute } = useApiCall(DashboardService.getOverview)
  
  useEffect(() => {
    execute()
  }, [])
  
  // Hook ini sudah menangani token refresh otomatis
}
```

### 3. Menggunakan Custom Hook

```typescript
import { useTokenErrorHandler } from '@/hooks/use-token-error-handler'
import { DashboardService } from '@/lib/api-client'

function MyComponent() {
  const { executeWithTokenRetry } = useTokenErrorHandler()
  
  const fetchData = async () => {
    try {
      const result = await executeWithTokenRetry(async () => {
        return await DashboardService.getOverview()
      })
      setData(result)
    } catch (error) {
      console.error('Error:', error)
    }
  }
}
```

### 4. Manual Error Handling

```typescript
import { handleTokenError, ApiError } from '@/lib/api-client'

try {
  const data = await SomeService.getData()
} catch (error) {
  if (error instanceof ApiError && error.code === 'TOKEN_EXPIRED') {
    const refreshed = await handleTokenError(error)
    if (refreshed) {
      // Token berhasil di-refresh, bisa retry request
      const data = await SomeService.getData()
    }
  }
}
```

## Flow Error Handling

1. **API Request** → Access token expired (401)
2. **Detect Error** → Error code `TOKEN_EXPIRED`
3. **Refresh Token** → Call `/auth/refresh-token` endpoint
4. **Update Tokens** → Simpan access token dan refresh token baru
5. **Retry Request** → Ulangi request dengan token yang baru
6. **Success** → Return data atau redirect ke login jika refresh gagal

## Error Codes

- `TOKEN_EXPIRED` - Access token tidak valid atau sudah kadaluarsa
- `NO_REFRESH_TOKEN` - Tidak ada refresh token yang tersedia
- `REFRESH_FAILED` - Gagal melakukan refresh token

## Konfigurasi

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Endpoints
- Login: `POST /auth/login`
- Refresh Token: `POST /auth/refresh-token`

## Testing

Untuk test implementasi ini:

1. Login ke aplikasi
2. Tunggu access token expired (atau manual expire di backend)
3. Lakukan API call
4. Sistem akan otomatis refresh token dan retry request
5. Jika refresh gagal, user akan di-redirect ke halaman login

## Troubleshooting

### Token tidak ter-refresh
- Pastikan refresh token masih valid
- Check endpoint `/auth/refresh-token` berfungsi dengan baik
- Pastikan response format sesuai dengan yang diharapkan

### Infinite loop
- Pastikan tidak ada recursive call yang menyebabkan infinite loop
- Check error handling di komponen tidak memanggil API yang sama berulang kali

### Redirect ke login tidak berfungsi
- Pastikan `window.location.href` bisa diakses
- Check apakah ada interceptor lain yang menghalangi redirect

