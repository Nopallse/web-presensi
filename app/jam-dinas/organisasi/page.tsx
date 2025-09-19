"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Building2, Search, Clock, Users, MoreHorizontal, Edit, Trash2, Plus } from "lucide-react"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SearchableSelect } from "@/components/searchable-select"
import { ReactSelectWrapper } from "@/components/react-select-wrapper"
import { AdminService, SkpdService, SatkerService, BidangService, SettingsService, useApiCall } from "@/lib/api-client"
import { AuthWrapper } from "@/components/auth-wrapper"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// Types
interface OrganizationJamDinas {
  dinset_id: number
  dinset_nama: string
  id_skpd: string
  id_satker: string
  id_bidang: string | null
  id_jamdinas: number
  status: number
  createdAt: string
  updatedAt: string
  jamDinas: {
    id: number
    nama: string
    hari_kerja: number
    menit: number
    status: number
    createdAt: string
    updatedAt: string
  }
}

interface ApiResponse {
  success: boolean
  data: OrganizationJamDinas[]
  pagination: {
    totalItems: number
    totalPages: number
    currentPage: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

interface SkpdOption {
  value: string
  label: string
  description: string
}

interface SatkerOption {
  value: string
  label: string
  description: string
}

interface BidangOption {
  value: string
  label: string
  description: string
}

interface JamDinasOption {
  value: number
  label: string
  description: string
}

// Schema untuk form edit
const editFormSchema = z.object({
  dinset_nama: z.string().min(1, "Nama organisasi harus diisi"),
  id_skpd: z.string().min(1, "SKPD harus dipilih"),
  id_satker: z.string().min(1, "Satker harus dipilih"),
  id_bidang: z.string().optional(),
  id_jamdinas: z.number().min(1, "Jam dinas harus dipilih"),
  status: z.number().min(0).max(1)
})

type EditFormValues = z.infer<typeof editFormSchema>

export default function JamDinasOrganisasiPageWithAuth() {
  return (
    <AuthWrapper requireSuperAdmin>
      <JamDinasOrganisasiPage />
    </AuthWrapper>
  )
}

function JamDinasOrganisasiPage(): React.ReactElement {
  const [organizationList, setOrganizationList] = useState<OrganizationJamDinas[]>([])
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPrevPage: false
  })
  const [isLoading, setIsLoading] = useState(false)
  const [currentTipeJadwal, setCurrentTipeJadwal] = useState<'normal' | 'ramadhan'>('normal')
  const [currentPageParam, setCurrentPageParam] = useState(1)

  // Edit dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingOrganization, setEditingOrganization] = useState<OrganizationJamDinas | null>(null)
  const [isEditSubmitting, setIsEditSubmitting] = useState(false)

  // Form state
  const [selectedSkpd, setSelectedSkpd] = useState<string>("")
  const [selectedSatker, setSelectedSatker] = useState<string>("")
  const [selectedBidang, setSelectedBidang] = useState<string>("")

  // Data arrays for SearchableSelect
  const [skpdData, setSkpdData] = useState<any[]>([])
  const [satkerData, setSatkerData] = useState<any[]>([])
  const [bidangData, setBidangData] = useState<any[]>([])
  const [jamDinasList, setJamDinasList] = useState<any[]>([])

  // Edit form data arrays
  const [editSkpdData, setEditSkpdData] = useState<any[]>([])
  const [editSatkerData, setEditSatkerData] = useState<any[]>([])
  const [editBidangData, setEditBidangData] = useState<any[]>([])

