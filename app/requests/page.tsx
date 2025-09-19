"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { PageHeader } from "@/components/page-header"
import { toast } from "sonner"
import { Check, X, Eye, Clock, Smartphone } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { getServiceByLevel, useApiCall, AuthService } from "@/lib/api-client"

// Definisi tipe untuk data reset request
interface ResetRequest {
  id: number
  user_id: number
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  admin_response: string | null
  approved_by: number | null
  approved_at: string | null
  created_at: string
  updated_at: string
  user: {
    id: number
    username: string
    email: string | null
    level: string
    id_opd: number | null
    id_upt: number | null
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
  admin: {
    id: number
    username: string
    email: string | null
  } | null
}

export default function DeviceResetRequestsPage() {
  const [requests, setRequests] = useState<ResetRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  
  // Dialog state
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<ResetRequest | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [adminResponse, setAdminResponse] = useState("")

  // Get services based on user level
  const services = getServiceByLevel()
  const user = AuthService.getCurrentUser()
  
  // Using api client hooks
  const { execute: getResetRequestsApi } = useApiCall(services.DeviceResetService.getResetRequests)
  const { execute: updateRequestStatusApi } = useApiCall(services.DeviceResetService.updateResetRequestStatus)

  // Fungsi untuk mengambil data reset requests
  const fetchResetRequests = async (page: number) => {
    setIsLoading(true)
    try {
      const params: any = {
        page,
        limit: itemsPerPage
      }
      
      if (statusFilter !== "all") {
        params.status = statusFilter
      }
      
      const data = await getResetRequestsApi(params)
      setRequests(data.data)
      setTotalPages(data.pagination.totalPages)
      setTotalItems(data.pagination.total)
      setCurrentPage(data.pagination.page)
      setItemsPerPage(data.pagination.limit)
    } catch (error: any) {
      console.error("Error fetching reset requests:", error)
      toast.error("Gagal mengambil data permintaan reset device")
    } finally {
      setIsLoading(false)
    }
  }

  // Efek untuk mengambil data saat komponen dimuat atau halaman berubah
  useEffect(() => {
    fetchResetRequests(currentPage)
  }, [currentPage, statusFilter])

  // Handle perubahan halaman
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Handle filter status
  const handleStatusFilter = (status: string) => {
    setStatusFilter(status)
    setCurrentPage(1)
  }

  // Handle detail dialog
  const handleViewDetail = (request: ResetRequest) => {
    setSelectedRequest(request)
    setIsDetailDialogOpen(true)
  }

  // Handle action dialog
  const handleAction = (request: ResetRequest, type: 'approve' | 'reject') => {
    setSelectedRequest(request)
    setActionType(type)
    setAdminResponse("")
    setIsActionDialogOpen(true)
  }

  // Submit action
  const handleSubmitAction = async () => {
    if (!selectedRequest || !actionType) return

    try {
      await updateRequestStatusApi(selectedRequest.id, {
        status: actionType === 'approve' ? 'approved' : 'rejected',
        admin_response: adminResponse || undefined
      })
      
      toast.success(`Permintaan reset device berhasil ${actionType === 'approve' ? 'disetujui' : 'ditolak'}`)
      
      // Refresh data
      fetchResetRequests(currentPage)
      
      setIsActionDialogOpen(false)
      setSelectedRequest(null)
      setActionType(null)
      setAdminResponse("")
    } catch (error: any) {
      console.error("Error updating request status:", error)
      toast.error(error.message || "Gagal memperbarui status permintaan")
    }
  }

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" />Menunggu</Badge>
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><Check className="w-3 h-3 mr-1" />Disetujui</Badge>
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><X className="w-3 h-3 mr-1" />Ditolak</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  // Filter requests based on search query
  const filteredRequests = requests.filter((request) => {
    if (!searchQuery.trim()) return true
    
    const query = searchQuery.toLowerCase()
    return (
      request.user.username.toLowerCase().includes(query) ||
      request.user.email?.toLowerCase().includes(query) ||
      request.id.toString().includes(query)
    )
  })

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Permintaan Reset Device"
        description="Kelola permintaan reset device dari pengguna"
        actions={
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-muted-foreground">
              Total: {totalItems} permintaan
            </span>
          </div>
        }
      />

      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-sm text-blue-800">
          <strong>Informasi:</strong> Halaman ini menampilkan permintaan reset device dari pengguna. 
          Admin dapat menyetujui atau menolak permintaan tersebut. Setelah disetujui, pengguna harus login ulang di device baru.
        </div>
      </div>

      {/* Filter dan Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Cari berdasarkan username, email, atau ID..."
            className="w-full max-w-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => handleStatusFilter("all")}
          >
            Semua
          </Button>
          <Button
            variant={statusFilter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => handleStatusFilter("pending")}
          >
            Menunggu
          </Button>
          <Button
            variant={statusFilter === "approved" ? "default" : "outline"}
            size="sm"
            onClick={() => handleStatusFilter("approved")}
          >
            Disetujui
          </Button>
          <Button
            variant={statusFilter === "rejected" ? "default" : "outline"}
            size="sm"
            onClick={() => handleStatusFilter("rejected")}
          >
            Ditolak
          </Button>
        </div>
      </div>

      {/* Tabel */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Pengguna</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Alasan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal Permintaan</TableHead>
              <TableHead>Tanggal Diproses</TableHead>
              <TableHead>Admin</TableHead>
              <TableHead className="w-[100px]">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  Memuat data...
                </TableCell>
              </TableRow>
            ) : filteredRequests.length > 0 ? (
              filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.user.nama || request.user.username}</div>
                      <div className="text-sm text-muted-foreground">{request.user.nip || request.user.username}</div>
                      {request.user.email && (
                        <div className="text-xs text-muted-foreground">{request.user.email}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {request.user.level === "1"
                      ? "Admin"
                      : request.user.level === "2"
                      ? "Admin OPD"
                      : request.user.level === "3"
                      ? "Admin UPT"
                      : request.user.level === "4"
                      ? "User"
                      : request.user.level === "11"
                      ? "Pegawai"
                      : request.user.level}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate" title={request.reason}>
                      {request.reason || "Tidak ada alasan"}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>
                    {new Date(request.created_at).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </TableCell>
                  <TableCell>
                    {request.approved_at ? (
                      new Date(request.approved_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    {request.admin ? (
                      <div>
                        <div className="font-medium">{request.admin.username}</div>
                        {request.admin.email && (
                          <div className="text-sm text-muted-foreground">{request.admin.email}</div>
                        )}
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-2"
                        onClick={() => handleViewDetail(request)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  Tidak ada permintaan reset device yang ditemukan.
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

      {/* Dialog Detail */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Permintaan Reset Device</DialogTitle>
            <DialogDescription>
              Informasi lengkap permintaan reset device dari pengguna
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-6">
              {/* Informasi Permintaan */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informasi Permintaan</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">ID Permintaan</Label>
                    <div className="text-sm font-mono bg-muted/50 p-2 rounded">{selectedRequest.id}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                    <div>{getStatusBadge(selectedRequest.status)}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Tanggal Permintaan</Label>
                    <div className="text-sm">
                      {new Date(selectedRequest.created_at).toLocaleString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Tanggal Diproses</Label>
                    <div className="text-sm">
                      {selectedRequest.approved_at ? (
                        new Date(selectedRequest.approved_at).toLocaleString('id-ID', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })
                      ) : (
                        <span className="text-muted-foreground">Belum diproses</span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Tanggal Update</Label>
                    <div className="text-sm">
                      {new Date(selectedRequest.updated_at).toLocaleString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">ID Admin yang Memproses</Label>
                    <div className="text-sm">
                      {selectedRequest.approved_by ? (
                        <span className="font-mono bg-muted/50 p-1 rounded">{selectedRequest.approved_by}</span>
                      ) : (
                        <span className="text-muted-foreground">Belum diproses</span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Alasan Permintaan */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Alasan Permintaan</Label>
                  <div className="text-sm bg-muted/50 p-3 rounded border">
                    {selectedRequest.reason || "Tidak ada alasan yang diberikan"}
                  </div>
                </div>
              </div>

              {/* Informasi Pengguna */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informasi Pengguna</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Nama Lengkap</Label>
                    <div className="text-sm font-medium">{selectedRequest.user.nama || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">NIP</Label>
                    <div className="text-sm font-mono">{selectedRequest.user.nip || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                    <div className="text-sm">{selectedRequest.user.email || "-"}</div>
                  </div>

                  
                </div>
              </div>

              {/* Informasi Kepegawaian */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informasi Kepegawaian</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Kode SKPD</Label>
                    <div className="text-sm font-mono">{selectedRequest.user.kdskpd || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Nama SKPD</Label>
                    <div className="text-sm">{selectedRequest.user.skpd?.nmskpd || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Kode Satker</Label>
                    <div className="text-sm font-mono">{selectedRequest.user.kdsatker || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Nama Satker</Label>
                    <div className="text-sm">{selectedRequest.user.satker?.nmsatker || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Bidang</Label>
                    <div className="text-sm">{selectedRequest.user.bidang?.nmbidang || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Jenis Jabatan</Label>
                    <div className="text-sm">{selectedRequest.user.jenis_jabatan || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Pangkat</Label>
                    <div className="text-sm">{selectedRequest.user.kdpangkat || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Jenis Kelamin</Label>
                    <div className="text-sm">{selectedRequest.user.kdjenkel === 1 ? "Laki-laki" : selectedRequest.user.kdjenkel === 2 ? "Perempuan" : "-"}</div>
                  </div>
                </div>
              </div>


              {/* Informasi Admin */}
              {selectedRequest.admin && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Admin yang Memproses</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-muted-foreground">Admin ID</Label>
                      <div className="text-sm font-mono bg-muted/50 p-2 rounded">{selectedRequest.admin.id}</div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-muted-foreground">Username Admin</Label>
                      <div className="text-sm font-medium">{selectedRequest.admin.username}</div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-muted-foreground">Email Admin</Label>
                      <div className="text-sm">{selectedRequest.admin.email || "-"}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Response Admin */}
              {selectedRequest.admin_response && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Response Admin</h3>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Catatan/Alasan</Label>
                    <div className="text-sm bg-muted/50 p-3 rounded border">
                      {selectedRequest.admin_response}
                    </div>
                  </div>
                </div>
              )}

              {/* Aksi untuk status pending */}
              {selectedRequest.status === 'pending' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Aksi</h3>
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={() => {
                        setIsDetailDialogOpen(false)
                        handleAction(selectedRequest, 'approve')
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Setujui
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setIsDetailDialogOpen(false)
                        handleAction(selectedRequest, 'reject')
                      }}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Tolak
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Aksi */}
      <Dialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' ? 'Setujui' : 'Tolak'} Permintaan Reset Device
            </DialogTitle>
            <DialogDescription>
              {actionType === 'approve' 
                ? 'Setujui permintaan reset device. Pengguna akan di-logout dari semua device dan harus login ulang.'
                : 'Tolak permintaan reset device dengan memberikan alasan.'
              }
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-sm">
                  <div className="font-medium">Detail Permintaan:</div>
                  <div>ID: {selectedRequest.id}</div>
                  <div>Pengguna: {selectedRequest.user.username}</div>
                  <div>Email: {selectedRequest.user.email || "-"}</div>
                  <div>Level: {selectedRequest.user.level}</div>
                  <div>Tanggal: {new Date(selectedRequest.created_at).toLocaleString('id-ID')}</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="admin_response">
                  {actionType === 'approve' ? 'Catatan (Opsional)' : 'Alasan Penolakan'}
                </Label>
                <Textarea
                  id="admin_response"
                  placeholder={
                    actionType === 'approve' 
                      ? 'Tambahkan catatan untuk pengguna...'
                      : 'Berikan alasan penolakan...'
                  }
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsActionDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleSubmitAction}
              variant={actionType === 'approve' ? 'default' : 'destructive'}
            >
              {actionType === 'approve' ? 'Setujui' : 'Tolak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
