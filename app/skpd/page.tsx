"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/page-header"
import { AuthWrapper } from "@/components/auth-wrapper"
import { getServiceByLevel, useApiCall } from "@/lib/api-client"
import { toast } from "sonner"
import { Eye, Search, Building2, Users, UserCheck } from "lucide-react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Badge } from "@/components/ui/badge"

// Definisi tipe untuk data SKPD
interface Skpd {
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
    kategori: number
  }>
}



// Definisi tipe untuk respons API
interface ApiResponse {
  data: Skpd[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
  }
}

// URL base API - removed, using API client now

function SkpdPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState("all")
  const [skpdList, setSkpdList] = useState<Skpd[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [totalItems, setTotalItems] = useState(0)

  // Get services based on user level
  const services = getServiceByLevel()
  
  // Using API client hooks
  const { execute: getSkpdApi, loading: loadingSkpd } = useApiCall(services.SkpdService.getSkpd)
  const { execute: getSkpdByStatusApi, loading: loadingSkpdByStatus } = useApiCall(services.SkpdService.getSkpdByStatus)
  const { execute: searchSkpdApi, loading: loadingSearch } = useApiCall(services.SkpdService.searchSkpd)

  // Fungsi untuk mengambil data SKPD
  const fetchSkpdList = async (page: number) => {
    setIsLoading(true)
    try {
      let data
      if (statusFilter !== "all") {
        data = await getSkpdByStatusApi(statusFilter, page, itemsPerPage)
      } else {
        data = await getSkpdApi(page, itemsPerPage)
      }
      
      setSkpdList(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.totalItems)
      setCurrentPage(data.pagination.currentPage)
      setItemsPerPage(data.pagination.itemsPerPage)
    } catch (error: any) {
      console.error("Error fetching SKPD:", error)
      toast.error("Gagal mengambil data SKPD")
    } finally {
      setIsLoading(false)
    }
  }

  // Fungsi untuk mencari SKPD
  const searchSkpd = async () => {
    if (!searchQuery.trim()) {
      fetchSkpdList(1)
      return
    }

    setIsLoading(true)
    try {
      const data = await searchSkpdApi(searchQuery, 1, 100)
      const skpdData = data.data || []
      
      setSkpdList(skpdData)
      setTotalPages(1)
      setCurrentPage(1)
      setTotalItems(skpdData.length)
    } catch (error: any) {
      console.error("Error searching SKPD:", error)
      toast.error("Gagal mencari SKPD")
    } finally {
      setIsLoading(false)
    }
  }

  // Efek untuk mengambil data saat komponen dimuat atau halaman berubah
  useEffect(() => {
    if (searchQuery.trim()) {
      searchSkpd()
    } else {
      fetchSkpdList(currentPage)
    }
  }, [currentPage, statusFilter])

  // Handle perubahan halaman
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle pencarian
  const handleSearch = () => {
    searchSkpd()
  }

  // Handle reset pencarian
  const handleResetSearch = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setCurrentPage(1)
    fetchSkpdList(1)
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

  return (
    <div className="flex flex-col">
      <PageHeader
        title="SKPD"
        description="Kelola data Satuan Kerja Perangkat Daerah dengan informasi karyawan dan admin"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              // TODO: Implement export SKPD data
              toast.error("Fitur export data SKPD belum diimplementasikan")
            }}>
              <Building2 className="mr-2 h-4 w-4" />
              Export Data
            </Button>
            <Button onClick={() => {
              // TODO: Implement add SKPD
              toast.error("Fitur tambah SKPD belum diimplementasikan")
            }}>
              <Building2 className="mr-2 h-4 w-4" />
              Tambah SKPD
            </Button>
          </div>
        }
      />

      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-sm text-blue-800">
          <strong>Informasi SKPD:</strong> Menampilkan data Satuan Kerja Perangkat Daerah dengan informasi jumlah karyawan, 
          jumlah admin, dan status keaktifan. Data terintegrasi dengan sistem kepegawaian dan administrasi.
          <br />
          <strong>Filter:</strong> Gunakan filter Status untuk melihat SKPD aktif/tidak aktif, 
          dan search untuk mencari berdasarkan kode atau nama SKPD.
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari berdasarkan kode atau nama SKPD..."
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="Aktif">Aktif</SelectItem>
              <SelectItem value="NonAktif">Tidak Aktif</SelectItem>
            </SelectContent>
          </Select>
          
          {searchQuery && (
            <Button variant="outline" onClick={handleResetSearch}>
              Reset
            </Button>
          )}
          <Button onClick={handleSearch}>Cari</Button>
        </div>
      </div>

      <div className="mb-4 p-4 bg-muted/50 rounded-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div className="text-sm text-muted-foreground">
            Menampilkan {skpdList.length} dari {totalItems} SKPD
            {statusFilter !== "all" && (
              <span className="ml-2">
                (Filter: {statusFilter})
              </span>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Halaman {currentPage} dari {totalPages}
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          <strong>Status SKPD:</strong> "Aktif" berarti SKPD masih beroperasi, 
          "Tidak Aktif" berarti SKPD sudah tidak beroperasi atau digabung.
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode SKPD</TableHead>
              <TableHead>Nama SKPD</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Jumlah Karyawan</TableHead>
              <TableHead>Jumlah Admin</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(isLoading || loadingSkpd || loadingSkpdByStatus || loadingSearch) ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : skpdList.length > 0 ? (
              skpdList.map((skpd) => (
                <TableRow key={skpd.KDSKPD}>
                  <TableCell className="font-medium">{skpd.KDSKPD}</TableCell>
                  <TableCell className="max-w-xs truncate">{skpd.NMSKPD}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={skpd.StatusSKPD === "Aktif" ? "default" : "secondary"}
                      className={skpd.StatusSKPD === "Aktif" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                    >
                      {skpd.StatusSKPD}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-500" />
                      <span>{skpd.employee_count}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-green-500" />
                      <span>{skpd.admin_count}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => router.push(`/skpd/${skpd.KDSKPD}`)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Detail
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Tidak ada data SKPD yang ditemukan.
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
          <strong>Catatan:</strong> Data SKPD ini terintegrasi dengan sistem kepegawaian dan administrasi. 
          Perubahan pada informasi SKPD akan mempengaruhi data kepegawaian di seluruh sistem.
          <br />
          <strong>Jumlah Karyawan:</strong> Diambil dari database master kepegawaian (mstpegawai).
          <br />
          <strong>Jumlah Admin:</strong> Diambil dari database administrasi (adm_opd + user).
          <br />
          <strong>Status SKPD:</strong> "Aktif" berarti SKPD masih beroperasi, 
          "Tidak Aktif" berarti SKPD sudah tidak beroperasi atau digabung.
        </div>
      </div>


    </div>
  )
}

export default function SkpdPageWithAuth() {
  return (
    <AuthWrapper>
      <SkpdPage />
    </AuthWrapper>
  )
} 