  // Edit form handling
  const editForm = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      dinset_nama: "",
      id_skpd: "",
      id_satker: "",
      id_bidang: "",
      id_jamdinas: 0,
      status: 1
    }
  })

  // API hooks
  const { execute: getJamDinasForOrganizationApi } = useApiCall(AdminService.getJamDinasForOrganization)
  const { execute: getTipeJadwalApi } = useApiCall(SettingsService.getTipeJadwal)
  const { execute: searchSkpdApi } = useApiCall(SkpdService.searchSkpd)
  const { execute: searchSatkerApi } = useApiCall(SatkerService.searchSatkerInSkpd)
  const { execute: searchBidangApi } = useApiCall(BidangService.searchBidangInSatker)
  const { execute: deleteOrganizationAssignmentApi } = useApiCall(AdminService.deleteOrganizationAssignment)
  const { execute: updateOrganizationAssignmentApi } = useApiCall(AdminService.updateOrganizationAssignment)
  const { execute: getAllJamDinasApi } = useApiCall(AdminService.getAllJamDinas)

  // Fetch current schedule type and jam dinas data
  useEffect(() => {
    const fetchTipeJadwal = async () => {
      try {
        const response = await getTipeJadwalApi()
        setCurrentTipeJadwal(response.data.tipe)
      } catch (error) {
        console.error("Error fetching tipe jadwal:", error)
      }
    }
    
    const fetchJamDinasData = async () => {
      try {
        setIsLoading(true)
        const response = await getJamDinasForOrganizationApi({ page: currentPageParam })
        console.log("Jam Dinas Response:", response)
        console.log("Jam Dinas Data:", response.data)
        // Validate response structure
        if (!response.data ) {
          console.error("Invalid API response structure:", response)
          toast.error("Format response API tidak valid")
          setOrganizationList([])
          setPagination({
            totalItems: 0,
            totalPages: 0,
            currentPage: 1,
            itemsPerPage: 10,
            hasNextPage: false,
            hasPrevPage: false
          })
          return
        }
        
        setOrganizationList(response.data)
        setPagination(response.pagination || {
          totalItems: 0,
          totalPages: 0,
          currentPage: currentPageParam,
          itemsPerPage: 10,
          hasNextPage: false,
          hasPrevPage: false
        })
        
      } catch (error) {
        console.error("Error fetching jam dinas:", error)
        toast.error("Gagal memuat data jam dinas")
        setOrganizationList([])
        setPagination({
          totalItems: 0,
          totalPages: 0,
          currentPage: 1,
          itemsPerPage: 10,
          hasNextPage: false,
          hasPrevPage: false
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchTipeJadwal()
    fetchJamDinasData()
  }, [currentPageParam])

  // Handle SKPD change
  const handleSkpdChange = (value: string) => {
    setSelectedSkpd(value)
    setSelectedSatker("")
    setSelectedBidang("")
    resetToFirstPage()
  }

  // Handle Satker change
  const handleSatkerChange = (value: string) => {
    setSelectedSatker(value)
    setSelectedBidang("")
    resetToFirstPage()
  }

  // Handle Bidang change
  const handleBidangChange = (value: string) => {
    setSelectedBidang(value)
    resetToFirstPage()
  }

  // Fetch jam dinas for organization
  const fetchJamDinasForOrganization = async (page: number = 1) => {
    try {
      setIsLoading(true)
      setCurrentPageParam(page)
      const params: any = {
        page: page,
        limit: 10
      }
      
      if (selectedSkpd) {
        params.id_skpd = selectedSkpd
      }
      
      if (selectedSatker) {
        params.id_satker = selectedSatker
      }
      
      if (selectedBidang) {
        params.id_bidang = selectedBidang
      }

      const response = await getJamDinasForOrganizationApi(params)
      
      // Validate response structure
      if (!response || !response.data || !response.success || !Array.isArray(response.data)) {
        console.error("Invalid API response structure:", response)
        toast.error("Format response API tidak valid")
        setOrganizationList([])
        setPagination({
          totalItems: 0,
          totalPages: 0,
          currentPage: page,
          itemsPerPage: 10,
          hasNextPage: false,
          hasPrevPage: false
        })
        return
      }
      
      setOrganizationList(response.data)
      setPagination(response.pagination || {
        totalItems: 0,
        totalPages: 0,
        currentPage: page,
        itemsPerPage: 10,
        hasNextPage: false,
        hasPrevPage: false
      })
      
      if (response.data.length === 0) {
        toast.info("Tidak ada jam dinas yang ditemukan untuk organisasi ini")
      } else {
        toast.success(`Ditemukan ${response.data.length} organisasi dengan jam dinas`)
      }
    } catch (error) {
      console.error("Error fetching jam dinas:", error)
      toast.error("Gagal memuat data jam dinas")
      setOrganizationList([])
      setPagination({
        totalItems: 0,
        totalPages: 0,
        currentPage: page,
        itemsPerPage: 10,
        hasNextPage: false,
        hasPrevPage: false
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Pagination navigation functions
  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchJamDinasForOrganization(page)
    }
  }

  const goToPreviousPage = () => {
    if (pagination.hasPrevPage) {
      goToPage(pagination.currentPage - 1)
    }
  }

  const goToNextPage = () => {
    if (pagination.hasNextPage) {
      goToPage(pagination.currentPage + 1)
    }
  }

  // Reset to first page when filters change
  const resetToFirstPage = () => {
    setCurrentPageParam(1)
    fetchJamDinasForOrganization(1)
  }

  // Format duration
  const formatDuration = (menit: number) => {
    const hours = Math.floor(menit / 60)
    const minutes = menit % 60
    return `${hours}j ${minutes}m`
  }

  // Get organization display name
  const getOrganizationName = () => {
    if (selectedBidang) {
      const bidang = bidangData.find(b => b.BIDANGF === selectedBidang)
      return bidang ? bidang.NMBIDANG : selectedBidang
    }
    if (selectedSatker) {
      const satker = satkerData.find(s => s.KDSATKER === selectedSatker)
      return satker ? satker.NMSATKER : selectedSatker
    }
    if (selectedSkpd) {
      const skpd = skpdData.find(s => s.KDSKPD === selectedSkpd)
      return skpd ? skpd.NMSKPD : selectedSkpd
    }
    return "Belum dipilih"
  }

  // Handle delete organization assignment
  const handleDeleteOrganization = async (dinsetId: number, organizationName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus assignment jam dinas untuk "${organizationName}"?`)) {
      return
    }

    try {
      await deleteOrganizationAssignmentApi(dinsetId)
      toast.success(`Assignment jam dinas untuk "${organizationName}" berhasil dihapus`)
      // Refresh data
      fetchJamDinasForOrganization(pagination.currentPage)
    } catch (error) {
      console.error("Error deleting organization assignment:", error)
      toast.error("Gagal menghapus assignment jam dinas")
    }
  }

  // Handle edit organization
  const handleEditOrganization = async (organization: OrganizationJamDinas) => {
    setEditingOrganization(organization)
    
    try {
      // Load jam dinas list if not loaded
      if (jamDinasList.length === 0) {
        const response = await getAllJamDinasApi() as any
        setJamDinasList(response.data)
      }
      
      // Pre-load current SKPD data for display
      if (organization.id_skpd) {
        try {
          const skpdResponse = await searchSkpdApi(organization.id_skpd)
          setEditSkpdData(skpdResponse.data)
        } catch (error) {
          console.error("Error loading SKPD data:", error)
          // If search fails, create a synthetic entry for display
          setEditSkpdData([{
            KDSKPD: organization.id_skpd,
            NMSKPD: `SKPD ${organization.id_skpd}`,
            StatusSKPD: "Aktif"
          }])
        }
      }
      
      // Pre-load current Satker data for display
      if (organization.id_skpd && organization.id_satker) {
        try {
          const satkerResponse = await searchSatkerApi(organization.id_skpd, organization.id_satker)
          setEditSatkerData(satkerResponse.data)
        } catch (error) {
          console.error("Error loading Satker data:", error)
          // If search fails, create a synthetic entry for display
          setEditSatkerData([{
            KDSATKER: organization.id_satker,
            KDSKPD: organization.id_skpd,
            NMSATKER: `Satker ${organization.id_satker}`,
            STATUS_SATKER: "1"
          }])
        }
      }
      
      // Pre-load current Bidang data for display
      if (organization.id_skpd && organization.id_satker && organization.id_bidang) {
        try {
          const bidangResponse = await searchBidangApi(organization.id_skpd, organization.id_satker, organization.id_bidang)
          setEditBidangData(bidangResponse.data)
        } catch (error) {
          console.error("Error loading Bidang data:", error)
          // If search fails, create a synthetic entry for display
          setEditBidangData([{
            BIDANGF: organization.id_bidang,
            NMBIDANG: `Bidang ${organization.id_bidang}`,
            KDSKPD: organization.id_skpd,
            KDSATKER: organization.id_satker
          }])
        }
      }
      
    } catch (error) {
      console.error("Error loading edit data:", error)
    }
    
    // Reset form with organization data
    editForm.reset({
      dinset_nama: organization.dinset_nama,
      id_skpd: organization.id_skpd,
      id_satker: organization.id_satker,
      id_bidang: organization.id_bidang || "",
      id_jamdinas: organization.id_jamdinas,
      status: organization.status
    })
    
    setIsEditDialogOpen(true)
  }

  // Effect to trigger initial search when edit dialog is opened
  useEffect(() => {
    if (isEditDialogOpen && editingOrganization) {
      // Small delay to ensure form is reset and data is loaded first
      const timer = setTimeout(() => {
        // This will trigger the initial search to show current selected values in dropdowns
        const triggerInitialSearches = async () => {
          try {
            // This will populate the dropdown options by calling onSearch with empty query
            // The SearchableSelect will show the pre-loaded data first
          } catch (error) {
            console.error("Error in initial setup:", error)
          }
        }
        
        triggerInitialSearches()
      }, 100)
      
      return () => clearTimeout(timer)
    }
  }, [isEditDialogOpen, editingOrganization])

  // Handle edit form submission
  const onEditSubmit = async (values: EditFormValues) => {
    if (!editingOrganization) return
    
    try {
      setIsEditSubmitting(true)
      
      // Only send fields that have changed
      const changedFields: any = {}
      
      if (values.dinset_nama !== editingOrganization.dinset_nama) {
        changedFields.dinset_nama = values.dinset_nama
      }
      if (values.id_skpd !== editingOrganization.id_skpd) {
        changedFields.id_skpd = values.id_skpd
      }
      if (values.id_satker !== editingOrganization.id_satker) {
        changedFields.id_satker = values.id_satker
      }
      if (values.id_bidang !== (editingOrganization.id_bidang || "")) {
        changedFields.id_bidang = values.id_bidang || null
      }
      if (values.id_jamdinas !== editingOrganization.id_jamdinas) {
        changedFields.id_jamdinas = values.id_jamdinas
      }
      if (values.status !== editingOrganization.status) {
        changedFields.status = values.status
      }
      
      // If no changes, just close the dialog
      if (Object.keys(changedFields).length === 0) {
        toast.info("Tidak ada perubahan yang ditemukan")
        setIsEditDialogOpen(false)
        setEditingOrganization(null)
        // Reset edit data arrays
        setEditSkpdData([])
        setEditSatkerData([])
        setEditBidangData([])
        editForm.reset()
        return
      }
      
      await updateOrganizationAssignmentApi(editingOrganization.dinset_id, changedFields)
      toast.success("Assignment organisasi berhasil diperbarui")
      setIsEditDialogOpen(false)
      setEditingOrganization(null)
      // Reset edit data arrays
      setEditSkpdData([])
      setEditSatkerData([])
      setEditBidangData([])
      editForm.reset()
      fetchJamDinasForOrganization(pagination.currentPage)
    } catch (error: any) {
      console.error("Error updating organization assignment:", error)
      // Check if error response has a specific message
      const errorMessage = error?.response?.data?.message || error?.message || "Gagal memperbarui assignment organisasi"
      toast.error(errorMessage)
    } finally {
      setIsEditSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Jam Dinas per Organisasi"
        description={
          <div className="flex items-center gap-2">
            <span>Lihat jam dinas yang berlaku untuk organisasi tertentu</span>
            <Badge variant={currentTipeJadwal === 'ramadhan' ? 'default' : 'outline'}>
              Mode: {currentTipeJadwal === 'ramadhan' ? 'Ramadhan' : 'Normal'}
            </Badge>
          </div>
        }
        actions={
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => window.open('/jam-dinas/organisasi/add', '_blank')}
            >
              <Plus className="mr-2 h-4 w-4" />
              Tambah Assignment
            </Button>
            <Button onClick={() => fetchJamDinasForOrganization(1)} disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                  Memuat...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Cari Jam Dinas
                </>
              )}
            </Button>
          </div>
        }
      />

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Filter Organisasi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* SKPD */}
            <SearchableSelect
              label="SKPD"
              placeholder="Ketik untuk mencari SKPD..."
              value={selectedSkpd}
              onValueChange={handleSkpdChange}
              onSearch={async (query) => {
                try {
                  const response = await searchSkpdApi(query)
                  setSkpdData(response.data)
                  return response.data.map((item: any) => ({
                    value: item.KDSKPD,
                    label: item.NMSKPD,
                    description: item.KDSKPD
                  }))
                } catch (error) {
                  console.error("Error searching SKPD:", error)
                  return []
                }
              }}
              getOptionValue={(option) => option.value}
              getOptionLabel={(option) => option.label}
              getOptionDescription={(option) => option.description}
              required
            />

            {/* Satker */}
            <SearchableSelect
              label="Satker (Opsional)"
              placeholder={selectedSkpd ? "Ketik untuk mencari Satker..." : "Pilih SKPD terlebih dahulu"}
              value={selectedSatker}
              onValueChange={handleSatkerChange}
              disabled={!selectedSkpd}
              onSearch={async (query) => {
                if (!selectedSkpd) return []
                try {
                  const response = await searchSatkerApi(selectedSkpd, query)
                  setSatkerData(response.data)
                  return response.data.map((item: any) => ({
                    value: item.KDSATKER,
                    label: item.NMSATKER,
                    description: item.KDSATKER
                  }))
                } catch (error) {
                  console.error("Error searching Satker:", error)
                  return []
                }
              }}
              getOptionValue={(option) => option.value}
              getOptionLabel={(option) => option.label}
              getOptionDescription={(option) => option.description}
            />

            {/* Bidang */}
            <SearchableSelect
              label="Bidang (Opsional)"
              placeholder={selectedSatker ? "Ketik untuk mencari Bidang..." : "Pilih Satker terlebih dahulu"}
              value={selectedBidang}
              onValueChange={handleBidangChange}
              disabled={!selectedSatker}
              onSearch={async (query) => {
                if (!selectedSatker || !selectedSkpd) return []
                try {
                  const response = await searchBidangApi(selectedSkpd, selectedSatker, query)
                  setBidangData(response.data)
                  return response.data.map((item: any) => ({
                    value: item.BIDANGF,
                    label: item.NMBIDANG,
                    description: item.BIDANGF
                  }))
                } catch (error) {
                  console.error("Error searching Bidang:", error)
                  return []
                }
              }}
              getOptionValue={(option) => option.value}
              getOptionLabel={(option) => option.label}
              getOptionDescription={(option) => option.description}
            />
          </div>

          {/* Selected Organization Display */}
          {selectedSkpd && (
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Organisasi Terpilih:</div>
              <div className="text-lg font-semibold">{getOrganizationName()}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Jam Dinas untuk Organisasi
            {organizationList && organizationList.length > 0 && (
              <Badge variant="secondary">{organizationList.length} organisasi</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                <span>Memuat data jam dinas...</span>
              </div>
            </div>
          ) : !organizationList || organizationList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Users className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {selectedSkpd ? "Belum ada jam dinas untuk organisasi ini" : "Pilih organisasi untuk melihat jam dinas"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative w-full overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Organisasi</TableHead>
                      <TableHead>SKPD</TableHead>
                      <TableHead>Satker</TableHead>
                      <TableHead>Bidang</TableHead>
                      <TableHead>Jam Dinas</TableHead>
                      <TableHead>Hari Kerja</TableHead>
                      <TableHead>Durasi</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {organizationList && organizationList.map((organization) => (
                      <TableRow key={organization.dinset_id}>
                        <TableCell className="font-medium">{organization.dinset_nama}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{organization.id_skpd}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{organization.id_satker}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {organization.id_bidang || '-'}
                        </TableCell>
                        <TableCell className="font-medium">{organization.jamDinas.nama}</TableCell>
                        <TableCell>{organization.jamDinas.hari_kerja} hari</TableCell>
                        <TableCell>{formatDuration(organization.jamDinas.menit)}</TableCell>
                        <TableCell>
                          <Badge variant={organization.jamDinas.status === 1 ? "default" : "secondary"}>
                            {organization.jamDinas.status === 1 ? "Aktif" : "Tidak Aktif"}
                          </Badge>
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
                              <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleEditOrganization(organization)}
                                className="cursor-pointer"
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Assignment
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => window.open(`/jam-dinas/${organization.id_jamdinas}`, '_blank')}
                                className="cursor-pointer"
                              >
                                <Clock className="mr-2 h-4 w-4" />
                                Lihat Detail Jam Dinas
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteOrganization(organization.dinset_id, organization.dinset_nama)}
                                className="cursor-pointer text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus Assignment
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination Info */}
              {pagination && pagination.totalItems > 0 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div>
                    Menampilkan {organizationList?.length || 0} dari {pagination.totalItems} organisasi
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Halaman {pagination.currentPage} dari {pagination.totalPages}</span>
                    {pagination.totalPages > 1 && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!pagination.hasPrevPage || isLoading}
                          onClick={goToPreviousPage}
                        >
                          Sebelumnya
                        </Button>
                        
                        {/* Page number buttons for small pagination */}
                        {pagination.totalPages <= 5 ? (
                          // Show all pages if 5 or less
                          Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <Button
                              key={pageNum}
                              variant={pageNum === pagination.currentPage ? "default" : "outline"}
                              size="sm"
                              disabled={isLoading}
                              onClick={() => goToPage(pageNum)}
                              className="w-8"
                            >
                              {pageNum}
                            </Button>
                          ))
                        ) : (
                          // Show condensed pagination for many pages
                          <>
                            {pagination.currentPage > 3 && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isLoading}
                                  onClick={() => goToPage(1)}
                                  className="w-8"
                                >
                                  1
                                </Button>
                                {pagination.currentPage > 4 && <span className="px-2 text-muted-foreground">...</span>}
                              </>
                            )}
                            
                            {Array.from(
                              { length: Math.min(3, pagination.totalPages) },
                              (_, i) => {
                                const pageNum = Math.max(1, pagination.currentPage - 1) + i;
                                return pageNum <= pagination.totalPages ? pageNum : null;
                              }
                            )
                              .filter(Boolean)
                              .map((pageNum) => (
                                <Button
                                  key={pageNum}
                                  variant={pageNum === pagination.currentPage ? "default" : "outline"}
                                  size="sm"
                                  disabled={isLoading}
                                  onClick={() => goToPage(pageNum!)}
                                  className="w-8"
                                >
                                  {pageNum}
                                </Button>
                              ))}
                            
                            {pagination.currentPage < pagination.totalPages - 2 && (
                              <>
                                {pagination.currentPage < pagination.totalPages - 3 && <span className="px-2 text-muted-foreground">...</span>}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isLoading}
                                  onClick={() => goToPage(pagination.totalPages)}
                                  className="w-8"
                                >
                                  {pagination.totalPages}
                                </Button>
                              </>
                            )}
                          </>
                        )}
                        
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!pagination.hasNextPage || isLoading}
                          onClick={goToNextPage}
                        >
                          Selanjutnya
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Organization Assignment Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open)
        if (!open) {
          // Reset all state when dialog closes
          setEditingOrganization(null)
          setEditSkpdData([])
          setEditSatkerData([])
          setEditBidangData([])
          editForm.reset()
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Assignment Jam Dinas</DialogTitle>
            <DialogDescription>
              Edit assignment jam dinas untuk organisasi
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="dinset_nama"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Organisasi</FormLabel>
                    <FormControl>
                      <Input placeholder="Masukkan nama organisasi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={editForm.control}
                name="id_skpd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SKPD</FormLabel>
                    <ReactSelectWrapper
                      label=""
                      placeholder="Ketik untuk mencari SKPD..."
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value)
                        editForm.setValue("id_satker", "")
                        editForm.setValue("id_bidang", "")
                        // Clear dependent data
                        setEditSatkerData([])
                        setEditBidangData([])
                      }}
                      defaultOptions={editSkpdData.map((item: any) => ({
                        value: item.KDSKPD,
                        label: item.NMSKPD,
                        description: item.KDSKPD
                      }))}
                      onSearch={async (query) => {
                        try {
                          const response = await searchSkpdApi(query) as any
                          const resultData = response.data || []
                          
                          // Merge with existing data to ensure current selection is available
                          const merged = [...editSkpdData]
                          resultData.forEach((item: any) => {
                            if (!merged.find(existing => existing.KDSKPD === item.KDSKPD)) {
                              merged.push(item)
                            }
                          })
                          
                          setEditSkpdData(merged)
                          return merged.map((item: any) => ({
                            value: item.KDSKPD,
                            label: item.NMSKPD,
                            description: item.KDSKPD
                          }))
                        } catch (error) {
                          console.error("Error searching SKPD:", error)
                          return []
                        }
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />                <FormField
                  control={editForm.control}
                  name="id_satker"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Satker</FormLabel>
                      <ReactSelectWrapper
                        label=""
                        placeholder={editForm.watch("id_skpd") ? "Ketik untuk mencari Satker..." : "Pilih SKPD terlebih dahulu"}
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value)
                          editForm.setValue("id_bidang", "")
                          // Clear dependent data
                          setEditBidangData([])
                        }}
                        disabled={!editForm.watch("id_skpd")}
                        defaultOptions={editSatkerData.map((item: any) => ({
                          value: item.KDSATKER,
                          label: item.NMSATKER,
                          description: item.KDSATKER
                        }))}
                        onSearch={async (query) => {
                          const skpdId = editForm.watch("id_skpd")
                          if (!skpdId) return []
                          try {
                            const response = await searchSatkerApi(skpdId, query) as any
                            const resultData = response.data || []
                            
                            // Merge with existing data to ensure current selection is available
                            const merged = [...editSatkerData]
                            resultData.forEach((item: any) => {
                              if (!merged.find(existing => existing.KDSATKER === item.KDSATKER)) {
                                merged.push(item)
                              }
                            })
                            
                            setEditSatkerData(merged)
                            return merged.map((item: any) => ({
                              value: item.KDSATKER,
                              label: item.NMSATKER,
                              description: item.KDSATKER
                            }))
                          } catch (error) {
                            console.error("Error searching Satker:", error)
                            return []
                          }
                        }}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="id_bidang"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bidang (Opsional)</FormLabel>
                    <ReactSelectWrapper
                      label=""
                      placeholder={editForm.watch("id_satker") ? "Ketik untuk mencari Bidang..." : "Pilih Satker terlebih dahulu"}
                      value={field.value || ""}
                      onValueChange={field.onChange}
                      disabled={!editForm.watch("id_satker")}
                      defaultOptions={editBidangData.map((item: any) => ({
                        value: item.BIDANGF,
                        label: item.NMBIDANG,
                        description: item.BIDANGF
                      }))}
                      onSearch={async (query) => {
                        const skpdId = editForm.watch("id_skpd")
                        const satkerId = editForm.watch("id_satker")
                        if (!skpdId || !satkerId) return []
                        try {
                          const response = await searchBidangApi(skpdId, satkerId, query) as any
                          const resultData = response.data || []
                          
                          // Merge with existing data to ensure current selection is available
                          const merged = [...editBidangData]
                          resultData.forEach((item: any) => {
                            if (!merged.find(existing => existing.BIDANGF === item.BIDANGF)) {
                              merged.push(item)
                            }
                          })
                          
                          setEditBidangData(merged)
                          return merged.map((item: any) => ({
                            value: item.BIDANGF,
                            label: item.NMBIDANG,
                            description: item.BIDANGF
                          }))
                        } catch (error) {
                          console.error("Error searching Bidang:", error)
                          return []
                        }
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="id_jamdinas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jam Dinas</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih jam dinas" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {jamDinasList.map((jamDinas) => (
                            <SelectItem key={jamDinas.id} value={jamDinas.id.toString()}>
                              {jamDinas.nama} ({jamDinas.hari_kerja} hari, {Math.floor(jamDinas.menit / 60)}j {jamDinas.menit % 60}m)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">Aktif</SelectItem>
                          <SelectItem value="0">Tidak Aktif</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsEditDialogOpen(false)
                    setEditingOrganization(null)
                    setEditSkpdData([])
                    setEditSatkerData([])
                    setEditBidangData([])
                    editForm.reset()
                  }}
                  disabled={isEditSubmitting}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isEditSubmitting}>
                  {isEditSubmitting ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan Perubahan"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
