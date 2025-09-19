# 📋 Dokumentasi Fitur Manajemen Kegiatan

## 📖 Overview

Fitur Manajemen Kegiatan memungkinkan admin untuk mengelola jadwal kegiatan dan aktivitas dalam sistem. Fitur ini mencakup CRUD (Create, Read, Update, Delete) untuk jadwal kegiatan dengan informasi tanggal, jenis kegiatan, dan keterangan detail.

## 🎯 Fitur Utama

### ✅ **1. Daftar Kegiatan**
- Menampilkan semua kegiatan dengan pagination
- Pencarian kegiatan berdasarkan keyword
- Filter dan sorting berdasarkan tanggal
- Informasi jumlah total kegiatan

### ✅ **2. Tambah Kegiatan Baru**
- Form input untuk tanggal kegiatan
- Input jenis kegiatan (Rapat, Pelatihan, Seminar, dll)
- Textarea untuk keterangan detail
- Validasi input dan tanggal duplikasi

### ✅ **3. Edit Kegiatan**
- Edit informasi kegiatan yang ada
- Update tanggal, jenis, dan keterangan
- Validasi perubahan tanggal

### ✅ **4. Hapus Kegiatan**
- Konfirmasi sebelum menghapus
- Soft delete untuk data integrity

### ✅ **5. Detail Kegiatan**
- Halaman detail lengkap kegiatan
- **Informasi Utama** - ID, tanggal, jenis, keterangan
- **Keterangan Lengkap** - Deskripsi detail dalam card terpisah
- **Lokasi Kegiatan** - Daftar lokasi yang terkait dengan kegiatan
- Edit langsung dari halaman detail

### ✅ **6. Manajemen Lokasi Kegiatan**
- Tambah lokasi ke kegiatan dengan pilihan SKPD
- **Search functionality** untuk lokasi dan SKPD
- Hapus lokasi dari kegiatan
- Tampilan daftar lokasi yang terkait dengan kegiatan
- Validasi lokasi dan SKPD yang dipilih

## 🗂️ Struktur File

```
app/kegiatan/
├── page.tsx                    # Halaman utama daftar kegiatan
├── loading.tsx                 # Loading state untuk list
└── [id]/
    ├── page.tsx               # Halaman detail kegiatan
    └── loading.tsx            # Loading state untuk detail
```

## 🔧 Komponen yang Digunakan

### **UI Components**
- `Card`, `CardHeader`, `CardContent` - Layout cards
- `Table`, `TableHeader`, `TableBody` - Tabel data
- `Dialog`, `DialogContent` - Modal forms
- `Input`, `Textarea`, `Label` - Form elements
- `Button`, `Badge` - Actions dan status
- `Pagination` - Navigasi halaman
- `DropdownMenu` - Action menu

### **Icons**
- `Calendar` - Icon kegiatan
- `Edit`, `Trash2` - Action icons
- `Search` - Search functionality
- `Plus` - Add new item

## 📊 Interface Data

### **Kegiatan Interface**
```typescript
interface Kegiatan {
  id_kegiatan: number
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
  createdAt?: string
  updatedAt?: string
}
```

### **Form Data Interface**
```typescript
interface KegiatanFormData {
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
}
```

### **API Endpoints**

#### **Kegiatan Management**
- `GET /superadmin/jadwal-kegiatan` - Mendapatkan semua kegiatan
- `GET /superadmin/jadwal-kegiatan/:id_kegiatan` - Mendapatkan detail kegiatan
- `POST /superadmin/jadwal-kegiatan` - Membuat kegiatan baru
- `PUT /superadmin/jadwal-kegiatan/:id_kegiatan` - Mengupdate kegiatan
- `DELETE /superadmin/jadwal-kegiatan/:id_kegiatan` - Menghapus kegiatan

#### **Lokasi Kegiatan Management**
- `GET /superadmin/jadwal-kegiatan-lokasi-skpd/:id_kegiatan/lokasi` - Mendapatkan lokasi untuk kegiatan tertentu
- `POST /superadmin/jadwal-kegiatan-lokasi-skpd/:id_kegiatan/lokasi` - Menambah lokasi ke kegiatan
- `DELETE /superadmin/jadwal-kegiatan-lokasi-skpd/:id_kegiatan/lokasi/:lokasi_id` - Menghapus lokasi dari kegiatan

## 🎨 UI/UX Features

### **1. Badge Colors untuk Jenis Kegiatan**
- **Rapat**: Blue badge
- **Pelatihan**: Green badge  
- **Seminar**: Purple badge
- **Workshop**: Orange badge
- **Meeting**: Indigo badge
- **Default**: Gray badge

### **2. Date Formatting**
- Menggunakan `date-fns` dengan locale Indonesia
- Format: "dd MMMM yyyy" (contoh: "15 Juli 2025")

### **3. Responsive Design**
- Grid layout untuk detail page
- Mobile-friendly table design
- Responsive dialog forms

## 🔄 State Management

### **List Page State**
```typescript
const [kegiatanList, setKegiatanList] = useState<Kegiatan[]>([])
const [isLoading, setIsLoading] = useState(true)
const [error, setError] = useState<string | null>(null)
const [searchQuery, setSearchQuery] = useState("")
const [currentPage, setCurrentPage] = useState(1)
const [totalPages, setTotalPages] = useState(1)
const [totalItems, setTotalItems] = useState(0)
```

