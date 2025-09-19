"use client"

import { useState, useEffect, use, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowLeft, Edit, Calendar, FileText, MapPin, Plus, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { KegiatanService, LocationService, SkpdService, useApiCall } from "@/lib/api-client"
import { format } from "date-fns"
import { id } from "date-fns/locale"

// Interface untuk data kegiatan
interface Kegiatan {
  id_kegiatan: number
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
  createdAt?: string
  updatedAt?: string
}

// Interface untuk data lokasi
interface Lokasi {
  lokasi_id: number
  lat: number
  lng: number
  ket: string
  status: boolean
  range: number
  skpd_list: string[]
}

interface KegiatanLokasiResponse {
  jadwal_kegiatan: {
    id_kegiatan: number
    tanggal_kegiatan: string
    jenis_kegiatan: string
    keterangan: string
  }
  lokasi_list: Lokasi[]
  total_lokasi: number
}

// Interface untuk data SKPD
interface Skpd {
  KDSKPD: string
  NMSKPD: string
  StatusSKPD: string
}

// Interface untuk form data
interface KegiatanFormData {
  tanggal_kegiatan: string
  jenis_kegiatan: string
  keterangan: string
}

export default function KegiatanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const kegiatanId = Number.parseInt(resolvedParams.id)
  const [kegiatanData, setKegiatanData] = useState<Kegiatan | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [formData, setFormData] = useState<KegiatanFormData>({
    tanggal_kegiatan: "",
    jenis_kegiatan: "",
    keterangan: ""
  })

  // State untuk lokasi
  const [lokasiList, setLokasiList] = useState<Lokasi[]>([])
  const [isLoadingLokasi, setIsLoadingLokasi] = useState(false)
  const [isAddLokasiDialogOpen, setIsAddLokasiDialogOpen] = useState(false)
  const [selectedLokasiId, setSelectedLokasiId] = useState<number | null>(null)
  const [selectedSkpdCodes, setSelectedSkpdCodes] = useState<string[]>([])
  const [allLokasi, setAllLokasi] = useState<Lokasi[]>([])
  const [allSkpd, setAllSkpd] = useState<Skpd[]>([])
  const [isLoadingLokasiData, setIsLoadingLokasiData] = useState(false)
  const [isLoadingSkpdData, setIsLoadingSkpdData] = useState(false)
  const [lokasiSearch, setLokasiSearch] = useState("")
  const [skpdSearch, setSkpdSearch] = useState("")

  // Debounced search function
  const debouncedLokasiSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout
      return (query: string) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          if (query.trim()) {
            fetchLokasiData(query.trim())
          } else {
            fetchLokasiData()
          }
        }, 300) // Reduced delay for better responsiveness
      }
    })(),
    []
  )

  // Handle lokasi search change
  const handleLokasiSearchChange = (value: string) => {
    setLokasiSearch(value)
    debouncedLokasiSearch(value)
  }

  // Fetch kegiatan data
  const fetchKegiatanData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await KegiatanService.getById(kegiatanId)
      setKegiatanData(response.data)
    } catch (error) {
      console.error("Error fetching kegiatan data:", error)
      setError("Gagal memuat data kegiatan. Silakan coba lagi nanti.")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle edit kegiatan
  const handleEditKegiatan = () => {
    if (!kegiatanData) return
    
    setFormData({
      tanggal_kegiatan: kegiatanData.tanggal_kegiatan,
      jenis_kegiatan: kegiatanData.jenis_kegiatan,
      keterangan: kegiatanData.keterangan
    })
    setIsEditDialogOpen(true)
  }

  // Handle submit edit
  const handleSubmitEdit = async () => {
    try {
      await KegiatanService.update(kegiatanId, formData)
      toast.success("Kegiatan berhasil diperbarui")
      setIsEditDialogOpen(false)
      fetchKegiatanData()
    } catch (error) {
      console.error("Error updating kegiatan:", error)
      toast.error("Gagal memperbarui kegiatan")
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

  // Fetch data on component mount
  useEffect(() => {
    if (kegiatanId) {
      fetchKegiatanData()
      fetchLokasiKegiatan()
    }
  }, [kegiatanId])

  // Fetch lokasi data untuk dialog tambah lokasi
  const fetchLokasiData = async (searchQuery?: string) => {
    try {
      setIsLoadingLokasiData(true)
      
      // Fetch lokasi dengan search menggunakan LocationService
      const response = searchQuery 
        ? await LocationService.searchLocations(searchQuery, 1, 50)
        : await LocationService.getLocations(1, 50)
      
      if (response.success || response.data) {
        setAllLokasi(response.data || [])
      }
    } catch (error) {
      console.error('Error fetching lokasi data:', error)
      toast("Gagal memuat data lokasi")
    } finally {
      setIsLoadingLokasiData(false)
    }
  }

  // Fetch lokasi kegiatan untuk menampilkan di tabel
  const fetchLokasiKegiatan = async () => {
    try {
      setIsLoadingLokasi(true)
      const response = await KegiatanService.getLokasiByKegiatanId(kegiatanId)
      
      if (response.success) {
        setLokasiList(response.data.lokasi_list)
      } else {
        toast(response.error || "Gagal memuat data lokasi kegiatan")
      }
    } catch (error) {
      console.error('Error fetching lokasi kegiatan:', error)
      toast("Gagal memuat data lokasi kegiatan")
    } finally {
      setIsLoadingLokasi(false)
    }
  }

  // Handle add lokasi to kegiatan
  const handleAddLokasiToKegiatan = () => {
    // Reset selections
    setSelectedLokasiId(null)
    setSelectedSkpdCodes([])
    setLokasiSearch("")
    setSkpdSearch("")
    
    // Fetch lokasi dan SKPD data if not already loaded
    if (allLokasi.length === 0) {
      fetchLokasiData()
    }
    if (allSkpd.length === 0) {
      fetchSkpdData()
    }
    
    // Open dialog
    setIsAddLokasiDialogOpen(true)
  }

  // Handle submit add lokasi
  const handleSubmitAddLokasi = async () => {
    if (!selectedLokasiId) {
      toast("Pilih lokasi terlebih dahulu")
      return
    }
    
    try {
      const response = await KegiatanService.addLokasiToKegiatan(kegiatanId, {
        lokasi_id: selectedLokasiId,
        kdskpd_list: selectedSkpdCodes
      })
      
      if (response.success) {
        toast("Lokasi berhasil ditambahkan ke kegiatan")
        setIsAddLokasiDialogOpen(false)
        setSelectedLokasiId(null)
        setSelectedSkpdCodes([])
        setLokasiSearch("")
        setSkpdSearch("")
        // Refresh lokasi list
        fetchLokasiKegiatan()
      } else {
        toast("Gagal menambahkan lokasi ke kegiatan")
      }
    } catch (error) {
      console.error('Error adding lokasi to kegiatan:', error)
      toast("Gagal menambahkan lokasi ke kegiatan")
    }
  }

  // Handle remove lokasi from kegiatan
  const handleRemoveLokasiFromKegiatan = async (lokasiId: number) => {
    try {
      const response = await KegiatanService.removeLokasiFromKegiatan(kegiatanId, lokasiId)
      
      if (response.success) {
        toast("Lokasi berhasil dihapus dari kegiatan")
        // Refresh lokasi list
        fetchLokasiKegiatan()
      } else {
        toast("Gagal menghapus lokasi dari kegiatan")
      }
    } catch (error) {
      console.error('Error removing lokasi from kegiatan:', error)
      toast("Gagal menghapus lokasi dari kegiatan")
    }
  }

  // API hooks
  const { execute: searchSkpdApi } = useApiCall(SkpdService.searchSkpd)
  const { execute: getSkpdApi } = useApiCall(SkpdService.getSkpd)

  // Fetch SKPD data dengan search
  const fetchSkpdData = async (searchQuery?: string) => {
    try {
      setIsLoadingSkpdData(true)
      
      // Gunakan SkpdService dengan Bearer token authentication
      const skpdData = searchQuery 
        ? await searchSkpdApi(searchQuery, 1, 100)
        : await getSkpdApi(1, 100)
      
      if (skpdData?.data) {
        setAllSkpd(skpdData.data)
      }
    } catch (error) {
      console.error('Error fetching SKPD data:', error)
      toast("Gagal memuat data SKPD")
    } finally {
      setIsLoadingSkpdData(false)
    }
  }

  // Debounced SKPD search function
  const debouncedSkpdSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout
      return (query: string) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          if (query.trim()) {
            fetchSkpdData(query.trim())
          } else {
            fetchSkpdData()
          }
        }, 300) // Reduced delay for better responsiveness
      }
    })(),
    []
  )

  // Handle SKPD search change
  const handleSkpdSearchChange = (value: string) => {
    setSkpdSearch(value)
    debouncedSkpdSearch(value)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Memuat data kegiatan...</p>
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

  if (!kegiatanData) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Data kegiatan tidak ditemukan</p>
        <Button className="mt-4" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Detail Kegiatan"
        description="Informasi lengkap kegiatan"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
            <Button onClick={handleEditKegiatan}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Informasi Utama */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Informasi Kegiatan
            </CardTitle>
            <CardDescription>Detail lengkap kegiatan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500">ID Kegiatan:</span>
                <span className="text-sm font-semibold">#{kegiatanData.id_kegiatan}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500">Tanggal:</span>
                <span className="text-sm font-semibold">{formatDate(kegiatanData.tanggal_kegiatan)}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500">Jenis Kegiatan:</span>
                <Badge className={getJenisKegiatanBadge(kegiatanData.jenis_kegiatan)}>
                  {kegiatanData.jenis_kegiatan}
                </Badge>
              </div>
              
              <div className="flex justify-between items-start">
                <span className="text-sm font-medium text-gray-500">Keterangan:</span>
                <span className="text-sm text-right max-w-xs">{kegiatanData.keterangan}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Keterangan Lengkap */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Keterangan Lengkap
            </CardTitle>
            <CardDescription>Deskripsi detail kegiatan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {kegiatanData.keterangan}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lokasi Kegiatan */}
      <div className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Lokasi Kegiatan
              </CardTitle>
              <CardDescription>Lokasi yang terkait dengan kegiatan ini</CardDescription>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button size="sm" onClick={handleAddLokasiToKegiatan}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Lokasi
              </Button>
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
                    <TableHead className="w-[100px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingLokasi ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                        Memuat data lokasi...
                      </TableCell>
                    </TableRow>
                  ) : lokasiList.length > 0 ? (
                    lokasiList.map((lokasi) => (
                      <TableRow key={lokasi.lokasi_id}>
                        <TableCell className="font-medium">{lokasi.ket}</TableCell>
                        <TableCell>
                          {lokasi.skpd_list.length > 0 ? (
                            <div className="space-y-1">
                              {lokasi.skpd_list.map((skpdCode, index) => {
                                const skpdInfo = allSkpd.find(skpd => skpd.KDSKPD === skpdCode)
                                return (
                                  <div key={index} className="text-xs">
                                    {skpdCode} - {skpdInfo?.NMSKPD || 'SKPD tidak ditemukan'}
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Tidak ada SKPD</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              lokasi.status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {lokasi.status ? "Aktif" : "Tidak Aktif"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveLokasiFromKegiatan(lokasi.lokasi_id)}
                          >
                            Hapus
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                        Tidak ada lokasi yang terkait dengan kegiatan ini.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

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

      {/* Dialog Tambah Lokasi ke Kegiatan */}
      <Dialog open={isAddLokasiDialogOpen} onOpenChange={setIsAddLokasiDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Tambah Lokasi ke Kegiatan
            </DialogTitle>
            <DialogDescription>
              Pilih lokasi dan SKPD yang akan ditambahkan ke kegiatan ini.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* Pilih Lokasi */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">Pilih Lokasi</label>
              </div>
              <Input
                placeholder="Cari lokasi..."
                value={lokasiSearch}
                onChange={(e) => handleLokasiSearchChange(e.target.value)}
                className="w-full"
              />
              <div className="border rounded-lg overflow-hidden">
                <div className="max-h-48 overflow-y-auto">
                  {isLoadingLokasiData && (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                        <span className="text-sm">
                          {lokasiSearch ? 'Mencari lokasi...' : 'Memuat lokasi...'}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {!isLoadingLokasiData && allLokasi.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <MapPin className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {lokasiSearch ? 'Tidak ada lokasi yang ditemukan' : 'Tidak ada lokasi tersedia'}
                      </p>
                    </div>
                  )}
                  
                  {allLokasi.map((lokasi) => (
                    <div
                      key={lokasi.lokasi_id}
                      className={`flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors cursor-pointer border-b last:border-b-0 ${
                        selectedLokasiId === lokasi.lokasi_id ? 'bg-muted' : ''
                      }`}
                      onClick={() => setSelectedLokasiId(lokasi.lokasi_id)}
                    >
                      <div className="flex items-center justify-center w-5 h-5">
                        <input
                          type="radio"
                          checked={selectedLokasiId === lokasi.lokasi_id}
                          onChange={() => setSelectedLokasiId(lokasi.lokasi_id)}
                          className="rounded"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{lokasi.ket}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {lokasi.lat} - {lokasi.lng}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pilih SKPD */}
            {selectedLokasiId && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <label className="text-sm font-medium">Pilih SKPD</label>
                </div>
                <Input
                  placeholder="Cari SKPD..."
                  value={skpdSearch}
                  onChange={(e) => handleSkpdSearchChange(e.target.value)}
                  className="w-full"
                />
                <div className="border rounded-lg overflow-hidden">
                  <div className="max-h-48 overflow-y-auto">
                    {isLoadingSkpdData ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                          <span className="text-sm">
                            {skpdSearch ? 'Mencari SKPD...' : 'Memuat SKPD...'}
                          </span>
                        </div>
                      </div>
                    ) : allSkpd.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="h-8 w-8 text-muted-foreground mb-2">🏢</div>
                        <p className="text-sm text-muted-foreground">
                          {skpdSearch ? 'Tidak ada SKPD yang ditemukan' : 'Tidak ada SKPD tersedia'}
                        </p>
                      </div>
                    ) : (
                      allSkpd.map((skpd) => (
                        <div
                          key={skpd.KDSKPD}
                          className={`flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors cursor-pointer border-b last:border-b-0 ${
                            selectedSkpdCodes.includes(skpd.KDSKPD) ? 'bg-muted' : ''
                          }`}
                          onClick={() => {
                            if (selectedSkpdCodes.includes(skpd.KDSKPD)) {
                              setSelectedSkpdCodes(codes => codes.filter(code => code !== skpd.KDSKPD))
                            } else {
                              setSelectedSkpdCodes(codes => [...codes, skpd.KDSKPD])
                            }
                          }}
                        >
                          <div className="flex items-center justify-center w-5 h-5">
                            <input
                              type="checkbox"
                              checked={selectedSkpdCodes.includes(skpd.KDSKPD)}
                              onChange={(e) => {
                                e.stopPropagation()
                                if (e.target.checked) {
                                  setSelectedSkpdCodes(codes => [...codes, skpd.KDSKPD])
                                } else {
                                  setSelectedSkpdCodes(codes => codes.filter(code => code !== skpd.KDSKPD))
                                }
                              }}
                              className="rounded"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{skpd.NMSKPD}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {skpd.KDSKPD} - {skpd.StatusSKPD}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              {selectedLokasiId && selectedSkpdCodes.length > 0 ? (
                <span>Memilih lokasi dan {selectedSkpdCodes.length} SKPD</span>
              ) : (
                <span>Pilih lokasi dan SKPD yang akan ditambahkan</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddLokasiDialogOpen(false)
                  setSelectedLokasiId(null)
                  setSelectedSkpdCodes([])
                  setLokasiSearch("")
                  setSkpdSearch("")
                }}
              >
                Batal
              </Button>
              <Button
                onClick={handleSubmitAddLokasi}
                disabled={!selectedLokasiId || selectedSkpdCodes.length === 0}
                className="min-w-[100px]"
              >
                Tambah
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
} 