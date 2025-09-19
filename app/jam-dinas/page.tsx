"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Plus, Pencil, Trash2, Clock } from "lucide-react"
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { AuthWrapper } from "@/components/auth-wrapper"
import { AdminService, SettingsService } from "@/lib/api-client"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Switch } from "@/components/ui/switch"

// Schema untuk form tambah/edit jam dinas
const formSchema = z.object({
  nama: z.string().min(1, "Nama harus diisi"),
  hari_kerja: z.coerce
    .number()
    .min(1, "Minimal 1 hari")
    .max(7, "Maksimal 7 hari"),
  menit: z.coerce
    .number()
    .min(1, "Minimal 1 menit"),
  status: z.boolean().default(true)
})

// Tipe data untuk form
type FormValues = z.infer<typeof formSchema>

// Tipe data untuk jam dinas
interface JamDinas {
  id: number
  nama: string
  hari_kerja: number
  menit: number
  status: number
}

export default function JamDinasPageWithAuth() {
  return (
    <AuthWrapper requireSuperAdmin>
      <JamDinasPage />
    </AuthWrapper>
  )
}

function JamDinasPage(): React.ReactElement {
  const router = useRouter()
  const [jamDinas, setJamDinas] = useState<JamDinas[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedJamDinas, setSelectedJamDinas] = useState<JamDinas | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [currentTipeJadwal, setCurrentTipeJadwal] = useState<'normal' | 'ramadhan'>('normal')

  // Form handling
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nama: "",
      hari_kerja: 5,
      menit: 480,
      status: true
    }
  })

  // Fetch jam dinas
  const fetchJamDinas = async () => {
    try {
      setIsLoading(true)
      
      // Fetch jam dinas and current schedule type
      const [jamDinasResponse, tipeJadwalResponse] = await Promise.all([
        AdminService.getAllJamDinas({ page, limit: 10 }),
        SettingsService.getTipeJadwal().catch(() => ({ data: { tipe: 'normal' as const } }))
      ])
      
      setJamDinas(jamDinasResponse.data)
      setTotalPages(jamDinasResponse.pagination.totalPages)
      setCurrentTipeJadwal(tipeJadwalResponse.data.tipe)
    } catch (error) {
      toast.error("Gagal memuat data jam dinas")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchJamDinas()
  }, [page])

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    try {
      if (selectedJamDinas) {
        // Update existing
        await AdminService.updateJamDinas(selectedJamDinas.id, {
          ...values,
          status: values.status ? 1 : 0
        })
        toast.success("Jam dinas berhasil diperbarui")
      } else {
        // Create new
        await AdminService.createJamDinas({
          ...values,
          status: values.status ? 1 : 0
        })
        toast.success("Jam dinas berhasil ditambahkan")
      }
      setIsDialogOpen(false)
      fetchJamDinas()
    } catch (error) {
      toast.error("Gagal menyimpan jam dinas")
    }
  }

  // Handle edit
  const handleEdit = (jamDinas: JamDinas) => {
    setSelectedJamDinas(jamDinas)
    form.reset({
      nama: jamDinas.nama,
      hari_kerja: jamDinas.hari_kerja,
      menit: jamDinas.menit,
      status: jamDinas.status === 1
    })
    setIsDialogOpen(true)
  }

  // Handle delete
  const handleDelete = async (id: number) => {
    try {
      setIsDeleting(true)
      await AdminService.deleteJamDinas(id)
      toast.success("Jam dinas berhasil dihapus")
      fetchJamDinas()
    } catch (error) {
      toast.error("Gagal menghapus jam dinas")
    } finally {
      setIsDeleting(false)
    }
  }

  // Convert minutes to hours and minutes
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours + " jam " + mins + " menit"
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Jam Dinas</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-muted-foreground">Kelola jam dinas untuk setiap instansi</p>
              <Badge variant={currentTipeJadwal === 'ramadhan' ? 'default' : 'outline'}>
                Mode: {currentTipeJadwal === 'ramadhan' ? 'Ramadhan' : 'Normal'}
              </Badge>
            </div>
          </div>
          <Button onClick={() => {
            setSelectedJamDinas(null)
            form.reset({
              nama: "",
              hari_kerja: 5,
              menit: 480,
              status: true
            })
            setIsDialogOpen(true)
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Jam Dinas
          </Button>
        </div>
      </div>

      <Card>
        <div className="relative w-full overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Hari Kerja</TableHead>
                <TableHead>Durasi</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Memuat data...
                  </TableCell>
                </TableRow>
              ) : jamDinas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Tidak ada data jam dinas
                  </TableCell>
                </TableRow>
              ) : (
                jamDinas.map((jd) => (
                  <TableRow key={jd.id}>
                    <TableCell>{jd.nama}</TableCell>
                    <TableCell>{jd.hari_kerja} hari</TableCell>
                    <TableCell>{formatDuration(jd.menit)}</TableCell>
                    <TableCell>
                      <Badge variant={jd.status === 1 ? "default" : "secondary"}>
                        {jd.status === 1 ? "Aktif" : "Tidak Aktif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => router.push("/jam-dinas/" + jd.id)}
                        >
                          <Clock className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(jd)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Hapus Jam Dinas</AlertDialogTitle>
                              <AlertDialogDescription>
                                Yakin ingin menghapus jam dinas ini? Tindakan ini tidak dapat dibatalkan.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-red-500 text-white hover:bg-red-600"
                                onClick={() => handleDelete(jd.id)}
                                disabled={isDeleting}
                              >
                                {isDeleting ? "Menghapus..." : "Hapus"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedJamDinas ? "Edit Jam Dinas" : "Tambah Jam Dinas Baru"}
            </DialogTitle>
            <DialogDescription>
              {selectedJamDinas
                ? "Edit informasi jam dinas yang sudah ada"
                : "Tambahkan jam dinas baru ke sistem"}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="nama"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Jam Dinas</FormLabel>
                    <FormControl>
                      <Input placeholder="Masukkan nama jam dinas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hari_kerja"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Jumlah Hari Kerja</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={7}
                        placeholder="Masukkan jumlah hari kerja"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="menit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durasi Kerja (menit)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Masukkan durasi dalam menit"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Status Aktif</FormLabel>
                      <FormDescription>
                        Jam dinas dapat digunakan jika status aktif
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit">
                  {selectedJamDinas ? "Simpan Perubahan" : "Tambah Jam Dinas"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
