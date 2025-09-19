"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Plus, Search, Edit, Trash2, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { KegiatanService } from "@/lib/api-client"

// Interface untuk data kegiatan
interface Kegiatan {
  id_kegiatan: number
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
  createdAt?: string
  updatedAt?: string
}

// Interface untuk response API
interface KegiatanResponse {
  success: boolean
  data: Kegiatan[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

// Interface untuk form data
interface KegiatanFormData {
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
}

export default function KegiatanPage() {
  const router = useRouter()
  const [kegiatanList, setKegiatanList] = useState<Kegiatan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingKegiatan, setEditingKegiatan] = useState<Kegiatan | null>(null)
  const [formData, setFormData] = useState<KegiatanFormData>({
    tanggal_kegiatan: "",
    jenis_kegiatan: "",
    keterangan: ""
  })

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 10

  // Fetch kegiatan data
  const fetchKegiatan = async (page: number = 1) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await KegiatanService.getAll(page, itemsPerPage)
      setKegiatanList(response.data)
      setTotalPages(response.pagination.totalPages)
      setTotalItems(response.pagination.totalItems)
      setCurrentPage(response.pagination.currentPage)
    } catch (error) {
      console.error("Error fetching kegiatan:", error)
      setError("Gagal memuat data kegiatan. Silakan coba lagi nanti.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
    // Implement search functionality if needed
  }

  // Handle add kegiatan
  const handleAddKegiatan = () => {
    setFormData({
      tanggal_kegiatan: "",
      jenis_kegiatan: "",
      keterangan: ""
    })
    setIsAddDialogOpen(true)
  }

  // Handle edit kegiatan
  const handleEditKegiatan = (kegiatan: Kegiatan) => {
    setEditingKegiatan(kegiatan)
    setFormData({
      tanggal_kegiatan: kegiatan.tanggal_kegiatan,
      jenis_kegiatan: kegiatan.jenis_kegiatan,
      keterangan: kegiatan.keterangan
    })
    setIsEditDialogOpen(true)
  }

  // Handle delete kegiatan
  const handleDeleteKegiatan = async (id_kegiatan: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus kegiatan ini?")) {
      return
    }

    try {
      await KegiatanService.delete(id_kegiatan)
      toast.success("Kegiatan berhasil dihapus")
      fetchKegiatan(currentPage)
    } catch (error) {
      console.error("Error deleting kegiatan:", error)
      toast.error(error instanceof Error ? error.message : "Gagal menghapus kegiatan")
    }
  }

  // Handle submit add kegiatan
  const handleSubmitAdd = async () => {
    try {
      await KegiatanService.create(formData)
      toast.success("Kegiatan berhasil ditambahkan")
      setIsAddDialogOpen(false)
      setFormData({
        tanggal_kegiatan: "",
        jenis_kegiatan: "",
        keterangan: ""
      })
      fetchKegiatan(currentPage)
    } catch (error) {
      console.error("Error adding kegiatan:", error)
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan kegiatan")
    }
  }

  // Handle submit edit kegiatan
  const handleSubmitEdit = async () => {
    if (!editingKegiatan) return

    try {
      await KegiatanService.update(editingKegiatan.id_kegiatan, formData)
      toast.success("Kegiatan berhasil diperbarui")
      setIsEditDialogOpen(false)
      setEditingKegiatan(null)
      setFormData({
        tanggal_kegiatan: "",
        jenis_kegiatan: "",
        keterangan: ""
      })
      fetchKegiatan(currentPage)
    } catch (error) {
      console.error("Error updating kegiatan:", error)
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui kegiatan")
    }
  }

