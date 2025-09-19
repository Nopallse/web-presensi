# API Client Documentation

## Overview

API Client adalah implementasi terpusat untuk menangani semua komunikasi dengan backend API. Dibuat dengan TypeScript dan mengikuti best practices untuk error handling, type safety, dan reusability.

## Fitur Utama

### 1. Centralized API Client
- Singleton pattern untuk konsistensi
- Base URL configuration
- Default headers (Content-Type: application/json)
- Error handling yang terpusat

### 2. Type Safety
- Interface untuk response types
- Generic types untuk flexibility
- Custom error class (ApiError)

### 3. Service Classes
- LocationService - untuk operasi lokasi
- UserService - untuk operasi user
- UserLocationService - untuk relasi user-lokasi
- AttendanceService - untuk operasi presensi

### 4. Custom Hook (useApiCall)
- Loading state management
- Error state management
- Reusable untuk semua API calls

## Struktur File

```
lib/
├── api-client.ts          # Main API client implementation
└── types/                 # Type definitions (optional)
    ├── location.ts
    ├── user.ts
    └── attendance.ts
```

## Penggunaan

### 1. Basic Usage

```typescript
import { LocationService, useApiCall, handleApiError } from '@/lib/api-client'

// Menggunakan service class langsung
const locations = await LocationService.getLocations(1, 10)

// Menggunakan custom hook
const { execute: fetchLocations, loading, error, data } = useApiCall(LocationService.getLocations)

// Execute API call
await fetchLocations(1, 10)
```

### 2. Error Handling

```typescript
try {
  const result = await LocationService.createLocation(locationData)
  toast.success('Lokasi berhasil dibuat')
} catch (error) {
  const errorMessage = handleApiError(error)
  toast.error(errorMessage)
}
```

### 3. Loading States

```typescript
const { execute: createLocation, loading: isCreating } = useApiCall(LocationService.createLocation)

return (
  <Button disabled={isCreating}>
    {isCreating ? 'Menyimpan...' : 'Simpan'}
  </Button>
)
```

## Service Methods

### LocationService

```typescript
// Get all locations with pagination
LocationService.getLocations(page: number, limit: number)

// Get location by ID
LocationService.getLocation(id: number)

// Create new location
LocationService.createLocation(data: LocationData)

// Update location
LocationService.updateLocation(id: number, data: Partial<LocationData>)

// Delete location
LocationService.deleteLocation(id: number)

// Search locations
LocationService.searchLocations(query: string)
```

### UserService

```typescript
// Get all users with pagination
UserService.getUsers(page: number, limit: number)

// Get user by ID
UserService.getUser(id: number)

// Create new user
UserService.createUser(data: UserData)

// Update user
UserService.updateUser(id: number, data: Partial<UserData>)

// Delete user
UserService.deleteUser(id: number)

// Search users
UserService.searchUsers(query: string)
```

### UserLocationService

```typescript
// Get users for a specific location
UserLocationService.getLocationUsers(locationId: number)

// Get locations for a specific user
UserLocationService.getUserLocations(userId: number)

// Add user to location
UserLocationService.addUserToLocation(data: { user_id: number, lokasi_id: number })

// Remove user from location
UserLocationService.removeUserFromLocation(userId: number, locationId: number)
```

### AttendanceService

```typescript
// Get attendance records
AttendanceService.getAttendance(params?: AttendanceParams)

// Get attendance by ID
AttendanceService.getAttendanceById(id: number)

// Create attendance record
AttendanceService.createAttendance(data: AttendanceData)

// Update attendance record
AttendanceService.updateAttendance(id: number, data: Partial<AttendanceData>)
```

## Response Types

### ApiResponse
```typescript
interface ApiResponse<T = any> {
  data: T
  message?: string
  status: number
  success: boolean
}
```

### PaginatedResponse
```typescript
interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}
```

## Error Handling

### ApiError Class
```typescript
class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
```

### Error Types
- Network errors (fetch failures)
- HTTP errors (4xx, 5xx responses)
- API errors (custom error messages from backend)
- Unexpected errors

## Best Practices

### 1. Environment Configuration
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
```

### 2. Type Safety
- Selalu gunakan TypeScript interfaces
- Gunakan generic types untuk flexibility
- Validasi response data

### 3. Error Handling
- Gunakan try-catch untuk semua API calls
- Handle different error types appropriately
- Provide user-friendly error messages

### 4. Loading States
- Gunakan loading states untuk UX yang lebih baik
- Disable buttons/form inputs saat loading
- Show loading indicators

### 5. Reusability
- Gunakan service classes untuk operasi yang sama
- Gunakan custom hooks untuk state management
- Avoid duplicate code

## Migration Guide

### Dari Direct Fetch

**Sebelum:**
```typescript
const response = await fetch(`${BASE_URL}/superadmin/lokasi`)
const data = await response.json()
```

**Sesudah:**
```typescript
const { data } = await LocationService.getLocations()
```

### Dari useState + useEffect

**Sebelum:**
```typescript
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)
const [data, setData] = useState(null)

useEffect(() => {
  setLoading(true)
  fetch('/api/data')
    .then(res => res.json())
    .then(data => setData(data))
    .catch(err => setError(err))
    .finally(() => setLoading(false))
}, [])
```

**Sesudah:**
```typescript
const { execute, loading, error, data } = useApiCall(DataService.getData)

useEffect(() => {
  execute()
}, [])
```

## Testing

### Unit Tests
```typescript
import { LocationService } from '@/lib/api-client'

describe('LocationService', () => {
  it('should fetch locations', async () => {
    const result = await LocationService.getLocations(1, 10)
    expect(result.data).toBeDefined()
    expect(result.pagination).toBeDefined()
  })
})
```

### Mock API Calls
```typescript
jest.mock('@/lib/api-client', () => ({
  LocationService: {
    getLocations: jest.fn().mockResolvedValue({
      data: mockLocations,
      pagination: mockPagination
    })
  }
}))
```

## Performance Considerations

1. **Singleton Pattern**: API client instance dibagikan di seluruh aplikasi
2. **Request Deduplication**: Gunakan React Query atau SWR untuk caching
3. **Error Boundaries**: Implement error boundaries untuk handle API errors
4. **Loading States**: Optimize UX dengan proper loading states

## Future Enhancements

1. **Request Interceptors**: Untuk authentication, logging, dll
2. **Response Caching**: Implement caching strategy
3. **Retry Logic**: Automatic retry untuk failed requests
4. **Request Cancellation**: Cancel ongoing requests
5. **Offline Support**: Handle offline scenarios
6. **Real-time Updates**: WebSocket integration 