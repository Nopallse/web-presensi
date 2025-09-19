"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { PageHeader } from "@/components/page-header"
import { toast } from "sonner"
import { Eye, MoreHorizontal, Plus, Search, Pencil } from "lucide-react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { getServiceByLevel, useApiCall, AuthService } from "@/lib/api-client"

// Definisi tipe untuk data karyawan
interface Employee {
  id: number
  username: string
  email: string | null
  password_reset_token: string | null
  level: string
  id_opd: number | null
  id_upt: number | null
  status: string
  device_id: string | null
  fcm_token: string | null
  refresh_token: string | null
  createdAt: string | null
  updatedAt: string | null
  // Field dari response API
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

// Definisi tipe untuk data SKPD
interface Skpd {
  KDSKPD: string
  NMSKPD: string
  StatusSKPD: string
}

// Definisi tipe untuk respons API SKPD
interface SkpdApiResponse {
  data: Skpd[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

// Definisi tipe untuk respons API
interface ApiResponse {
  data: Employee[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

// URL base API dihapus karena sudah menggunakan api-client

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
    device_id: employee.device_id || "",
    nama: employee.nama || "",
    nip: employee.nip || "",
    kdskpd: employee.kdskpd || "",
    skpd: employee.skpd?.nmskpd || "",
    status_skpd: employee.skpd?.status_skpd || ""
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Filter out empty values but keep required fields
    const submitData = Object.fromEntries(
      Object.entries(formData).filter(([key, value]) => {
        // Keep required fields even if empty
        if (key === 'username' || key === 'level') return true
        // Filter out empty values for optional fields
        return value !== "" && value !== null && value !== undefined
      })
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
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="nama" className="text-right">
            Nama
          </Label>
          <Input 
            id="nama" 
            className="col-span-3"
            value={formData.nama}
            onChange={(e) => handleInputChange("nama", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="nip" className="text-right">
            NIP
          </Label>
          <Input 
            id="nip" 
            className="col-span-3"
            value={formData.nip}
            onChange={(e) => handleInputChange("nip", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="kdskpd" className="text-right">
            Kode SKPD
          </Label>
          <Input 
            id="kdskpd" 
            className="col-span-3"
            value={formData.kdskpd}
            onChange={(e) => handleInputChange("kdskpd", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="skpd" className="text-right">
            SKPD
          </Label>
          <Input 
            id="skpd" 
            className="col-span-3"
            value={formData.skpd}
            onChange={(e) => handleInputChange("skpd", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="status_skpd" className="text-right">
            Status SKPD
          </Label>
          <Select value={formData.status_skpd} onValueChange={(value) => handleInputChange("status_skpd", value)}>
            <SelectTrigger id="status_skpd" className="col-span-3">
              <SelectValue placeholder="Pilih status SKPD" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Aktif">Aktif</SelectItem>
              <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
            </SelectContent>
          </Select>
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

export default function KaryawanPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState("all")
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [totalItems, setTotalItems] = useState(0)
  
  // State untuk filter SKPD
  const [skpdFilter, setSkpdFilter] = useState("all")
  const [skpdList, setSkpdList] = useState<Skpd[]>([])
  const [isLoadingSkpd, setIsLoadingSkpd] = useState(false)
  const [skpdSearchQuery, setSkpdSearchQuery] = useState("")
  const [isSkpdDropdownOpen, setIsSkpdDropdownOpen] = useState(false)
  const [isFilteringSkpd, setIsFilteringSkpd] = useState(false)

  // Get services based on user level
  const services = getServiceByLevel()
  const user = AuthService.getCurrentUser()
  const isLevel1 = user?.level === "1"
  
  // Using api client hooks
  const { execute: getUsersApi, loading: loadingUsers } = useApiCall(services.UserService.getUsers)
  const { execute: searchUsersApi, loading: loadingSearch } = useApiCall(services.UserService.searchUsers)
  const { execute: updateUserApi } = useApiCall(services.UserService.updateUser)
  const { execute: getSkpdApi } = useApiCall(services.SkpdService.getSkpd)
  const { execute: searchSkpdApi } = useApiCall(services.SkpdService.searchSkpd)

  // Fungsi untuk mengambil data karyawan
  const fetchEmployees = async (page: number) => {
    setIsLoading(true)
    if (isLevel1 && skpdFilter !== "all") {
      setIsFilteringSkpd(true)
    }
    try {
      const data = await getUsersApi(page, itemsPerPage)
      setEmployees(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.totalItems)
      setCurrentPage(data.pagination.currentPage)
      setItemsPerPage(data.pagination.itemsPerPage)
    } catch (error: any) {
      console.error("Error fetching employees:", error)
      toast.error("Gagal mengambil data karyawan")
    } finally {
      setIsLoading(false)
      setIsFilteringSkpd(false)
    }
  }

  // Fungsi untuk mengambil data SKPD (hanya untuk level 1)
  const fetchSkpdList = async () => {
    if (!isLevel1) return
    
    setIsLoadingSkpd(true)
    try {
      const data = await getSkpdApi(1, 100)
      setSkpdList(data.data)
    } catch (error: any) {
      console.error("Error fetching SKPD:", error)
      toast.error("Gagal mengambil data SKPD")
    } finally {
      setIsLoadingSkpd(false)
    }
  }

  // Fungsi untuk mencari SKPD (hanya untuk level 1)
  const searchSkpd = async (query: string) => {
    if (!isLevel1) return
    
    if (!query.trim()) {
      fetchSkpdList()
      return
    }

    setIsLoadingSkpd(true)
    try {
      const data = await searchSkpdApi(query, 1, 100)
      setSkpdList(data.data || [])
    } catch (error: any) {
      console.error("Error searching SKPD:", error)
      toast.error("Gagal mencari SKPD")
    } finally {
      setIsLoadingSkpd(false)
    }
  }

  // Fungsi untuk mencari karyawan
  const searchEmployees = async () => {
    if (!searchQuery.trim()) {
      fetchEmployees(1)
      return
    }

    setIsLoading(true)
    try {
      const data = await searchUsersApi(searchQuery)
      // Response search memiliki struktur yang sama dengan getUsers
      const employeesData = data.data || []
      
      setEmployees(employeesData)
      setTotalPages(1)
      setCurrentPage(1)
      setTotalItems(employeesData.length)
    } catch (error: any) {
      console.error("Error searching employees:", error)
      toast.error("Gagal mencari karyawan")
    } finally {
      setIsLoading(false)
    }
  }

  // Efek untuk mengambil data saat komponen dimuat atau halaman berubah
  useEffect(() => {
    if (searchQuery.trim()) {
      searchEmployees()
    } else {
      fetchEmployees(currentPage)
    }
  }, [currentPage, isLevel1 ? skpdFilter : null])

  // Efek untuk mengambil data SKPD saat komponen dimuat (hanya untuk level 1)
  useEffect(() => {
    if (isLevel1) {
      fetchSkpdList()
    }
  }, [isLevel1])

  // Debug log untuk melihat data SKPD
  useEffect(() => {
    console.log("Current SKPD list:", skpdList)
  }, [skpdList])

  // Debug log untuk melihat search query SKPD
  useEffect(() => {
    console.log("Current SKPD search query:", skpdSearchQuery)
  }, [skpdSearchQuery])

  // Handle perubahan halaman
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle pencarian
  const handleSearch = () => {
    searchEmployees()
  }

  // Handle reset pencarian
  const handleResetSearch = () => {
    setSearchQuery("")
    setSkpdFilter("all")
    setCurrentPage(1)
    fetchEmployees(1)
  }

  // Handle filter SKPD
  const handleSkpdFilterChange = (skpdId: string) => {
    console.log("Filtering SKPD with ID:", skpdId) // Debug log
    setSkpdFilter(skpdId)
    setCurrentPage(1) // Reset ke halaman pertama ketika filter berubah
  }

  // Handle search SKPD
  const handleSkpdSearch = (query: string) => {
    console.log("Searching SKPD with query:", query) // Debug log
    setSkpdSearchQuery(query)
    searchSkpd(query)
  }

  // Lihat detail karyawan
  const viewEmployeeDetails = (id: number) => {
    router.push(`/karyawan/${id}`)
  }

  // Edit karyawan
  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee)
    setIsEditDialogOpen(true)
  }

  // Submit edit karyawan
  const handleSubmitEdit = async (formData: any) => {
    if (!editingEmployee) return

    try {
      await updateUserApi(editingEmployee.id, formData)
      
      toast.success("Data karyawan berhasil diperbarui")
      
      // Refresh data
      if (searchQuery.trim()) {
        searchEmployees()
      } else {
        fetchEmployees(currentPage)
      }
      
      setIsEditDialogOpen(false)
      setEditingEmployee(null)
    } catch (error: any) {
      console.error("Error updating employee:", error)
      toast.error(error.message || "Gagal memperbarui data karyawan")
    }
  }

  // Filter karyawan berdasarkan status (client-side filtering untuk status)
  const filteredEmployees = employees.filter((employee) => {
    // Filter berdasarkan status (client-side)
    if (statusFilter !== "all") {
      if (statusFilter === "active" && employee.status_aktif !== "AKTIF") return false
      if (statusFilter === "inactive" && employee.status_aktif === "AKTIF") return false
    }
    
    return true
  })

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Karyawan"
        description="Kelola data karyawan dan informasi SKPD"
        actions={
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Karyawan
          </Button>
        }
      />

      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-sm text-blue-800">
          <strong>Informasi Kolom:</strong> NIP (Nomor Induk Pegawai), Nama (Nama Lengkap), Level (Jabatan), 
          ID (ID Karyawan), Kode SKPD (Kode Satuan Kerja Perangkat Daerah), SKPD (Nama Satuan Kerja), 
          Bidang (Bidang/Unit Kerja), Status Aktif (Status Keaktifan Pegawai). Data ini terintegrasi dengan sistem kepegawaian daerah.
          <br />
          <strong>Filter:</strong> Gunakan filter Status untuk melihat karyawan aktif/tidak aktif (client-side), 
          dan filter SKPD untuk melihat karyawan berdasarkan Satuan Kerja Perangkat Daerah tertentu (server-side).
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-2 w-full md:w-auto">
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
          
          {searchQuery && (
            <Button variant="outline" onClick={handleResetSearch}>
              Reset
            </Button>
          )}
          <Button onClick={handleSearch}>Cari</Button>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Filter SKPD - hanya untuk level 1 */}
          {isLevel1 && (
            <Popover open={isSkpdDropdownOpen} onOpenChange={setIsSkpdDropdownOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={isSkpdDropdownOpen}
                  className="w-full md:w-[300px] justify-between"
                >
                  {isLoadingSkpd ? (
                    "Memuat SKPD..."
                  ) : skpdFilter === "all" 
                    ? "Semua SKPD" 
                    : skpdList.find(skpd => skpd.KDSKPD === skpdFilter)?.NMSKPD || "Pilih SKPD"
                  }
                  <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full md:w-[300px] p-0">
                <Command>
                  <CommandInput 
                    placeholder="Cari SKPD..." 
                    value={skpdSearchQuery}
                    onValueChange={(value) => {
                      console.log("CommandInput onValueChange:", value) // Debug log
                      handleSkpdSearch(value)
                    }}
                  />
                  <CommandList>
                    <CommandEmpty>
                      {isLoadingSkpd ? "Memuat SKPD..." : "Tidak ada SKPD ditemukan."}
                    </CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        value="all"
                        onSelect={() => {
                          handleSkpdFilterChange("all")
                          setIsSkpdDropdownOpen(false)
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span>Semua SKPD</span>
                        </div>
                      </CommandItem>
                    {skpdList.map((skpd) => {
                      return (
                        <CommandItem
                          key={skpd.KDSKPD}
                          value={`${skpd.KDSKPD} ${skpd.NMSKPD.trim()}`}
                          onSelect={() => {
                            handleSkpdFilterChange(skpd.KDSKPD)
                            setIsSkpdDropdownOpen(false)
                          }}
                        >
                          <div className="flex flex-col gap-1">
                            <span className="font-medium">{skpd.NMSKPD.trim()}</span>
                            <span className="text-xs text-muted-foreground">{skpd.KDSKPD}</span>
                            <span className="text-xs text-muted-foreground">Status: {skpd.StatusSKPD}</span>
                          </div>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          )}
        </div>
      </div>

      <div className="mb-4 p-4 bg-muted/50 rounded-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div className="text-sm text-muted-foreground">
            {isLevel1 && isFilteringSkpd ? (
              <span className="flex items-center gap-2">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                Memfilter data SKPD...
              </span>
            ) : (
              <>
                Menampilkan {filteredEmployees.length} dari {totalItems} karyawan
                {statusFilter !== "all" && (
                  <span className="ml-2">
                    (Filter: {statusFilter === "active" ? "Aktif" : "Tidak Aktif"})
                  </span>
                )}
                {isLevel1 && skpdFilter !== "all" && (
                  <span className="ml-2">
                    (SKPD: {skpdList.find(skpd => skpd.KDSKPD === skpdFilter)?.NMSKPD || skpdFilter})
                  </span>
                )}
              </>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Halaman {currentPage} dari {totalPages}
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          <strong>Level:</strong> Admin (1) | Admin OPD (2) | Admin UPT (3) | User (4) | Pegawai/PNS (11)
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          <strong>Filter SKPD:</strong> Filter berdasarkan SKPD menggunakan server-side filtering untuk performa yang lebih baik
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          <strong>Filter Status:</strong> Filter berdasarkan status menggunakan client-side filtering untuk responsivitas
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>NIP</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Kode SKPD</TableHead>
              <TableHead>SKPD</TableHead>
              <TableHead>Bidang</TableHead>
              <TableHead>Status Aktif</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(isLoading || loadingUsers || loadingSearch) ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : filteredEmployees.length > 0 ? (
              filteredEmployees.map((employee) => (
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
                    {employee.level === "11" && (
                      <span className="ml-2 text-xs text-muted-foreground">(PNS)</span>
                    )}
                  </TableCell>
                  <TableCell>{employee.id}</TableCell>
                  <TableCell>{employee.kdskpd || "-"}</TableCell>
                  <TableCell>{employee.skpd?.nmskpd || "-"}</TableCell>
                  <TableCell>{employee.bidang?.nmbidang || "-"}</TableCell>
                  <TableCell>
                    <div
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        employee.status_aktif === "AKTIF" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {employee.status_aktif || "-"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Buka menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => viewEmployeeDetails(employee.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditEmployee(employee)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          Atur Lokasi
                        </DropdownMenuItem>
                        <DropdownMenuItem>Lihat Presensi</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Hapus</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  Tidak ada data karyawan yang ditemukan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
                // Show first page, last page, and pages around current page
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
                // Show ellipsis for gaps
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

      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="text-sm text-gray-600">
          <strong>Catatan:</strong> Data karyawan ini terintegrasi dengan sistem SKPD. 
          Perubahan pada informasi SKPD akan mempengaruhi data kepegawaian di seluruh sistem.
          <br />
          <strong>Perbedaan Level:</strong> Admin (akses penuh), Admin OPD (akses OPD tertentu), 
          Admin UPT (akses UPT tertentu), User (akses terbatas), Pegawai/PNS (data kepegawaian).
          <br />
          <strong>Lokasi:</strong> Menunjukkan jumlah lokasi yang dapat diakses oleh karyawan untuk presensi.
          <br />
          <strong>Status Aktif:</strong> "AKTIF" berarti pegawai masih aktif bekerja, 
          "NONAKTIF" berarti sudah tidak aktif atau pensiun.
          <br />
          <strong>Filter SKPD:</strong> Menggunakan server-side filtering untuk performa yang lebih baik. 
          Filter Status menggunakan client-side filtering untuk responsivitas.
        </div>
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Karyawan Baru</DialogTitle>
            <DialogDescription>Masukkan informasi karyawan baru di bawah ini.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="username" className="text-right">
                Username
              </Label>
              <Input id="username" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="nama" className="text-right">
                Nama
              </Label>
              <Input id="nama" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="nip" className="text-right">
                NIP
              </Label>
              <Input id="nip" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input id="email" type="email" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input id="password" type="password" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="level" className="text-right">
                Level
              </Label>
              <Select>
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
              <Label htmlFor="kdskpd" className="text-right">
                Kode SKPD
              </Label>
              <Input id="kdskpd" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skpd" className="text-right">
                SKPD
              </Label>
              <Input id="skpd" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status_skpd" className="text-right">
                Status SKPD
              </Label>
              <Select defaultValue="Aktif">
                <SelectTrigger id="status_skpd" className="col-span-3">
                  <SelectValue placeholder="Pilih status SKPD" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aktif">Aktif</SelectItem>
                  <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <Select defaultValue="10">
                <SelectTrigger id="status" className="col-span-3">
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">Aktif</SelectItem>
                  <SelectItem value="0">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Karyawan */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Karyawan</DialogTitle>
            <DialogDescription>Perbarui informasi karyawan di bawah ini.</DialogDescription>
          </DialogHeader>
          {editingEmployee && (
            <EditEmployeeForm 
              employee={editingEmployee} 
              onSubmit={handleSubmitEdit}
              onCancel={() => {
                setIsEditDialogOpen(false)
                setEditingEmployee(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}