  // Handle form input change
  const handleInputChange = (field: keyof KegiatanFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Format date
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, "dd MMMM yyyy", { locale: id })
    } catch {
      return dateString
    }
  }

  // Get jenis kegiatan badge color
  const getJenisKegiatanBadge = (jenis: string) => {
    switch (jenis.toLowerCase()) {
      case 'rapat':
        return "bg-blue-100 text-blue-800"
      case 'pelatihan':
        return "bg-green-100 text-green-800"
      case 'seminar':
        return "bg-purple-100 text-purple-800"
      case 'workshop':
        return "bg-orange-100 text-orange-800"
      case 'meeting':
        return "bg-indigo-100 text-indigo-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Fetch data on component mount and page change
  useEffect(() => {
    fetchKegiatan(currentPage)
  }, [currentPage])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p className="text-red-500">{error}</p>
        <Button className="mt-4" onClick={() => fetchKegiatan(currentPage)}>
          Coba Lagi
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Kegiatan"
        description="Kelola jadwal kegiatan dan aktivitas"
        actions={
          <Button onClick={handleAddKegiatan}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Kegiatan
          </Button>
        }
      />

      <div className="space-y-4">
        {/* Search Bar */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari kegiatan..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Kegiatan Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Kegiatan</CardTitle>
            <CardDescription>
              Menampilkan {totalItems} kegiatan dalam {totalPages} halaman
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Jenis Kegiatan</TableHead>
                    <TableHead>Keterangan</TableHead>
                    <TableHead className="w-[100px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                        Memuat data kegiatan...
                      </TableCell>
                    </TableRow>
                  ) : kegiatanList.length > 0 ? (
                    kegiatanList.map((kegiatan) => (
                      <TableRow key={kegiatan.id_kegiatan}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {formatDate(kegiatan.tanggal_kegiatan)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getJenisKegiatanBadge(kegiatan.jenis_kegiatan)}>
                            {kegiatan.jenis_kegiatan}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-md">
                          <div className="truncate" title={kegiatan.keterangan}>
                            {kegiatan.keterangan}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <span className="sr-only">Open menu</span>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => router.push(`/kegiatan/${kegiatan.id_kegiatan}`)}>
                                <Calendar className="mr-2 h-4 w-4" />
                                Detail
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditKegiatan(kegiatan)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDeleteKegiatan(kegiatan.id_kegiatan)}
                                className="text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada data kegiatan yang ditemukan.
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
          </CardContent>
        </Card>
      </div>

      {/* Dialog Tambah Kegiatan */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Tambah Kegiatan Baru</DialogTitle>
            <DialogDescription>
              Tambahkan jadwal kegiatan baru ke dalam sistem.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tanggal_kegiatan" className="text-right">
                Tanggal
              </Label>
              <Input
                id="tanggal_kegiatan"
                type="date"
                className="col-span-3"
                value={formData.tanggal_kegiatan}
                onChange={(e) => handleInputChange("tanggal_kegiatan", e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="jenis_kegiatan" className="text-right">
                Jenis Kegiatan
              </Label>
              <Input
                id="jenis_kegiatan"
                className="col-span-3"
                value={formData.jenis_kegiatan}
                onChange={(e) => handleInputChange("jenis_kegiatan", e.target.value)}
                placeholder="Contoh: Rapat, Pelatihan, Seminar"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="keterangan" className="text-right">
                Keterangan
              </Label>
              <Textarea
                id="keterangan"
                className="col-span-3"
                value={formData.keterangan}
                onChange={(e) => handleInputChange("keterangan", e.target.value)}
                placeholder="Deskripsi detail kegiatan"
                rows={3}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSubmitAdd}>Tambah Kegiatan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Kegiatan */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Kegiatan</DialogTitle>
            <DialogDescription>
              Perbarui informasi kegiatan yang dipilih.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit_tanggal_kegiatan" className="text-right">
                Tanggal
              </Label>
              <Input
                id="edit_tanggal_kegiatan"
                type="date"
                className="col-span-3"
                value={formData.tanggal_kegiatan}
                onChange={(e) => handleInputChange("tanggal_kegiatan", e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit_jenis_kegiatan" className="text-right">
                Jenis Kegiatan
              </Label>
              <Input
                id="edit_jenis_kegiatan"
                className="col-span-3"
                value={formData.jenis_kegiatan}
                onChange={(e) => handleInputChange("jenis_kegiatan", e.target.value)}
                placeholder="Contoh: Rapat, Pelatihan, Seminar"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit_keterangan" className="text-right">
                Keterangan
              </Label>
              <Textarea
                id="edit_keterangan"
                className="col-span-3"
                value={formData.keterangan}
                onChange={(e) => handleInputChange("keterangan", e.target.value)}
                placeholder="Deskripsi detail kegiatan"
                rows={3}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSubmitEdit}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 