"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowLeft, Plus, Clock, Edit, Trash2, MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { AdminService } from "@/lib/api-client"
import { AuthWrapper } from "@/components/auth-wrapper"

// Tipe data untuk detail jam dinas
interface JamDinasDetail {
  id: number
  id_jamdinas: number
  hari: string
  tipe: string
  jam_masuk_mulai: string
  jam_masuk_selesai: string
  jam_pulang_mulai: string
  jam_pulang_selesai: string
}

interface JamDinas {
  id: number
  nama: string
  hari_kerja: number
  menit: number
  status: number
  details?: JamDinasDetail[]
}

// Schema untuk form tambah detail
const formSchema = z.object({
  hari: z.enum(["senin", "selasa", "rabu", "kamis", "jumat", "sabtu"]),
  tipe: z.enum(["normal", "ramadhan"]).default("normal"),
  jam_masuk_mulai: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Format waktu harus HH:mm"),
  jam_masuk_selesai: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Format waktu harus HH:mm"),
  jam_pulang_mulai: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Format waktu harus HH:mm"),
  jam_pulang_selesai: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Format waktu harus HH:mm"),
})

// Tipe data untuk form
type FormValues = z.infer<typeof formSchema>

export default function JamDinasDetailPageWithAuth({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params)
  return (
    <AuthWrapper requireSuperAdmin>
      <JamDinasDetailPage id={resolvedParams.id} />
    </AuthWrapper>
  )
}

