"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/page-header"
import { toast } from "sonner"
import { ArrowLeft, Building2, Users, UserCheck, MapPin, CalendarClock, Search, Eye, X } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

// Definisi tipe untuk detail SKPD
interface SkpdDetail {
  KDSKPD: string
  NMSKPD: string
  StatusSKPD: string
  employee_count: number
  admin_count: number
  admins: Array<{
    id: number
    username: string
    email: string
    level: string
    status: string
    kategori: string
  }>
  lokasi_count: number
  lokasi_list: Array<{
    lokasi_id: number
    lat: number
    lng: number
    range: number
    ket: string
    status: boolean
  }>
}

// Definisi tipe untuk data karyawan
interface Employee {
  id: number
  username: string
  email: string
  auth_key: string
  password_reset_token: string | null
  level: string
  id_opd: number | null
  id_upt: number | null
  status: number
  device_id: string | null
  createdAt: number
  updatedAt: number
  nama: string | null
  nip: string | null
  kdskpd: string | null
  skpd: string | null
  status_skpd: string | null
  Lokasis: Array<{
    lokasi_id: number
    lat: number
    lng: number
    range: number
    id_skpd: number
    id_satker: number
    id_bidang: number | null
    ket: string
    status: boolean
  }>
}

// Definisi tipe untuk respons API karyawan
interface EmployeeApiResponse {
  data: Employee[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

// Definisi tipe untuk lokasi
interface Lokasi {
  lokasi_id: number
  lat: number
  lng: number
  range: number
  ket: string
  status: boolean
}

// Definisi tipe untuk respons API lokasi
interface LokasiApiResponse {
  data: Lokasi[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

// URL base API
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export default function SkpdDetailPage() {
  const params = useParams()
  const router = useRouter()
  const kdskpd = params.kdskpd as string
  
  const [skpdData, setSkpdData] = useState<SkpdDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [searchQuery, setSearchQuery] = useState("")
  
  // State untuk dialog add lokasi
  const [isAddLokasiDialogOpen, setIsAddLokasiDialogOpen] = useState(false)
  const [selectedLokasiId, setSelectedLokasiId] = useState<string>("")
  const [lokasiList, setLokasiList] = useState<Lokasi[]>([])
  const [isLoadingLokasi, setIsLoadingLokasi] = useState(false)
  const [isLokasiDropdownOpen, setIsLokasiDropdownOpen] = useState(false)
  const [lokasiSearchQuery, setLokasiSearchQuery] = useState("")

  // Fungsi untuk mengambil detail SKPD
  const fetchSkpdDetail = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/skpd/${kdskpd}`)
      if (!response.ok) {
        throw new Error("Gagal mengambil detail SKPD")
      }
      const data: SkpdDetail = await response.json()
      setSkpdData(data)
    } catch (error) {
      console.error("Error fetching SKPD detail:", error)
      toast.error("Gagal mengambil detail SKPD")
    } finally {
      setIsLoading(false)
    }
  }

  // Fungsi untuk mengambil data karyawan berdasarkan SKPD
  const fetchEmployees = async (page: number) => {
    setIsLoadingEmployees(true)
    try {
      let url = `${BASE_URL}/superadmin/users?page=${page}&limit=${itemsPerPage}&id_skpd=${kdskpd}`
      
      if (searchQuery.trim()) {
        url = `${BASE_URL}/superadmin/users/search?query=${encodeURIComponent(searchQuery)}&id_skpd=${kdskpd}`
      }
      
      console.log("Fetching employees with URL:", url)
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Gagal mengambil data karyawan")
      }
      const data: EmployeeApiResponse = await response.json()
      console.log("Employees response:", data)
      setEmployees(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.totalItems)
      setCurrentPage(data.pagination.currentPage)
      setItemsPerPage(data.pagination.itemsPerPage)
    } catch (error) {
      console.error("Error fetching employees:", error)
      toast.error("Gagal mengambil data karyawan")
    } finally {
      setIsLoadingEmployees(false)
    }
  }

  // Efek untuk mengambil data saat komponen dimuat
  useEffect(() => {
    if (kdskpd) {
      fetchSkpdDetail()
      fetchEmployees(1)
    }
  }, [kdskpd])

  // Fungsi untuk mengambil data lokasi
  const fetchLokasiList = async () => {
    setIsLoadingLokasi(true)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/lokasi?page=1&limit=100`)
      if (!response.ok) {
        throw new Error("Gagal mengambil data lokasi")
      }
      const data: LokasiApiResponse = await response.json()
      setLokasiList(data.data)
    } catch (error) {
      console.error("Error fetching lokasi:", error)
      toast.error("Gagal mengambil data lokasi")
    } finally {
      setIsLoadingLokasi(false)
    }
  }

  // Fungsi untuk search lokasi
  const searchLokasi = async (query: string) => {
    if (!query.trim()) {
      fetchLokasiList()
      return
    }

    setIsLoadingLokasi(true)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/lokasi/search?query=${encodeURIComponent(query)}`)
      if (!response.ok) {
        throw new Error("Gagal mencari lokasi")
      }
      const data = await response.json()
      setLokasiList(data.data || [])
    } catch (error) {
      console.error("Error searching lokasi:", error)
      toast.error("Gagal mencari lokasi")
    } finally {
      setIsLoadingLokasi(false)
    }
  }

  // Handle search lokasi
  const handleLokasiSearch = (query: string) => {
    setLokasiSearchQuery(query)
    searchLokasi(query)
  }

  // Fungsi untuk menambah lokasi ke SKPD
  const handleAddLokasi = async () => {
    if (!selectedLokasiId) {
      toast.error("Pilih lokasi terlebih dahulu")
      return
    }

    try {
      const response = await fetch(`${BASE_URL}/superadmin/skpd-lokasi/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kdskpd: kdskpd,
          lokasi_id: parseInt(selectedLokasiId)
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Gagal menambah lokasi ke SKPD")
      }

      const result = await response.json()
      toast.success(result.message || "Lokasi berhasil ditambahkan ke SKPD")
      
      // Refresh data SKPD
      fetchSkpdDetail()
      
      // Reset form
      setSelectedLokasiId("")
      setLokasiSearchQuery("")
      setIsAddLokasiDialogOpen(false)
    } catch (error) {
      console.error("Error adding lokasi to SKPD:", error)
      toast.error(error instanceof Error ? error.message : "Gagal menambah lokasi ke SKPD")
    }
  }

  // Fungsi untuk menghapus lokasi dari SKPD
  const handleRemoveLokasi = async (lokasiId: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus lokasi ini dari SKPD?")) {
      return
    }

    try {
      const response = await fetch(`${BASE_URL}/superadmin/skpd-lokasi/remove/${kdskpd}/${lokasiId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Gagal menghapus lokasi dari SKPD")
      }

      const result = await response.json()
      toast.success(result.message || "Lokasi berhasil dihapus dari SKPD")
      
      // Refresh data SKPD
      fetchSkpdDetail()
    } catch (error) {
      console.error("Error removing lokasi from SKPD:", error)
      toast.error(error instanceof Error ? error.message : "Gagal menghapus lokasi dari SKPD")
    }
  }

  // Efek untuk mengambil data karyawan saat halaman berubah
  useEffect(() => {
    if (skpdData) {
      fetchEmployees(currentPage)
    }
  }, [currentPage, searchQuery])

  // Handle pencarian karyawan
  const handleSearch = () => {
    setCurrentPage(1)
    fetchEmployees(1)
  }

  // Handle reset pencarian
  const handleResetSearch = () => {
    setSearchQuery("")
    setCurrentPage(1)
    fetchEmployees(1)
  }

  // Handle perubahan halaman
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Get level label
  const getLevelLabel = (level: string) => {
    switch (level) {
      case "1": return "Admin"
      case "2": return "Admin OPD"
      case "3": return "Admin UPT"
      case "4": return "User"
      case "11": return "Pegawai"
      default: return level
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <PageHeader
          title="Detail SKPD"
          description="Memuat informasi detail SKPD..."
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent mx-auto mb-4"></div>
            <p className="text-muted-foreground">Memuat data SKPD...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!skpdData) {
    return (
      <div className="flex flex-col">
        <PageHeader
          title="Detail SKPD"
          description="SKPD tidak ditemukan"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">SKPD Tidak Ditemukan</h3>
            <p className="text-muted-foreground mb-4">SKPD dengan kode {kdskpd} tidak ditemukan.</p>
            <Button onClick={() => router.push("/skpd")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Daftar SKPD
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title={`SKPD ${skpdData.KDSKPD}`}
        description={skpdData.NMSKPD}
        actions={
          <Button variant="outline" onClick={() => router.push("/skpd")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>
        }
      />

      {/* Informasi Umum SKPD */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Informasi Umum SKPD
          </CardTitle>
          <CardDescription>
            Detail informasi Satuan Kerja Perangkat Daerah
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Kode SKPD</Label>
                <p className="text-2xl font-bold">{skpdData.KDSKPD}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Nama SKPD</Label>
                <p className="text-lg font-semibold">{skpdData.NMSKPD}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                <Badge 
                  variant={skpdData.StatusSKPD === "Aktif" ? "default" : "secondary"}
                  className={skpdData.StatusSKPD === "Aktif" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                >
                  {skpdData.StatusSKPD}
                </Badge>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Jumlah Karyawan</Label>
                <div className="flex items-center gap-2">
                  <Users className="h-6 w-6 text-blue-500" />
                  <span className="text-2xl font-bold">{skpdData.employee_count}</span>
                  <span className="text-sm text-muted-foreground">orang</span>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Jumlah Admin</Label>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-6 w-6 text-green-500" />
                  <span className="text-2xl font-bold">{skpdData.admin_count}</span>
                  <span className="text-sm text-muted-foreground">orang</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daftar Admin */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Daftar Admin ({skpdData.admin_count})
            </CardTitle>
            <CardDescription>
              Daftar administrator yang mengelola SKPD ini
            </CardDescription>
          </CardHeader>
          <CardContent>
            {skpdData.admins.length > 0 ? (
              <div className="space-y-3">
                {skpdData.admins.map((admin) => (
                  <div key={admin.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">{admin.username}</p>
                      <p className="text-sm text-muted-foreground">{admin.email}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">{getLevelLabel(admin.level)}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        Status: {admin.status === "10" ? "Aktif" : "Tidak Aktif"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Belum ada admin yang ditugaskan</p>
              </div>
            )}
          </CardContent>
        </Card>

                {/* Daftar Lokasi */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Daftar Lokasi ({skpdData.lokasi_count})
                </CardTitle>
                <CardDescription>
                  Lokasi presensi yang tersedia untuk SKPD ini
                </CardDescription>
              </div>
              <Button 
                size="sm"
                onClick={() => {
                  setLokasiSearchQuery("")
                  fetchLokasiList()
                  setIsAddLokasiDialogOpen(true)
                }}
              >
                <MapPin className="mr-2 h-4 w-4" />
                Add Lokasi
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {skpdData.lokasi_list && skpdData.lokasi_list.length > 0 ? (
              <div className="space-y-3">
                {skpdData.lokasi_list.map((lokasi) => (
                  <div key={lokasi.lokasi_id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">{lokasi.ket}</p>
                      <p className="text-sm text-muted-foreground">
                        Lat: {lokasi.lat}, Lng: {lokasi.lng}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <Badge variant="outline">{lokasi.range}m</Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Status: {lokasi.status ? "Aktif" : "Tidak Aktif"}
                        </p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleRemoveLokasi(lokasi.lokasi_id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Belum ada lokasi yang ditambahkan</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

            {/* Tabel Detail Karyawan */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Daftar Karyawan SKPD {skpdData.KDSKPD}</CardTitle>
          <CardDescription>
            Tabel detail karyawan dengan search dan pagination
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 gap-4 mb-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan NIP, nama, atau username..."
                className="w-full pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch()
                  }
                }}
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              {searchQuery && (
                <Button variant="outline" onClick={handleResetSearch}>
                  Reset
                </Button>
              )}
              <Button onClick={handleSearch}>Cari</Button>
            </div>
          </div>

          {/* Summary */}
          <div className="mb-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="text-sm text-muted-foreground">
                Menampilkan {employees.length} dari {totalItems} karyawan
              </div>
              <div className="text-sm text-muted-foreground">
                Halaman {currentPage} dari {totalPages}
              </div>
            </div>
          </div>

          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NIP</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Status SKPD</TableHead>
                <TableHead>Jumlah Lokasi</TableHead>
                <TableHead className="w-[100px]">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingEmployees ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Memuat data...
                  </TableCell>
                </TableRow>
              ) : employees.length > 0 ? (
                employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">{employee.nip || employee.username || "-"}</TableCell>
                    <TableCell>{employee.nama || "-"}</TableCell>
                    <TableCell className="capitalize">
                      {employee.level === "1"
                        ? "Admin"
                        : employee.level === "2"
                        ? "Admin OPD"
                        : employee.level === "3"
                        ? "Admin UPT"
                        : employee.level === "4"
                        ? "User"
                        : employee.level === "11"
                        ? "Pegawai"
                        : employee.level}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={employee.status_skpd === "Aktif" ? "default" : "secondary"}
                        className={employee.status_skpd === "Aktif" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                      >
                        {employee.status_skpd || "-"}
                      </Badge>
                    </TableCell>
                    <TableCell>{employee.Lokasis?.length || 0}</TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => router.push(`/karyawan/${employee.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Detail
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Tidak ada data karyawan yang ditemukan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {!searchQuery && totalPages > 1 && (
            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        if (currentPage > 1) handlePageChange(currentPage - 1)
                      }}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={page === currentPage}
                            onClick={(e) => {
                              e.preventDefault()
                              handlePageChange(page)
                            }}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }
                    if (page === 2 && currentPage > 3) {
                      return (
                        <PaginationItem key="ellipsis-start">
                          <PaginationEllipsis />
                        </PaginationItem>
                      )
                    }
                    if (page === totalPages - 1 && currentPage < totalPages - 2) {
                      return (
                        <PaginationItem key="ellipsis-end">
                          <PaginationEllipsis />
                        </PaginationItem>
                      )
                    }
                    return null
                  })}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        if (currentPage < totalPages) handlePageChange(currentPage + 1)
                      }}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Informasi Tambahan */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Informasi Tambahan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => {
              // TODO: Implement filter presensi by SKPD
              toast.error("Fitur filter presensi berdasarkan SKPD belum diimplementasikan")
            }}>
              <CalendarClock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <p className="font-semibold">Presensi</p>
              <p className="text-sm text-muted-foreground">Lihat data presensi karyawan</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors" onClick={() => {
              // TODO: Implement filter lokasi by SKPD
              toast.error("Fitur filter lokasi berdasarkan SKPD belum diimplementasikan")
            }}>
              <MapPin className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="font-semibold">Lokasi</p>
              <p className="text-sm text-muted-foreground">Kelola lokasi presensi</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors" onClick={() => {
              router.push("/skpd")
            }}>
              <Building2 className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <p className="font-semibold">SKPD</p>
              <p className="text-sm text-muted-foreground">Kelola data SKPD</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Add Lokasi */}
      <Dialog open={isAddLokasiDialogOpen} onOpenChange={setIsAddLokasiDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Tambah Lokasi ke SKPD</DialogTitle>
            <DialogDescription>
              Pilih lokasi yang akan ditambahkan ke SKPD {skpdData?.KDSKPD}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="lokasi">Pilih Lokasi</Label>
              <Popover open={isLokasiDropdownOpen} onOpenChange={setIsLokasiDropdownOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={isLokasiDropdownOpen}
                    className="w-full justify-between"
                  >
                    {isLoadingLokasi ? (
                      "Memuat lokasi..."
                    ) : selectedLokasiId 
                      ? lokasiList.find(lokasi => lokasi.lokasi_id.toString() === selectedLokasiId)?.ket || "Pilih lokasi"
                      : "Pilih lokasi"
                    }
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput 
                      placeholder="Cari lokasi..." 
                      value={lokasiSearchQuery}
                      onValueChange={handleLokasiSearch}
                    />
                    <CommandList>
                      <CommandEmpty>
                        {isLoadingLokasi ? "Memuat lokasi..." : "Tidak ada lokasi ditemukan."}
                      </CommandEmpty>
                      <CommandGroup>
                        {lokasiList
                          .filter(lokasi => !skpdData?.lokasi_list.some(skpdLokasi => skpdLokasi.lokasi_id === lokasi.lokasi_id))
                          .map((lokasi) => (
                            <CommandItem
                              key={lokasi.lokasi_id}
                              value={`${lokasi.lokasi_id} ${lokasi.ket}`}
                              onSelect={() => {
                                setSelectedLokasiId(lokasi.lokasi_id.toString())
                                setIsLokasiDropdownOpen(false)
                              }}
                            >
                              <div className="flex flex-col gap-1">
                                <span className="font-medium">{lokasi.ket}</span>
                                <span className="text-xs text-muted-foreground">
                                  Lat: {lokasi.lat}, Lng: {lokasi.lng} - Range: {lokasi.range}m
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        {lokasiList.length > 0 && lokasiList.filter(lokasi => !skpdData?.lokasi_list.some(skpdLokasi => skpdLokasi.lokasi_id === lokasi.lokasi_id)).length === 0 && (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">
                            Semua lokasi sudah ditambahkan ke SKPD ini
                          </div>
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddLokasiDialogOpen(false)
              setSelectedLokasiId("")
              setLokasiSearchQuery("")
            }}>
              Batal
            </Button>
            <Button onClick={handleAddLokasi} disabled={!selectedLokasiId || isLoadingLokasi}>
              {isLoadingLokasi ? "Memuat..." : "Tambah Lokasi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 