### **Detail Page State**
```typescript
const [kegiatanData, setKegiatanData] = useState<Kegiatan | null>(null)
const [isLoading, setIsLoading] = useState(true)
const [error, setError] = useState<string | null>(null)
const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
const [formData, setFormData] = useState<KegiatanFormData>({...})
```

## 🚀 API Service

### **KegiatanService Class**
```typescript
export class KegiatanService {
  static async getAll(page: number = 1, limit: number = 10)
  static async getById(id: number)
  static async create(data: KegiatanFormData)
  static async update(id: number, data: Partial<KegiatanFormData>)
  static async delete(id: number)
  static async addLokasiToKegiatan(id_kegiatan: number, data: { lokasi_id: number, kdskpd_list: string[] })
  static async removeLokasiFromKegiatan(id_kegiatan: number, lokasi_id: number)
}
```

## 📱 Navigation

### **Menu Sidebar**
- Icon: `Calendar`
- Path: `/kegiatan`
- Position: Setelah "Lokasi", sebelum "Presensi"

### **Breadcrumb Navigation**
- `/kegiatan` → Daftar Kegiatan
- `/kegiatan/[id]` → Detail Kegiatan

## ⚠️ Error Handling

### **1. API Error Handling**
- Network errors dengan retry mechanism
- Validation errors dengan user feedback
- Server errors dengan fallback UI

### **2. Form Validation**
- Required field validation
- Date format validation
- Duplicate date checking

### **3. User Feedback**
- Toast notifications untuk success/error
- Loading states untuk async operations
- Confirmation dialogs untuk destructive actions

## 🔧 Troubleshooting

### **Masalah Umum**

#### **1. Kegiatan tidak muncul di list**
- Periksa API endpoint `/superadmin/kegiatan`
- Pastikan response format sesuai interface
- Cek network tab untuk error

#### **2. Form tidak bisa submit**
- Periksa required fields
- Pastikan tanggal format YYYY-MM-DD
- Cek console untuk validation errors

#### **3. Detail page error 404**
- Pastikan ID kegiatan valid
- Periksa API endpoint `/superadmin/kegiatan/:id`
- Cek parameter routing

#### **4. Date formatting error**
- Pastikan `date-fns` terinstall
- Cek locale import `import { id } from "date-fns/locale"`
- Handle invalid date dengan try-catch

### **Debug Commands**
```bash
# Check if date-fns is installed
npm list date-fns

# Check API response
curl -X GET "http://localhost:3000/superadmin/kegiatan?page=1&limit=10"

# Test create kegiatan
curl -X POST "http://localhost:3000/superadmin/kegiatan" \
  -H "Content-Type: application/json" \
  -d '{"tanggal_kegiatan":"2025-07-15","jenis_kegiatan":"Rapat","keterangan":"Rapat koordinasi"}'
```

## 📈 Performance Optimization

### **1. Pagination**
- Server-side pagination untuk large datasets
- Limit default 10 items per page
- Lazy loading untuk table rows

### **2. Debounced Search**
- Search dengan delay 500ms
- Cancel previous requests
- Optimized API calls

### **3. Caching**
- React Query untuk data caching
- Memoized components
- Optimized re-renders

## 🔮 Future Enhancements

### **Planned Features**
- [ ] Calendar view untuk kegiatan
- [ ] Export kegiatan ke Excel/PDF
- [ ] Bulk operations (delete multiple)
- [ ] Advanced filtering (by date range, jenis)
- [ ] Notification system untuk upcoming events
- [ ] Integration dengan Google Calendar

### **Technical Improvements**
- [ ] Add unit tests
- [ ] Implement proper error boundaries
- [ ] Add accessibility features
- [ ] Optimize bundle size
- [ ] Add offline support

## 📝 Changelog

### **v1.0.0** (Current)
- ✅ Basic CRUD operations
- ✅ List view dengan pagination
- ✅ Detail page dengan edit functionality
- ✅ Form validation dan error handling
- ✅ Responsive design
- ✅ API integration dengan KegiatanService

---

**Dibuat oleh**: AI Assistant  
**Tanggal**: Juli 2025  
**Versi**: 1.0.0  
**Status**: ✅ Implemented & Ready 

### **API Services**
- **LocationService** - Untuk operasi lokasi (get, search, create, update, delete)
- **SkpdService** - Untuk operasi SKPD (get, search, getById)
- **KegiatanService** - Untuk operasi kegiatan dan lokasi kegiatan
- **Base URL**: `http://localhost:8000` (atau dari environment variable `NEXT_PUBLIC_API_URL`)
- **Authentication**: Menggunakan token dari localStorage
- **Error Handling**: Centralized error handling dengan toast notifications 

### **Search Functionality**
- **Lokasi Search** - Menggunakan `LocationService` dengan debounced input (300ms delay)
- **SKPD Search** - Menggunakan direct fetch dengan debounced input (300ms delay)
- **Real-time Results** - Hasil pencarian langsung muncul dengan loading states
- **Error Handling** - Toast notifications untuk error dan empty states 