"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowLeft, Edit, MapPin, Loader2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { LocationService, useApiCall, handleApiError } from "@/lib/api-client"
import { toast } from "sonner"
import { use } from "react"
import dynamic from "next/dynamic"

// Utility function for date formatting
const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateString
  }
}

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

// Tipe data untuk lokasi
interface Location {
  lokasi_id: number
  lat: number
  lng: number
  range: number
  id_skpd: string
  id_satker: string
  id_bidang: string | null
  ket: string
  status: boolean
  createdAt: string
  updatedAt: string
  skpd_data: {
    KDSKPD: string
    NMSKPD: string
    StatusSKPD: string
  }
  satker_data: {
    KDSATKER: string
    KDSKPD: string
    NMSATKER: string
    NAMA_JABATAN: string
    STATUS_SATKER: string
    TANGGAL_DIBUAT: string
    KETERANGAN_SATKER: string | null
    KDESELON: string
    BUP: number
    JENIS_JABATAN: string
    NO_URUT: number
    KODE_SIASN: string
  }
  bidang_data: {
    BIDANGF: string
    NMBIDANG: string
    NAMA_JABATAN: string
    KDSATKER: string
    STATUS_BIDANG: string
    TANGGAL_DIBUAT: string
    KETERANGAN: string | null
    KDESELON: string
    BUP: number | null
    JENIS_JABATAN: string
    KODE_SIASN: string | null
  } | null
}

// Tipe data untuk SKPD
interface Skpd {
  KDSKPD: string
  NMSKPD: string
  StatusSKPD: string
}

// Tipe data untuk presensi
interface Attendance {
  id: number
  date: string
  employee: string
  username: string
  checkIn: string
  checkOut: string
  status: "hadir" | "terlambat" | "absen"
}


export default function LokasiDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const locationId = Number.parseInt(resolvedParams.id)
  
  const [locationData, setLocationData] = useState<Location | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API hooks
  const { execute: fetchLocation } = useApiCall(LocationService.getLocation)

  // Fetch data lokasi saja
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch lokasi data saja - sudah termasuk skpd_data, satker_data, dan bidang_data
        const locationResult = await fetchLocation(locationId)
        setLocationData(locationResult.data)
        
        setError(null)
      } catch (err) {
        console.error("Failed to fetch data:", err)
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        toast.error(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    if (locationId) {
      fetchData()
    }
  }, [locationId, fetchLocation])

  // Format tanggal
  const formatDate = (dateString: string) => {
    if (!dateString) return "-"
    try {
      return new Date(dateString).toLocaleDateString("id-ID")
    } catch (error) {
      return dateString
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Memuat data lokasi...</div>
  }

  if (error || !locationData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-xl font-bold mb-4">Error</h2>
        <p className="text-muted-foreground mb-4">{error || "Data lokasi tidak ditemukan"}</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Detail Lokasi"
        description="Informasi lengkap lokasi presensi"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
            <Button onClick={() => router.push(`/lokasi/${locationId}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Informasi Lokasi */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Lokasi</CardTitle>
              <CardDescription>Detail lokasi presensi</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col">
              <div className="flex justify-center mb-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                  <MapPin className="h-12 w-12 text-primary" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-center mb-1">{locationData.ket}</h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                {locationData.skpd_data?.NMSKPD}
              </p>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">ID Lokasi:</span>
                  <span className="text-sm">{locationData.lokasi_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Latitude:</span>
                  <span className="text-sm">{locationData.lat}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Longitude:</span>
                  <span className="text-sm">{locationData.lng}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Radius:</span>
                  <span className="text-sm">{locationData.range} meter</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Status:</span>
                  <span className="text-sm">{locationData.status ? "Aktif" : "Tidak Aktif"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Dibuat pada:</span>
                  <span className="text-sm">{formatDate(locationData.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Diperbarui pada:</span>
                  <span className="text-sm">{formatDate(locationData.updatedAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informasi SKPD */}
          {locationData.skpd_data && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi SKPD</CardTitle>
                <CardDescription>Detail SKPD yang terkait dengan lokasi ini</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Kode SKPD:</span>
                    <span className="text-sm">{locationData.skpd_data.KDSKPD}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Nama SKPD:</span>
                    <span className="text-sm">{locationData.skpd_data.NMSKPD}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Status SKPD:</span>
                    <span className="text-sm">
                      <div
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          locationData.skpd_data.StatusSKPD === "Aktif" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {locationData.skpd_data.StatusSKPD}
                      </div>
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Informasi Satker */}
          {locationData.satker_data && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Satker</CardTitle>
                <CardDescription>Detail Satuan Kerja</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Kode Satker:</span>
                    <span className="text-sm">{locationData.satker_data.KDSATKER}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Nama Satker:</span>
                    <span className="text-sm">{locationData.satker_data.NMSATKER}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Nama Jabatan:</span>
                    <span className="text-sm">{locationData.satker_data.NAMA_JABATAN || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Eselon:</span>
                    <span className="text-sm">{locationData.satker_data.KDESELON || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Jenis Jabatan:</span>
                    <span className="text-sm">{locationData.satker_data.JENIS_JABATAN || "-"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Informasi Bidang */}
          {locationData.bidang_data && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Bidang</CardTitle>
                <CardDescription>Detail Bidang/Unit Kerja</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">ID Bidang:</span>
                    <span className="text-sm">{locationData.bidang_data.BIDANGF}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Nama Bidang:</span>
                    <span className="text-sm">{locationData.bidang_data.NMBIDANG}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Nama Jabatan:</span>
                    <span className="text-sm">{locationData.bidang_data.NAMA_JABATAN || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Eselon:</span>
                    <span className="text-sm">{locationData.bidang_data.KDESELON || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Status:</span>
                    <span className="text-sm">
                      <div
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          locationData.bidang_data.STATUS_BIDANG === "1" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {locationData.bidang_data.STATUS_BIDANG === "1" ? "Aktif" : "Tidak Aktif"}
                      </div>
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Peta Lokasi */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Peta Lokasi
              </CardTitle>
              <CardDescription>
                Lokasi presensi dengan radius {locationData.range} meter
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] rounded-lg overflow-hidden border">
                <ViewOnlyMap
                  center={[locationData.lat, locationData.lng]}
                  zoom={15}
                  selectedLocation={{
                    lat: locationData.lat,
                    lng: locationData.lng,
                    range: locationData.range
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
    </div>
  )
}
