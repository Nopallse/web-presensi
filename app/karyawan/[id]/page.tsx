"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/page-header"
import { ArrowLeft, CalendarClock, Edit, MapPin, Plus, Search } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

// URL base API
const BASE_URL = process.env.NEXT_PUBLIC_API_URL

// Komponen form untuk edit karyawan
interface EditEmployeeFormProps {
  employee: Employee
  onSubmit: (formData: any) => void
  onCancel: () => void
}

function EditEmployeeForm({ employee, onSubmit, onCancel }: EditEmployeeFormProps) {
  const [formData, setFormData] = useState({
    username: employee.username,
    email: employee.email || "",
    level: employee.level,
    id_opd: employee.id_opd || "",
    id_upt: employee.id_upt || "",
    status: employee.status,
    device_id: employee.device_id || ""
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Filter out empty values
    const submitData = Object.fromEntries(
      Object.entries(formData).filter(([_, value]) => 
        value !== "" && value !== null && value !== undefined
      )
    )
    
    onSubmit(submitData)
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="username" className="text-right">
            Username
          </Label>
          <Input 
            id="username" 
            className="col-span-3"
            value={formData.username}
            onChange={(e) => handleInputChange("username", e.target.value)}
            required
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="email" className="text-right">
            Email
          </Label>
          <Input 
            id="email" 
            type="email" 
            className="col-span-3"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="level" className="text-right">
            Level
          </Label>
          <Select value={formData.level} onValueChange={(value) => handleInputChange("level", value)}>
            <SelectTrigger id="level" className="col-span-3">
              <SelectValue placeholder="Pilih level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Admin</SelectItem>
              <SelectItem value="2">Admin OPD</SelectItem>
              <SelectItem value="3">Admin UPT</SelectItem>
              <SelectItem value="4">User</SelectItem>
              <SelectItem value="11">Pegawai</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="id_opd" className="text-right">
            ID OPD
          </Label>
          <Input 
            id="id_opd" 
            className="col-span-3"
            value={formData.id_opd}
            onChange={(e) => handleInputChange("id_opd", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="id_upt" className="text-right">
            ID UPT
          </Label>
          <Input 
            id="id_upt" 
            className="col-span-3"
            value={formData.id_upt}
            onChange={(e) => handleInputChange("id_upt", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="status" className="text-right">
            Status
          </Label>
          <Select value={formData.status.toString()} onValueChange={(value) => handleInputChange("status", parseInt(value))}>
            <SelectTrigger id="status" className="col-span-3">
              <SelectValue placeholder="Pilih status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">Aktif</SelectItem>
              <SelectItem value="0">Tidak Aktif</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="device_id" className="text-right">
            Device ID
          </Label>
          <Input 
            id="device_id" 
            className="col-span-3"
            value={formData.device_id}
            onChange={(e) => handleInputChange("device_id", e.target.value)}
          />
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">Simpan Perubahan</Button>
      </DialogFooter>
    </form>
  )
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
  fcm_token: string | null
  face_reference_exists: boolean
  createdAt: number | null
  updatedAt: string | null
  // Tambahan field dari response terbaru
  skpd_info: {
    kdskpd: string
    nama_pegawai: string
    pangkat: string
    jabatan: string
  } | null
  lokasi_list: Location[]
  lokasi_count: number
}

// Definisi tipe untuk data lokasi
interface Location {
  lokasi_id: number
  lat: number
  lng: number
  range: number
  id_skpd: string
  id_satker: string
  id_bidang: number | null
  ket: string
  status: boolean
}

// Definisi tipe untuk data presensi
interface Attendance {
  absen_id: number
  absen_nip: string
  lokasi_id: number
  absen_tgl: string
  absen_tgljam: string
  absen_checkin: string
  absen_checkout: string
  absen_kat: string
  absen_apel: string
  absen_sore: string
  Lokasi: {
    lat: number
    lng: number
    ket: string
  }
}

// Definisi tipe untuk response API presensi
interface AttendanceResponse {
  success: boolean
  data: Attendance[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

export default function KaryawanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const employeeId = Number.parseInt(resolvedParams.id)
  const [employeeData, setEmployeeData] = useState<Employee | null>(null)
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // For pagination of attendance data
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 5

  // Fungsi untuk mengambil data karyawan berdasarkan ID
  const fetchEmployeeData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/users/${employeeId}`)
      if (!response.ok) {
        throw new Error("Gagal mengambil data karyawan")
      }
      const data = await response.json()
      setEmployeeData(data)
    } catch (error) {
      console.error("Error fetching employee data:", error)
      setError("Gagal memuat data karyawan. Silakan coba lagi nanti.")
    } finally {
      setIsLoading(false)
    }
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      // No searchTimeout to clear
      }
  }, [])

  // Fungsi untuk mengambil data presensi karyawan
  const fetchAttendanceData = async (page: number = 1) => {
    setIsLoadingAttendance(true)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/kehadiran/user/${employeeId}?page=${page}&limit=${itemsPerPage}`)
      if (!response.ok) {
        throw new Error("Gagal mengambil data presensi")
      }
      const data: AttendanceResponse = await response.json()
      setAttendanceData(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.totalItems)
      setCurrentPage(data.pagination.currentPage)
    } catch (error) {
      console.error("Error fetching attendance data:", error)
      toast.error("Gagal memuat data presensi")
    } finally {
      setIsLoadingAttendance(false)
    }
  }

  // Efek untuk mengambil data saat komponen dimuat
  useEffect(() => {
    fetchEmployeeData()
  }, [employeeId])

  // Efek untuk mengambil data presensi saat halaman berubah
  useEffect(() => {
    if (employeeData) {
      fetchAttendanceData(currentPage)
    }
  }, [currentPage, employeeData])

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Fetch locations using search endpoint
  const fetchLocationsBySearch = async (query: string) => {
    // This function is no longer needed as location dialog is removed
    // Keeping it for now in case it's re-introduced later
    if (!query.trim()) {
      // setAllLocations([]) // No longer needed
      return
    }

    // setIsLoadingLocations(true) // No longer needed
    try {
      // const response = await fetch(`${BASE_URL}/superadmin/lokasi/search?query=${encodeURIComponent(query)}&page=1&limit=50`) // No longer needed
      // if (!response.ok) { // No longer needed
      //   throw new Error("Gagal mencari lokasi") // No longer needed
      // } // No longer needed
      // const data = await response.json() // No longer needed
      
      // Filter out locations that user already has access to // No longer needed
      // const userLocationIds = employeeData?.lokasi_list?.map(loc => loc.lokasi_id) || [] // No longer needed
      // const availableLocations = data.data.filter((loc: Location) => // No longer needed
      //   !userLocationIds.includes(loc.lokasi_id) // No longer needed
      // ) // No longer needed
      // setAllLocations(availableLocations) // No longer needed
    } catch (error) {
      console.error("Error searching locations:", error)
      toast.error("Gagal mencari lokasi")
      // setAllLocations([]) // No longer needed
    } finally {
      // setIsLoadingLocations(false) // No longer needed
    }
  }

  // Fetch all locations for initial load
  const fetchAllLocations = async () => {
    // This function is no longer needed as location dialog is removed
    // Keeping it for now in case it's re-introduced later
    // setIsLoadingLocations(true) // No longer needed
    try {
      // const response = await fetch(`${BASE_URL}/superadmin/lokasi?page=1&limit=100`) // No longer needed
      // if (!response.ok) { // No longer needed
      //   throw new Error("Gagal mengambil data lokasi") // No longer needed
      // } // No longer needed
      // const data = await response.json() // No longer needed
      // // Filter out locations that user already has access to // No longer needed
      // const userLocationIds = employeeData?.lokasi_list?.map(loc => loc.lokasi_id) || [] // No longer needed
      // const availableLocations = data.data.filter((loc: Location) => // No longer needed
      //   !userLocationIds.includes(loc.lokasi_id) // No longer needed
      // ) // No longer needed
      // setAllLocations(availableLocations) // No longer needed
    } catch (error) {
      console.error("Error fetching locations:", error)
      toast.error("Gagal memuat data lokasi")
    } finally {
      // setIsLoadingLocations(false) // No longer needed
    }
  }

  // Handle add location access
  const handleAddLocationAccess = () => {
    // This function is no longer needed as location dialog is removed
    toast.info("Fitur menambahkan akses lokasi sudah tidak tersedia.")
  }

  // Handle search locations with debounce
  const handleLocationSearch = (query: string) => {
    // This function is no longer needed as location dialog is removed
    // Keeping it for now in case it's re-introduced later
    // setLocationSearch(query) // No longer needed
    
    // Clear existing timeout // No longer needed
    // if (searchTimeout) { // No longer needed
    //   clearTimeout(searchTimeout) // No longer needed
    // } // No longer needed
    
    // Only search if query has at least 3 characters // No longer needed
    // if (query.trim().length >= 3) { // No longer needed
    //   const timeout = setTimeout(() => { // No longer needed
    //     fetchLocationsBySearch(query) // No longer needed
    //   }, 500) // 500ms debounce // No longer needed
    //   setSearchTimeout(timeout) // No longer needed
    // } else if (query.trim().length === 0) { // No longer needed
    //   // If query is empty, fetch all locations // No longer needed
    //   fetchAllLocations() // No longer needed
    // } else { // No longer needed
    //   // If query is less than 3 characters, clear results // No longer needed
    //   setAllLocations([]) // No longer needed
    // } // No longer needed
  }

  // Handle submit add locations
  const handleSubmitAddLocations = async () => {
    // This function is no longer needed as location dialog is removed
    toast.info("Fitur menambahkan akses lokasi sudah tidak tersedia.")
  }

  // Handle edit employee
  const handleEditEmployee = () => {
    setIsEditDialogOpen(true)
  }

  // Submit edit employee
  const handleSubmitEdit = async (formData: any) => {
    try {
      const response = await fetch(`${BASE_URL}/superadmin/users/${employeeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Gagal memperbarui data karyawan")
      }

      const result = await response.json()
      console.log("User updated successfully:", result)
      
      toast.success("Data karyawan berhasil diperbarui")
      
      // Refresh employee data
      fetchEmployeeData()
      
      setIsEditDialogOpen(false)
    } catch (error) {
      console.error("Error updating employee:", error)
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui data karyawan")
    }
  }

  // Handle reset device ID
  const handleResetDeviceId = async () => {
    if (!employeeData) return

    try {
      const response = await fetch(`${BASE_URL}/superadmin/users/${employeeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          device_id: ""
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Gagal mereset device ID")
      }

      const result = await response.json()
      console.log("Device ID reset successfully:", result)
      
      toast.success("Device ID berhasil direset")
      
      // Refresh employee data
      fetchEmployeeData()
    } catch (error) {
      console.error("Error resetting device ID:", error)
      toast.error(error instanceof Error ? error.message : "Gagal mereset device ID")
    }
  }

  // Fungsi untuk mendapatkan label level
  const getLevelLabel = (level: string) => {
    switch (level) {
      case "1":
        return "Admin"
      case "2":
        return "Admin OPD"
      case "3":
        return "Admin UPT"
      case "4":
        return "User"
      case "11":
        return "Pegawai"
      default:
        return level
    }
  }

  // Fungsi untuk memformat tanggal dari timestamp
  const formatDate = (timestamp: number) => {
    if (!timestamp) return "-"
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString("id-ID")
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Memuat data karyawan...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p className="text-red-500">{error}</p>
        <Button className="mt-4" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>
    )
  }

  if (!employeeData) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Data karyawan tidak ditemukan</p>
        <Button className="mt-4" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Detail Karyawan"
        description="Informasi lengkap karyawan"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
            <Button onClick={handleEditEmployee}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Profil</CardTitle>
            <CardDescription>Informasi dasar karyawan</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarImage src="/placeholder.svg?height=96&width=96" alt={employeeData.username} />
              <AvatarFallback className="text-lg">
                {employeeData.username
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-bold">{employeeData.skpd_info?.nama_pegawai || employeeData.username}</h3>
            <p className="text-sm text-muted-foreground mb-1">
              {employeeData.skpd_info?.pangkat || employeeData.username}
            </p>
            <p className="text-sm text-muted-foreground mb-2">{getLevelLabel(employeeData.level)}</p>
            <Badge variant={employeeData.status === 10 ? "default" : "secondary"}>
              {employeeData.status === 10 ? "Aktif" : "Tidak Aktif"}
            </Badge>

            <Separator className="my-4" />

            <div className="w-full space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Username:</span>
                <span className="text-sm">{employeeData.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Nama:</span>
                <span className="text-sm">{employeeData.skpd_info?.nama_pegawai || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Pangkat:</span>
                <span className="text-sm">{employeeData.skpd_info?.pangkat || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Jabatan:</span>
                <span className="text-sm">{employeeData.skpd_info?.jabatan || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Kode SKPD:</span>
                <span className="text-sm">{employeeData.skpd_info?.kdskpd || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Email:</span>
                <span className="text-sm">{employeeData.email || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Device ID:</span>
                <span className="text-sm">{employeeData.device_id || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Tanggal Dibuat:</span>
                <span className="text-sm">{formatDate(employeeData.createdAt || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Terakhir Diperbarui:</span>
                <span className="text-sm">{formatDate(employeeData.updatedAt ? new Date(employeeData.updatedAt).getTime() / 1000 : 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Level:</span>
                <span className="text-sm capitalize">{getLevelLabel(employeeData.level)}</span>
              </div>
              {employeeData.level === "11" && (
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Tipe:</span>
                  <span className="text-sm text-muted-foreground">Pegawai Negeri Sipil (PNS)</span>
                </div>
              )}
              {employeeData.lokasi_count !== undefined && (
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Jumlah Lokasi:</span>
                  <span className="text-sm">{employeeData.lokasi_count} lokasi</span>
                </div>
              )}
            </div>

            {/* Reset Device ID Section */}
            {employeeData.device_id && (
              <div className="pt-4 border-t">
                <div className="text-center">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleResetDeviceId}
                    className="w-full"
                  >
                    Reset Device ID
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Tabs defaultValue="attendance" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="attendance">Riwayat Presensi</TabsTrigger>
              <TabsTrigger value="locations">Akses Lokasi</TabsTrigger>
            </TabsList>

            <TabsContent value="attendance" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center">
                  <div>
                    <CardTitle>Riwayat Presensi</CardTitle>
                    <CardDescription>Riwayat presensi karyawan</CardDescription>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tanggal</TableHead>
                          <TableHead>Jam Masuk</TableHead>
                          <TableHead>Jam Keluar</TableHead>
                          <TableHead>Lokasi</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoadingAttendance ? (
                          <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                              Memuat data presensi...
                            </TableCell>
                          </TableRow>
                        ) : attendanceData.length > 0 ? (
                          attendanceData.map((record: Attendance) => (
                            <TableRow key={record.absen_id}>
                              <TableCell className="font-medium">
                                {new Date(record.absen_tgl).toLocaleDateString("id-ID")}
                              </TableCell>
                              <TableCell>{record.absen_checkin || "-"}</TableCell>
                              <TableCell>{record.absen_checkout || "-"}</TableCell>
                              <TableCell>{record.Lokasi?.ket || "-"}</TableCell>
                              <TableCell>
                                <div
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    record.absen_kat === "hadir"
                                      ? "bg-green-100 text-green-800"
                                      : record.absen_kat === "terlambat"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {record.absen_kat === "hadir"
                                    ? "Hadir"
                                    : record.absen_kat === "terlambat"
                                      ? "Terlambat"
                                      : "Absen"}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                              Tidak ada data presensi yang ditemukan.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {totalPages > 1 && (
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
                            if (
                              page === 1 ||
                              page === totalPages ||
                              (page >= currentPage - 1 && page <= currentPage + 1)
                            ) {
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
            </TabsContent>

            <TabsContent value="locations" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center">
                  <div>
                    <CardTitle>Akses Lokasi</CardTitle>
                    <CardDescription>Lokasi yang dapat diakses oleh karyawan</CardDescription>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nama Lokasi</TableHead>
                          <TableHead>SKPD/Satker</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employeeData?.lokasi_list && employeeData.lokasi_list.length > 0 ? (
                          employeeData.lokasi_list.map((location: Location) => (
                            <TableRow key={location.lokasi_id}>
                              <TableCell className="font-medium">{location.ket}</TableCell>
                              <TableCell>{`${location.id_skpd} - ${location.id_satker}`}</TableCell>
                              <TableCell>
                                <div
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    location.status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {location.status ? "Aktif" : "Tidak Aktif"}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={3} className="h-24 text-center">
                              Tidak ada data akses lokasi yang ditemukan.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Dialog Edit Karyawan */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Karyawan</DialogTitle>
            <DialogDescription>Perbarui informasi karyawan di bawah ini.</DialogDescription>
          </DialogHeader>
          {employeeData && (
            <EditEmployeeForm 
              employee={employeeData} 
              onSubmit={handleSubmitEdit}
              onCancel={() => {
                setIsEditDialogOpen(false)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}