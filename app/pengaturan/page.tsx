"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/page-header"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2, Calendar, Clock } from "lucide-react"
import { getServiceByLevel, useApiCall, handleApiError } from "@/lib/api-client"
import { AuthWrapper } from "@/components/auth-wrapper"

interface SystemSettings {
  tipe: 'normal' | 'ramadhan'
  updated_at: string
}

function PengaturanPage() {
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingTipeJadwal, setSavingTipeJadwal] = useState(false)
  const [tipeJadwal, setTipeJadwal] = useState<'normal' | 'ramadhan'>('normal')

  // Get services based on user level
  const services = getServiceByLevel()
  
  // API hooks
  const { execute: getTipeJadwal } = useApiCall(services.SettingsService.getTipeJadwal)
  const { execute: updateTipeJadwal } = useApiCall(services.SettingsService.updateTipeJadwal)

  // Fetch system settings
  const fetchSystemSettings = async () => {
    try {
      setLoading(true)
      const result = await getTipeJadwal()
      
      if (result.success) {
        setSystemSettings(result.data)
        setTipeJadwal(result.data.tipe)
      } else {
        toast.error("Gagal memuat pengaturan sistem")
      }
    } catch (error) {
      console.error('Error fetching system settings:', error)
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // Update tipe jadwal
  const handleUpdateTipeJadwal = async (newTipe: 'normal' | 'ramadhan') => {
    try {
      setSavingTipeJadwal(true)
      
      const result = await updateTipeJadwal(newTipe)
      
      if (result.success) {
        setTipeJadwal(newTipe)
        setSystemSettings(result.data)
        toast.success("Tipe jadwal berhasil diperbarui")
      } else {
        toast.error(result.message || "Gagal memperbarui tipe jadwal")
      }
    } catch (error) {
      console.error('Error updating tipe jadwal:', error)
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setSavingTipeJadwal(false)
    }
  }

  useEffect(() => {
    fetchSystemSettings()
  }, [])

  return (
    <div className="flex flex-col">
      <PageHeader title="Pengaturan" description="Kelola pengaturan aplikasi" />

      <Tabs defaultValue="umum" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="umum">Umum</TabsTrigger>
          <TabsTrigger value="notifikasi">Notifikasi</TabsTrigger>
          <TabsTrigger value="akun">Akun</TabsTrigger>
        </TabsList>

        <TabsContent value="umum" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Umum</CardTitle>
              <CardDescription>Kelola pengaturan umum aplikasi</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600">Memuat data jam kerja...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Tipe Jadwal */}
                  <div className="space-y-4 p-4 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <Label className="text-base font-medium">Tipe Jadwal Sistem</Label>
                      {systemSettings && (
                        <Badge variant={tipeJadwal === 'ramadhan' ? 'default' : 'secondary'}>
                          {tipeJadwal === 'ramadhan' ? 'Ramadhan' : 'Normal'}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Pilih tipe jadwal yang akan digunakan sistem. Perubahan akan mempengaruhi semua jadwal yang aktif.
                    </p>
                    <div className="flex items-center gap-3">
                      <Select
                        value={tipeJadwal}
                        onValueChange={(value: 'normal' | 'ramadhan') => handleUpdateTipeJadwal(value)}
                        disabled={savingTipeJadwal}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Pilih tipe jadwal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="ramadhan">Ramadhan</SelectItem>
                        </SelectContent>
                      </Select>
                      {savingTipeJadwal && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Menyimpan...
                        </div>
                      )}
                    </div>
                    {systemSettings && (
                      <p className="text-xs text-muted-foreground">
                        Terakhir diperbarui: {new Date(systemSettings.updated_at).toLocaleString('id-ID')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifikasi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Notifikasi</CardTitle>
              <CardDescription>Kelola pengaturan notifikasi aplikasi</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch id="email-notif" defaultChecked />
                <Label htmlFor="email-notif">Aktifkan notifikasi email</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="late-notif" defaultChecked />
                <Label htmlFor="late-notif">Kirim notifikasi keterlambatan</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="absent-notif" defaultChecked />
                <Label htmlFor="absent-notif">Kirim notifikasi ketidakhadiran</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="report-notif" defaultChecked />
                <Label htmlFor="report-notif">Kirim laporan harian</Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-admin">Email Admin</Label>
                <Input id="email-admin" type="email" defaultValue="admin@example.com" />
              </div>
            </CardContent>
            <CardFooter>
              <Button>Simpan Perubahan</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="akun" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Akun</CardTitle>
              <CardDescription>Kelola pengaturan akun admin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" defaultValue="admin" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="admin@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password Baru</Label>
                <Input id="password" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Konfirmasi Password</Label>
                <Input id="confirm-password" type="password" />
              </div>
            </CardContent>
            <CardFooter>
              <Button>Simpan Perubahan</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Wrapper component untuk autentikasi
function PengaturanPageWithAuth() {
  return (
    <AuthWrapper>
      <PengaturanPage />
    </AuthWrapper>
  )
}

export default PengaturanPageWithAuth
