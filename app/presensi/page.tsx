"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getServiceByLevel, useApiCall, AuthService } from "@/lib/api-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/page-header"
import { Calendar, Download, MoreHorizontal, Search, Eye, Loader2 } from "lucide-react"
import { DatePickerWithRange } from "@/components/date-picker-with-range"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

// Get services based on user level
const services = getServiceByLevel()
const user = AuthService.getCurrentUser()
const isLevel1 = user?.level === "1"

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
  absen_apel?: string | null
  absen_sore?: string | null
  User: {
    username: string
    email: string
  }
  Lokasi: {
    lat: number
    lng: number
    ket: string
  }
}

// Definisi tipe untuk response API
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

export default function PresensiPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [itemsPerPage] = useState(10)
  const [filters, setFilters] = useState({
    search: "",
    startDate: "",
    endDate: "",
    lokasi_id: "all",
    status: "all"
  })
  
  // State untuk lokasi dropdown
  const [locations, setLocations] = useState<Array<{lokasi_id: number, ket: string}>>([])
  const [locationSearch, setLocationSearch] = useState("")
  const [isLoadingLocations, setIsLoadingLocations] = useState(false)
  const [locationSearchTimeout, setLocationSearchTimeout] = useState<NodeJS.Timeout | null>(null)

  // Using api client hooks
  const { execute: getAttendanceApi, loading: loadingAttendance } = useApiCall(services.AttendanceService.getAttendance)
  const { execute: getLocationsApi } = useApiCall(services.LocationService.getLocations)
  const { execute: searchLocationsApi } = useApiCall(services.LocationService.searchLocations)
  const { execute: getMonthlyDataApi } = useApiCall(async (params: any) => {
    // Custom API call for monthly data since it's not in the standard service
    const token = localStorage.getItem('accessToken')
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/superadmin/kehadiran/monthly/filter?${new URLSearchParams(params)}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    })
    if (!response.ok) {
      throw new Error('Failed to fetch monthly data')
    }
    return response.json()
  })

  // State untuk monthly data
  const [monthlyData, setMonthlyData] = useState<any>(null)
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(false)
  const [monthlyFilters, setMonthlyFilters] = useState({
    year: new Date().getFullYear().toString(),
    month: (new Date().getMonth() + 1).toString(),
    lokasi_id: "all",
    user_search: ""
  })
  const [userSearch, setUserSearch] = useState("")
  const [userSearchTimeout, setUserSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  
  // State untuk export
  const [isExporting, setIsExporting] = useState(false)
  const [activeTab, setActiveTab] = useState("harian")

  // Fetch locations for dropdown
  const fetchLocations = async (searchQuery: string = "") => {
    setIsLoadingLocations(true)
    try {
      if (searchQuery.trim().length === 0) {
        // Jika search kosong, ambil semua lokasi
        const data = await getLocationsApi(1, 100)
        setLocations(data.data.map((loc: any) => ({
          lokasi_id: loc.lokasi_id,
          ket: loc.ket
        })))
      } else {
        // Jika ada search query, gunakan search endpoint
        const data = await searchLocationsApi(searchQuery, 1, 100)
        setLocations(data.data.map((loc: any) => ({
          lokasi_id: loc.lokasi_id,
          ket: loc.ket
        })))
      }
    } catch (error) {
      console.error("Error fetching locations:", error)
      toast.error("Gagal mengambil data lokasi")
      setLocations([])
    } finally {
      setIsLoadingLocations(false)
    }
  }

  // Handle location search with debounce
  const handleLocationSearch = (query: string) => {
    setLocationSearch(query)
    
    // Clear existing timeout
    if (locationSearchTimeout) {
      clearTimeout(locationSearchTimeout)
    }
    
    // Set new timeout for debounce
    const timeout = setTimeout(() => {
      fetchLocations(query)
    }, 500)
    
    setLocationSearchTimeout(timeout)
  }

  // Fetch attendance data
  const fetchAttendanceData = async (page: number = 1) => {
    setIsLoading(true)
    try {
      const params: any = {
        page: page,
        limit: itemsPerPage
      }

      // Add filters
      if (filters.search) params.search = filters.search
      if (filters.startDate) params.startDate = filters.startDate
      if (filters.endDate) params.endDate = filters.endDate
      if (filters.lokasi_id && filters.lokasi_id !== "all") params.lokasi_id = parseInt(filters.lokasi_id)
      if (filters.status && filters.status !== "all") params.status = filters.status

      const data = await getAttendanceApi(params)
      console.log("Attendance data received:", data.data) // Debug log
      setAttendanceData(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.totalItems)
      setCurrentPage(data.pagination.currentPage)
    } catch (error) {
      console.error("Error fetching attendance data:", error)
      toast.error("Gagal memuat data presensi")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle search
  const handleSearch = () => {
    setFilters(prev => ({ ...prev, search: searchQuery }))
    setCurrentPage(1)
  }

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle filter change
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  // Effect to fetch data when filters or page changes
  useEffect(() => {
    fetchAttendanceData(currentPage)
  }, [currentPage, filters])

  // Effect to update search filter when searchQuery changes
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchQuery !== filters.search) {
        handleSearch()
      }
    }, 500)

    return () => clearTimeout(timeout)
  }, [searchQuery])

  // Effect to fetch initial locations
  useEffect(() => {
    fetchLocations()
  }, [])

  // Effect to fetch monthly data when filters change
  useEffect(() => {
    fetchMonthlyData()
  }, [monthlyFilters])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (locationSearchTimeout) {
        clearTimeout(locationSearchTimeout)
      }
      if (userSearchTimeout) {
        clearTimeout(userSearchTimeout)
      }
    }
  }, [locationSearchTimeout, userSearchTimeout])

  // Fetch monthly attendance data
  const fetchMonthlyData = async () => {
    setIsLoadingMonthly(true)
    try {
      const params: any = {
        year: monthlyFilters.year,
        month: monthlyFilters.month
      }

      if (monthlyFilters.lokasi_id !== "all") {
        params.lokasi_id = monthlyFilters.lokasi_id
      }
      if (monthlyFilters.user_search) {
        params.user_search = monthlyFilters.user_search
      }

      const data = await getMonthlyDataApi(params)
      setMonthlyData(data.data)
    } catch (error) {
      console.error("Error fetching monthly data:", error)
      toast.error("Gagal memuat data presensi bulanan")
    } finally {
      setIsLoadingMonthly(false)
    }
  }

  // Handle user search with debounce
  const handleUserSearch = (query: string) => {
    setUserSearch(query)
    
    // Clear existing timeout
    if (userSearchTimeout) {
      clearTimeout(userSearchTimeout)
    }
    
    // Set new timeout for debounce
    const timeout = setTimeout(() => {
      setMonthlyFilters(prev => ({ ...prev, user_search: query }))
    }, 500)
    
    setUserSearchTimeout(timeout)
  }

  // Handle monthly filter change
  const handleMonthlyFilterChange = (key: string, value: string) => {
    setMonthlyFilters(prev => ({ ...prev, [key]: value }))
  }

  // Export presensi harian
  const exportHarian = async () => {
    if (!filters.startDate) {
      toast.error("Tanggal mulai harus diisi untuk export harian")
      return
    }

    setIsExporting(true)
    try {
      const params = new URLSearchParams({
        tanggal: filters.startDate
      })

      // Add optional filters
      if (filters.lokasi_id && filters.lokasi_id !== "all") {
        params.append("lokasi_id", filters.lokasi_id)
      }
      if (filters.status && filters.status !== "all") {
        params.append("status", filters.status)
      }
      if (filters.search) {
        params.append("search", filters.search)
      }

      // Determine endpoint based on user level
      const endpoint = isLevel1 
        ? `/superadmin/kehadiran/export/harian?${params}`
        : `/admin/kehadiran/export/harian?${params}`

      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })

      if (!response.ok) {
        throw new Error('Gagal mengunduh file Excel')
      }

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition')
      let filename = 'Presensi_Harian.xlsx'
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      } else {
        // Create filename based on filters
        const dateStr = filters.startDate.replace(/-/g, '_')
        const locationStr = filters.lokasi_id !== "all" 
          ? `_${locations.find(loc => loc.lokasi_id.toString() === filters.lokasi_id)?.ket || 'Lokasi'}`
          : ''
        filename = `Presensi_Harian_${dateStr}${locationStr}.xlsx`
      }

      // Download file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("File Excel berhasil diunduh")
    } catch (error) {
      console.error("Error exporting harian:", error)
      toast.error("Gagal mengunduh file Excel")
    } finally {
      setIsExporting(false)
    }
  }

  // Export presensi bulanan
  const exportBulanan = async () => {
    setIsExporting(true)
    try {
      const params = new URLSearchParams({
        tahun: monthlyFilters.year,
        bulan: monthlyFilters.month
      })

      // Add optional filters
      if (monthlyFilters.lokasi_id !== "all") {
        params.append("lokasi_id", monthlyFilters.lokasi_id)
      }
      if (monthlyFilters.user_search) {
        params.append("user_id", monthlyFilters.user_search)
      }

      // Determine endpoint based on user level
      const endpoint = isLevel1 
        ? `/superadmin/kehadiran/export/bulanan?${params}`
        : `/admin/kehadiran/export/bulanan?${params}`

      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })

      if (!response.ok) {
        throw new Error('Gagal mengunduh file Excel')
      }

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition')
      let filename = 'Presensi_Bulanan.xlsx'
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      } else {
        // Create filename based on filters
        const monthNames = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ]
        const monthName = monthNames[parseInt(monthlyFilters.month) - 1]
        const locationStr = monthlyFilters.lokasi_id !== "all" 
          ? `_${locations.find(loc => loc.lokasi_id.toString() === monthlyFilters.lokasi_id)?.ket || 'Lokasi'}`
          : ''
        filename = `Presensi_Bulanan_${monthName}_${monthlyFilters.year}${locationStr}.xlsx`
      }

      // Download file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("File Excel berhasil diunduh")
    } catch (error) {
      console.error("Error exporting bulanan:", error)
      toast.error("Gagal mengunduh file Excel")
    } finally {
      setIsExporting(false)
    }
  }

  // Handle export based on active tab
  const handleExport = () => {
    if (activeTab === "harian") {
      exportHarian()
    } else {
      exportBulanan()
    }
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Presensi"
        description="Kelola data presensi karyawan"
        actions={
          <Button 
            variant="outline" 
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengekspor...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export {activeTab === "harian" ? "Harian" : "Bulanan"}
              </>
            )}
          </Button>
        }
      />

      <Tabs 
        defaultValue="harian" 
        className="w-full"
        onValueChange={(value) => setActiveTab(value)}
      >
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="harian">Harian</TabsTrigger>
          <TabsTrigger value="bulanan">Bulanan</TabsTrigger>
        </TabsList>

        <TabsContent value="harian" className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
              <div className="relative w-full md:w-[300px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari karyawan..."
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
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input 
                  type="date" 
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange("startDate", e.target.value)}
                  className="w-[180px]" 
                />
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Select value={filters.lokasi_id} onValueChange={(value) => handleFilterChange("lokasi_id", value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter Lokasi" />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Cari lokasi..."
                        value={locationSearch}
                        onChange={(e) => handleLocationSearch(e.target.value)}
                        className="pl-8 h-8 text-sm"
                      />
                    </div>
                  </div>
                  <SelectItem value="all">Semua Lokasi</SelectItem>
                  {isLoadingLocations ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm text-muted-foreground">Mencari...</span>
                    </div>
                  ) : locations.length === 0 ? (
                    <div className="py-4 text-center text-sm text-muted-foreground">
                      Tidak ada lokasi ditemukan
                    </div>
                  ) : (
                    locations.map((location) => (
                      <SelectItem key={location.lokasi_id} value={location.lokasi_id.toString()}>
                        {location.ket}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="HAP">Hadir Apel Pagi</SelectItem>
                  <SelectItem value="TAP">Tidak Apel Pagi</SelectItem>
                  <SelectItem value="HAS">Hadir Apel Sore</SelectItem>
                  <SelectItem value="CP">Cepat Pulang</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[150px]">Tanggal</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Jam Masuk</TableHead>
                  <TableHead>Jam Keluar</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Apel Pagi</TableHead>
                  <TableHead>Apel Sore</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(isLoading || loadingAttendance) ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      Memuat data presensi...
                    </TableCell>
                  </TableRow>
                ) : attendanceData.length > 0 ? (
                  attendanceData.map((record: Attendance) => (
                    <TableRow key={record.absen_id}>
                      <TableCell className="font-medium w-[150px]">{record.absen_tgl || "-"}</TableCell>
                      <TableCell>{record.User?.username || record.absen_nip}</TableCell>
                      <TableCell>{record.absen_checkin || "-"}</TableCell>
                      <TableCell>{record.absen_checkout || "-"}</TableCell>
                      <TableCell>{record.Lokasi?.ket || "-"}</TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            record.absen_kat === "HADIR"
                              ? "bg-green-100 text-green-800"
                              : record.absen_kat === "terlambat"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {record.absen_kat === "HADIR" ? "HADIR" : record.absen_kat === "terlambat" ? "Terlambat" : "Absen"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            record.absen_apel === "HAP"
                              ? "bg-green-100 text-green-800"
                              : record.absen_apel === "TAP"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.absen_apel === "HAP" ? "HAP" : record.absen_apel === "TAP" ? "TAP" : "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            record.absen_sore === "HAS"
                              ? "bg-green-100 text-green-800"
                              : record.absen_sore === "CP"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {record.absen_sore === "HAS" ? "HAS" : record.absen_sore === "CP" ? "CP" : "-"}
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
                            <DropdownMenuItem onClick={() => router.push(`/presensi/${record.absen_id}`)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Lihat Detail
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      Tidak ada data presensi yang ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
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
        </TabsContent>

                <TabsContent value="bulanan" className="space-y-4">
          {/* Summary Cards */}
          {monthlyData?.summary && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Periode: {monthlyData.period} ({monthlyData.summary.total} total presensi)
                </h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Presensi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{monthlyData.summary.total}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Hadir</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{monthlyData.summary.HADIR}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Hadir Apel Pagi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{monthlyData.summary.HAP}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Hadir Apel Sore</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">{monthlyData.summary.HAS}</div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Additional Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tidak Apel Pagi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{monthlyData.summary.TAP}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Cepat Pulang</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">{monthlyData.summary.CP}</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
              <div className="relative w-full md:w-[300px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari karyawan..."
                  className="w-full pl-8"
                  value={userSearch}
                  onChange={(e) => handleUserSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setMonthlyFilters(prev => ({ ...prev, user_search: userSearch }))
                    }
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Select value={monthlyFilters.month} onValueChange={(value) => handleMonthlyFilterChange("month", value)}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Bulan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Januari</SelectItem>
                    <SelectItem value="2">Februari</SelectItem>
                    <SelectItem value="3">Maret</SelectItem>
                    <SelectItem value="4">April</SelectItem>
                    <SelectItem value="5">Mei</SelectItem>
                    <SelectItem value="6">Juni</SelectItem>
                    <SelectItem value="7">Juli</SelectItem>
                    <SelectItem value="8">Agustus</SelectItem>
                    <SelectItem value="9">September</SelectItem>
                    <SelectItem value="10">Oktober</SelectItem>
                    <SelectItem value="11">November</SelectItem>
                    <SelectItem value="12">Desember</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={monthlyFilters.year} onValueChange={(value) => handleMonthlyFilterChange("year", value)}>
                  <SelectTrigger className="w-[100px]">
                    <SelectValue placeholder="Tahun" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 11 }, (_, i) => 2020 + i).map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Select value={monthlyFilters.lokasi_id} onValueChange={(value) => handleMonthlyFilterChange("lokasi_id", value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter Lokasi" />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Cari lokasi..."
                        value={locationSearch}
                        onChange={(e) => handleLocationSearch(e.target.value)}
                        className="pl-8 h-8 text-sm"
                      />
                    </div>
                  </div>
                  <SelectItem value="all">Semua Lokasi</SelectItem>
                  {isLoadingLocations ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm text-muted-foreground">Mencari...</span>
                    </div>
                  ) : locations.length === 0 ? (
                    <div className="py-4 text-center text-sm text-muted-foreground">
                      Tidak ada lokasi ditemukan
                    </div>
                  ) : (
                    locations.map((location) => (
                      <SelectItem key={location.lokasi_id} value={location.lokasi_id.toString()}>
                        {location.ket}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Hadir</TableHead>
                  <TableHead>HAP</TableHead>
                  <TableHead>TAP</TableHead>
                  <TableHead>HAS</TableHead>
                  <TableHead>CP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingMonthly ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Memuat data presensi bulanan...
                    </TableCell>
                  </TableRow>
                ) : monthlyData?.dailyBreakdown && monthlyData.dailyBreakdown.length > 0 ? (
                  monthlyData.dailyBreakdown.map((record: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {new Date(record.date).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="font-bold">{record.total}</TableCell>
                      <TableCell>
                        <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-800">
                          {record.HADIR}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800">
                          {record.HAP}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-100 text-red-800">
                          {record.TAP}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-purple-100 text-purple-800">
                          {record.HAS}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-orange-100 text-orange-800">
                          {record.CP}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Tidak ada data presensi bulanan yang ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Monthly Pagination */}
          {monthlyData?.dailyBreakdown && monthlyData.dailyBreakdown.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                  Menampilkan {monthlyData.dailyBreakdown.length} hari dalam periode {monthlyData.period}
                </p>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
