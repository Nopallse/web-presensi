"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowLeft, Calendar, Clock, MapPin, User, Building, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

// Dynamic import untuk ViewOnlyMap component
const ViewOnlyMap = dynamic(() => import("@/components/view-only-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full bg-muted animate-pulse rounded-lg flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Memuat peta...</p>
      </div>
    </div>
  )
})

// URL base API
const BASE_URL = process.env.NEXT_PUBLIC_API_URL

// Definisi tipe untuk data presensi detail
interface AttendanceDetail {
  absen_id: number
  absen_nip: string
  lokasi_id: number
  absen_tgl: string
  absen_tgljam: string
  absen_checkin: string
  absen_checkout: string
  absen_kat: string
  absen_apel: string
  absen_sore: string
  User: {
    id: number
    username: string
    email: string
    level: string
    id_opd: number | null
    id_upt: number | null
    status: number
  }
  Lokasi: {
    lokasi_id: number
    lat: number
    lng: number
    range: number
    ket: string
    status: boolean
  }
}

// Definisi tipe untuk response API
interface AttendanceDetailResponse {
  success: boolean
  data: AttendanceDetail
}

export default function PresensiDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const attendanceId = Number.parseInt(resolvedParams.id)
  const [attendanceData, setAttendanceData] = useState<AttendanceDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch attendance detail data
  const fetchAttendanceDetail = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`${BASE_URL}/superadmin/kehadiran/${attendanceId}`)
      if (!response.ok) {
        throw new Error("Gagal mengambil data presensi")
      }
      const data: AttendanceDetailResponse = await response.json()
      setAttendanceData(data.data)
    } catch (error) {
      console.error("Error fetching attendance detail:", error)
      setError("Gagal memuat data presensi. Silakan coba lagi nanti.")
    } finally {
      setIsLoading(false)
    }
  }

  // Effect to fetch data when component mounts
  useEffect(() => {
    fetchAttendanceDetail()
  }, [attendanceId])

  // Get level label
  const getLevelLabel = (level: string) => {
    switch (level) {
      case "1":
        return "Admin"
      case "2":
        return "Admin OPD"
      case "3":
        return "Admin UPT"
      case "4":
        return "User"
      default:
        return level
    }
  }

  // Get status label
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "hadir":
        return "Hadir"
      case "terlambat":
        return "Terlambat"
      case "absen":
        return "Absen"
      default:
        return status
    }
  }

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "hadir":
        return "default"
      case "terlambat":
        return "secondary"
      case "absen":
        return "destructive"
      default:
        return "outline"
    }
  }

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  // Format time
  const formatTime = (timeString: string) => {
    if (!timeString) return "-"
    return timeString
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Memuat data presensi...</p>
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

  if (!attendanceData) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <p>Data presensi tidak ditemukan</p>
        <Button className="mt-4" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Detail Presensi"
        description="Informasi lengkap presensi karyawan"
        actions={
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Informasi Presensi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Informasi Presensi
            </CardTitle>
            <CardDescription>Detail waktu dan status presensi</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Status:</span>
              <Badge variant={getStatusBadgeVariant(attendanceData.absen_kat)}>
                {getStatusLabel(attendanceData.absen_kat)}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Tanggal:</span>
              <span className="text-sm">{formatDate(attendanceData.absen_tgl)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Jam Masuk:</span>
              <span className="text-sm">{formatTime(attendanceData.absen_checkin)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Jam Keluar:</span>
              <span className="text-sm">{formatTime(attendanceData.absen_checkout)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Apel:</span>
              <span className="text-sm">{formatTime(attendanceData.absen_apel) || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Sore:</span>
              <span className="text-sm">{formatTime(attendanceData.absen_sore) || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">NIP:</span>
              <span className="text-sm">{attendanceData.absen_nip}</span>
            </div>
          </CardContent>
        </Card>

        {/* Informasi Karyawan */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informasi Karyawan
            </CardTitle>
            <CardDescription>Data karyawan yang melakukan presensi</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Username:</span>
              <span className="text-sm">{attendanceData.User.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Email:</span>
              <span className="text-sm">{attendanceData.User.email || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Level:</span>
              <span className="text-sm">{getLevelLabel(attendanceData.User.level)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">ID OPD:</span>
              <span className="text-sm">{attendanceData.User.id_opd || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">ID UPT:</span>
              <span className="text-sm">{attendanceData.User.id_upt || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Status:</span>
              <Badge variant={attendanceData.User.status === 10 ? "default" : "secondary"}>
                {attendanceData.User.status === 10 ? "Aktif" : "Tidak Aktif"}
              </Badge>
            </div>
            <Separator className="my-4" />
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => router.push(`/karyawan/${attendanceData.User.id}`)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Lihat Detail Karyawan
            </Button>
          </CardContent>
        </Card>

        {/* Informasi Lokasi */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Informasi Lokasi
            </CardTitle>
            <CardDescription>Detail lokasi tempat presensi dilakukan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Nama Lokasi:</span>
                  <span className="text-sm">{attendanceData.Lokasi.ket}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">ID Lokasi:</span>
                  <span className="text-sm">{attendanceData.Lokasi.lokasi_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Radius:</span>
                  <span className="text-sm">{attendanceData.Lokasi.range} meter</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Latitude:</span>
                  <span className="text-sm">{attendanceData.Lokasi.lat}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Longitude:</span>
                  <span className="text-sm">{attendanceData.Lokasi.lng}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Status Lokasi:</span>
                  <Badge variant={attendanceData.Lokasi.status ? "default" : "secondary"}>
                    {attendanceData.Lokasi.status ? "Aktif" : "Tidak Aktif"}
                  </Badge>
                </div>
              </div>
            </div>
            <Separator className="my-4" />
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => router.push(`/lokasi/${attendanceData.Lokasi.lokasi_id}`)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Lihat Detail Lokasi
            </Button>
          </CardContent>
        </Card>

        {/* Peta Lokasi */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Peta Lokasi
            </CardTitle>
            <CardDescription>
              Lokasi presensi dengan radius {attendanceData.Lokasi.range} meter
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] rounded-lg overflow-hidden border">
              <ViewOnlyMap
                center={[attendanceData.Lokasi.lat, attendanceData.Lokasi.lng]}
                zoom={15}
                selectedLocation={{
                  lat: attendanceData.Lokasi.lat,
                  lng: attendanceData.Lokasi.lng,
                  range: attendanceData.Lokasi.range
                }}
              />
            </div>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <p>• Area biru menunjukkan radius presensi</p>
              <p>• Karyawan dapat melakukan presensi dalam area ini</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 