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
import { Label } from "@/components/ui/label"
import { PageHeader } from "@/components/page-header"
import { Eye, MapPin, MoreHorizontal, Plus, Search, Users, Edit } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { LocationService, useApiCall, handleApiError } from "@/lib/api-client"

// Tipe data untuk lokasi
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
  createdAt: string
  updatedAt: string
}



export default function LokasiPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [locations, setLocations] = useState<Location[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [totalItems, setTotalItems] = useState(0)
  const [statusFilter, setStatusFilter] = useState("all")
  const [isSearching, setIsSearching] = useState(false)

  // API hooks
  const { execute: fetchLocations, loading: locationsLoading } = useApiCall(LocationService.getLocations)
  const { execute: searchLocations, loading: searchLoading } = useApiCall(LocationService.searchLocations)

  // Fetch data lokasi
  const loadLocations = async (page: number) => {
      try {
      const response = await fetchLocations(page, itemsPerPage)
      setLocations(response.data)
      setTotalPages(response.pagination.totalPages)
      setTotalItems(response.pagination.totalItems)
      setCurrentPage(response.pagination.currentPage)
      setItemsPerPage(response.pagination.itemsPerPage)
    } catch (error) {
      toast.error(handleApiError(error))
    }
  }

  // Search locations
  const performSearch = async (page: number = 1) => {
    if (!searchQuery.trim()) {
      setIsSearching(false)
      loadLocations(page)
      return
    }

    try {
      setIsSearching(true)
      const response = await searchLocations(searchQuery, page, itemsPerPage)
      setLocations(response.data)
      setTotalPages(response.pagination.totalPages)
      setTotalItems(response.pagination.totalItems)
      setCurrentPage(response.pagination.currentPage)
      setItemsPerPage(response.pagination.itemsPerPage)
      } catch (error) {
      toast.error(handleApiError(error))
      } finally {
      setIsSearching(false)
    }
  }



  // Efek untuk mengambil data saat komponen dimuat atau halaman berubah
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(currentPage)
    } else {
      loadLocations(currentPage)
    }
  }, [currentPage])

  // Handle perubahan halaman
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle pencarian
  const handleSearch = () => {
    setCurrentPage(1) // Reset to first page when searching
    performSearch(1)
  }

  // Handle reset pencarian
  const handleResetSearch = () => {
    setSearchQuery("")
    setCurrentPage(1)
    setIsSearching(false)
    loadLocations(1)
  }

  // Lihat detail lokasi
  const viewLocationDetails = (id: number) => {
    router.push(`/lokasi/${id}`)
  }

  // Filter lokasi berdasarkan status (client-side filtering)
  const filteredLocations = locations.filter((location) => {
    if (statusFilter === "all") return true
    if (statusFilter === "active") return location.status === true
    if (statusFilter === "inactive") return location.status === false
    return true
  })

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Lokasi"
        description="Kelola lokasi presensi"
        actions={
          <Button onClick={() => router.push("/lokasi/add")}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Lokasi
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari lokasi..."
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
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Tidak Aktif</SelectItem>
            </SelectContent>
          </Select>
          {searchQuery && (
            <Button variant="outline" onClick={handleResetSearch}>
              Reset
            </Button>
          )}
          <Button onClick={handleSearch} disabled={searchLoading}>
            {searchLoading ? "Mencari..." : "Cari"}
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Keterangan</TableHead>
              <TableHead>Latitude</TableHead>
              <TableHead>Longitude</TableHead>
              <TableHead>Radius (km)</TableHead>
              <TableHead>ID SKPD</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {locationsLoading || searchLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  {searchLoading ? "Mencari..." : "Memuat data..."}
                </TableCell>
              </TableRow>
            ) : filteredLocations.length > 0 ? (
              filteredLocations.map((location) => (
                <TableRow key={location.lokasi_id}>
                  <TableCell>{location.ket}</TableCell>
                  <TableCell>{location.lat}</TableCell>
                  <TableCell>{location.lng}</TableCell>
                  <TableCell>{location.range}</TableCell>
                  <TableCell>{location.id_skpd}</TableCell>
                  <TableCell>
                    <div
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        location.status ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {location.status ? "Aktif" : "Tidak Aktif"}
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
                        <DropdownMenuItem onClick={() => viewLocationDetails(location.lokasi_id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/lokasi/${location.lokasi_id}/edit`)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Hapus</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  {searchQuery ? "Tidak ada lokasi yang ditemukan untuk pencarian ini." : "Tidak ada lokasi yang ditemukan."}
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


    </div>
  )
}