function JamDinasDetailPage({ id }: { id: string }): React.ReactElement {
  const router = useRouter()
  const jamDinasId = Number.parseInt(id)
  const [jamDinas, setJamDinas] = useState<JamDinas | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingDetail, setEditingDetail] = useState<JamDinasDetail | null>(null)
  const [deletingDetail, setDeletingDetail] = useState<JamDinasDetail | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEditingSubmitting, setIsEditingSubmitting] = useState(false)
  const [isDeletingSubmitting, setIsDeletingSubmitting] = useState(false)

  // Form handling
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hari: "senin",
      tipe: "normal",
      jam_masuk_mulai: "07:00",
      jam_masuk_selesai: "08:00",
      jam_pulang_mulai: "16:00",
      jam_pulang_selesai: "17:00",
    }
  })

  // Edit form handling
  const editForm = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hari: "senin",
      tipe: "normal",
      jam_masuk_mulai: "07:00",
      jam_masuk_selesai: "08:00",
      jam_pulang_mulai: "16:00",
      jam_pulang_selesai: "17:00",
    }
  })

  // Helper function to convert HH:mm:ss to HH:mm
  const formatTimeToHHMM = (time: string) => {
    if (!time) return ""
    // If already in HH:mm format, return as is
    if (time.length === 5 && time.includes(":")) return time
    // If in HH:mm:ss format, extract HH:mm
    if (time.length === 8 && time.includes(":")) {
      return time.substring(0, 5)
    }
    return time
  }

  // Fetch jam dinas detail
  const fetchJamDinas = async () => {
    try {
      setIsLoading(true)
      const response = await AdminService.getJamDinasById(jamDinasId)
      setJamDinas(response.data)
    } catch (error: any) {
      console.error("Error fetching jam dinas:", error)
      // Check if error response has a specific message
      const errorMessage = error?.response?.data?.message || error?.message || "Gagal memuat data jam dinas"
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchJamDinas()
  }, [jamDinasId])

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true)
      await AdminService.createJamDinasDetail({
        id_jamdinas: jamDinasId,
        ...values
      })
      toast.success("Detail jam dinas berhasil ditambahkan")
      setIsDialogOpen(false)
      form.reset()
      fetchJamDinas()
    } catch (error: any) {
      console.error("Error creating jam dinas detail:", error)
      // Check if error response has a specific message
      const errorMessage = error?.response?.data?.message || error?.message || "Gagal menyimpan detail jam dinas"
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle edit form submission
  const onEditSubmit = async (values: FormValues) => {
    if (!editingDetail) return
    
    try {
      setIsEditingSubmitting(true)
      
      // Only send fields that have changed
      const changedFields: any = {}
      
      if (values.hari !== editingDetail.hari) {
        changedFields.hari = values.hari
      }
      if (values.tipe !== editingDetail.tipe) {
        changedFields.tipe = values.tipe
      }
      if (values.jam_masuk_mulai !== formatTimeToHHMM(editingDetail.jam_masuk_mulai)) {
        changedFields.jam_masuk_mulai = values.jam_masuk_mulai
      }
      if (values.jam_masuk_selesai !== formatTimeToHHMM(editingDetail.jam_masuk_selesai)) {
        changedFields.jam_masuk_selesai = values.jam_masuk_selesai
      }
      if (values.jam_pulang_mulai !== formatTimeToHHMM(editingDetail.jam_pulang_mulai)) {
        changedFields.jam_pulang_mulai = values.jam_pulang_mulai
      }
      if (values.jam_pulang_selesai !== formatTimeToHHMM(editingDetail.jam_pulang_selesai)) {
        changedFields.jam_pulang_selesai = values.jam_pulang_selesai
      }
      
      // If no changes, just close the dialog
      if (Object.keys(changedFields).length === 0) {
        toast.info("Tidak ada perubahan yang ditemukan")
        setIsEditDialogOpen(false)
        setEditingDetail(null)
        editForm.reset()
        return
      }
      
      await AdminService.updateJamDinasDetail(editingDetail.id, changedFields)
      toast.success("Detail jam dinas berhasil diperbarui")
      setIsEditDialogOpen(false)
      setEditingDetail(null)
      editForm.reset()
      fetchJamDinas()
    } catch (error: any) {
      console.error("Error updating jam dinas detail:", error)
      // Check if error response has a specific message
      const errorMessage = error?.response?.data?.message || error?.message || "Gagal memperbarui detail jam dinas"
      toast.error(errorMessage)
    } finally {
      setIsEditingSubmitting(false)
    }
  }

  // Handle delete detail
  const handleDeleteDetail = async () => {
    if (!deletingDetail) return
    
    try {
      setIsDeletingSubmitting(true)
      await AdminService.deleteJamDinasDetail(deletingDetail.id)
      toast.success("Detail jam dinas berhasil dihapus")
      setIsDeleteDialogOpen(false)
      setDeletingDetail(null)
      fetchJamDinas()
    } catch (error: any) {
      console.error("Error deleting jam dinas detail:", error)
      // Check if error response has a specific message
      const errorMessage = error?.response?.data?.message || error?.message || "Gagal menghapus detail jam dinas"
      toast.error(errorMessage)
    } finally {
      setIsDeletingSubmitting(false)
    }
  }

  // Handle edit detail
  const handleEditDetail = (detail: JamDinasDetail) => {
    setEditingDetail(detail)
    editForm.reset({
      hari: detail.hari as any,
      tipe: detail.tipe as any,
      jam_masuk_mulai: formatTimeToHHMM(detail.jam_masuk_mulai),
      jam_masuk_selesai: formatTimeToHHMM(detail.jam_masuk_selesai),
      jam_pulang_mulai: formatTimeToHHMM(detail.jam_pulang_mulai),
      jam_pulang_selesai: formatTimeToHHMM(detail.jam_pulang_selesai),
    })
    setIsEditDialogOpen(true)
  }

  // Handle delete detail confirmation
  const handleDeleteDetailConfirm = (detail: JamDinasDetail) => {
    setDeletingDetail(detail)
    setIsDeleteDialogOpen(true)
  }

  // Format waktu
  const formatTime = (time: string) => {
    try {
      const [hours, minutes] = time.split(':')
      const date = new Date()
      date.setHours(parseInt(hours))
      date.setMinutes(parseInt(minutes))
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })
    } catch {
      return time
    }
  }

  // Capitalize first letter
  const capitalize = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={"Detail " + (jamDinas?.nama || 'Jam Dinas')}
        description="Atur detail waktu untuk setiap hari"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Detail
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Detail Waktu per Hari
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                <span>Memuat data...</span>
              </div>
            </div>
          ) : !jamDinas?.details || jamDinas.details.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Clock className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Belum ada detail waktu yang ditambahkan
              </p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => setIsDialogOpen(true)}
              >
                Tambah Detail Waktu
              </Button>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hari</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Jam Masuk</TableHead>
                    <TableHead>Jam Pulang</TableHead>
                    <TableHead className="w-[50px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jamDinas.details.map((detail) => (
                    <TableRow key={detail.id}>
                      <TableCell className="font-medium">
                        {capitalize(detail.hari)}
                      </TableCell>
                      <TableCell>
                        {capitalize(detail.tipe)}
                      </TableCell>
                      <TableCell>
                        {formatTime(detail.jam_masuk_mulai)} - {formatTime(detail.jam_masuk_selesai)}
                      </TableCell>
                      <TableCell>
                        {formatTime(detail.jam_pulang_mulai)} - {formatTime(detail.jam_pulang_selesai)}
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
                            <DropdownMenuItem onClick={() => handleEditDetail(detail)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteDetailConfirm(detail)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Detail Waktu</DialogTitle>
            <DialogDescription>
              Tentukan waktu masuk dan pulang untuk hari tertentu
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="hari"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hari</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hari" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["senin", "selasa", "rabu", "kamis", "jumat", "sabtu"].map((hari) => (
                            <SelectItem key={hari} value={hari}>
                              {capitalize(hari)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tipe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipe</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih tipe" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="ramadhan">Ramadhan</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="jam_masuk_mulai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mulai Jam Masuk</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="jam_masuk_selesai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selesai Jam Masuk</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="jam_pulang_mulai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mulai Jam Pulang</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="jam_pulang_selesai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selesai Jam Pulang</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                      Menyimpan...
                    </>
                  ) : (
                    "Tambah Detail"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Detail Waktu</DialogTitle>
            <DialogDescription>
              Ubah waktu masuk dan pulang untuk hari tertentu
            </DialogDescription>
          </DialogHeader>

          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="hari"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hari</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hari" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["senin", "selasa", "rabu", "kamis", "jumat", "sabtu"].map((hari) => (
                            <SelectItem key={hari} value={hari}>
                              {capitalize(hari)}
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
                  name="tipe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipe</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih tipe" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="ramadhan">Ramadhan</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="jam_masuk_mulai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mulai Jam Masuk</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="jam_masuk_selesai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selesai Jam Masuk</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="jam_pulang_mulai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mulai Jam Pulang</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="jam_pulang_selesai"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selesai Jam Pulang</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false)
                    setEditingDetail(null)
                    editForm.reset()
                  }}
                  disabled={isEditingSubmitting}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isEditingSubmitting}>
                  {isEditingSubmitting ? (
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Detail Waktu</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus detail waktu untuk hari{" "}
              <strong>{deletingDetail ? capitalize(deletingDetail.hari) : ""}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setDeletingDetail(null)
              }}
              disabled={isDeletingSubmitting}
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteDetail} 
              className="bg-destructive hover:bg-destructive/90"
              disabled={isDeletingSubmitting}
            >
              {isDeletingSubmitting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Menghapus...
                </>
              ) : (
                "Hapus"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
