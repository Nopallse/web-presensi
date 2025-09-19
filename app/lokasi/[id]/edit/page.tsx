"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { SearchableSelect } from "@/components/searchable-select"
import { ReactSelectWrapper } from "@/components/react-select-wrapper"
import { ArrowLeft, Save, MapPin, Loader2 } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { LocationService, SkpdService, SatkerService, BidangService, useApiCall, handleApiError } from "@/lib/api-client"
import dynamic from "next/dynamic"
import { use } from "react"
import { AuthWrapper } from "@/components/auth-wrapper"

// Dynamic import untuk Map component
const Map = dynamic(() => import("@/components/map"), {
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
  id_bidang: number | null
  ket: string
  status: boolean
  createdAt: string
  updatedAt: string
}

export default function EditLokasiPageWithAuth({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AuthWrapper>
      <EditLokasiPage params={params} />
    </AuthWrapper>
  )
}

function EditLokasiPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const locationId = Number.parseInt(resolvedParams.id)

  const [location, setLocation] = useState<Location | null>(null)
  const [formData, setFormData] = useState({
    ket: "",
    lat: "",
    lng: "",
    range: "",
    id_skpd: "",
    id_satker: "",
    id_bidang: "",
    status: true
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMapReady, setIsMapReady] = useState(false)

  // API hooks
  const { execute: fetchLocation } = useApiCall(LocationService.getLocation)
  const { execute: updateLocation, loading: isUpdating } = useApiCall(LocationService.updateLocation)

  // Search functions for dropdowns
  const searchSkpd = async (query: string) => {
    try {
      const result = await SkpdService.searchSkpd(query)
      return result.data.map((skpd: any) => ({
        value: skpd.KDSKPD,
        label: `${skpd.KDSKPD} - ${skpd.NMSKPD}`,
        description: `Status: ${skpd.StatusSKPD} | Karyawan: ${skpd.employee_count || 0}`
      }))
    } catch (error) {
      console.error("Error searching SKPD:", error)
      return []
    }
  }

  const searchSatker = async (query: string) => {
    if (!formData.id_skpd) {
      console.log("SKPD belum dipilih, tidak dapat mencari Satker")
      return []
    }
    
    try {
      const result = await SatkerService.searchSatkerInSkpd(formData.id_skpd, query)
      return result.data.map((satker: any) => ({
        value: satker.KDSATKER,
        label: `${satker.KDSATKER} - ${satker.NMSATKER}`,
        description: `SKPD: ${satker.KDSKPD} | Status: ${satker.STATUS_SATKER === "1" ? "Aktif" : "Tidak Aktif"}`
      }))
    } catch (error) {
      console.error("Error searching Satker:", error)
      return []
    }
  }

  const searchBidang = async (query: string) => {
    if (!formData.id_skpd || !formData.id_satker) {
      console.log("SKPD atau Satker belum dipilih, tidak dapat mencari Bidang")
      return []
    }
    
    try {
      const result = await BidangService.searchBidangInSatker(formData.id_skpd, formData.id_satker, query)
      return result.data.map((bidang: any) => ({
        value: bidang.BIDANGF,
        label: `${bidang.BIDANGF} - ${bidang.NMBIDANG}`,
        description: `Satker: ${bidang.KDSATKER} | Status: ${bidang.STATUS_BIDANG === "1" ? "Aktif" : "Tidak Aktif"}`
      }))
    } catch (error) {
      console.error("Error searching Bidang:", error)
      return []
    }
  }

  // Fetch location data
  useEffect(() => {
    const loadLocation = async () => {
      try {
        setLoading(true)
        const result = await fetchLocation(locationId)
        const locationData = result.data
        setLocation(locationData)
        
        // Set form data
        setFormData({
          ket: locationData.ket || "",
          lat: locationData.lat?.toString() || "",
          lng: locationData.lng?.toString() || "",
          range: locationData.range?.toString() || "100",
          id_skpd: locationData.id_skpd || "",
          id_satker: locationData.id_satker || "",
          id_bidang: locationData.id_bidang?.toString() || "",
          status: locationData.status
        })
        
        setIsMapReady(true)
      } catch (err) {
        console.error("Failed to fetch location:", err)
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        toast.error(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    if (locationId) {
      loadLocation()
    }
  }, [locationId, fetchLocation])

  // Handle map click - update form coordinates
  const handleMapClick = (lat: number, lng: number) => {
    console.log("Map clicked:", lat, lng)
    setFormData(prev => ({
      ...prev,
      lat: lat.toFixed(6),
      lng: lng.toFixed(6)
    }))
  }

  // Handle radius change from map
  const handleRadiusChange = (radius: number) => {
    console.log("Radius changed:", radius)
    setFormData(prev => ({
      ...prev,
      range: radius.toString()
    }))
  }

  // Handle form input change
  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle coordinate input change - update map if valid
  const handleCoordinateChange = (field: 'lat' | 'lng', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle radius input change
  const handleRadiusInputChange = (value: string) => {
    const radius = parseInt(value) || 100
    setFormData(prev => ({
      ...prev,
      range: radius.toString()
    }))
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!location) return

    // Validate required fields
    if (!formData.ket.trim()) {
      toast.error("Keterangan lokasi harus diisi")
      return
    }

    if (!formData.lat || !formData.lng) {
      toast.error("Koordinat lokasi harus diisi")
      return
    }

    const lat = parseFloat(formData.lat)
    const lng = parseFloat(formData.lng)
    const range = parseFloat(formData.range)

    if (isNaN(lat) || isNaN(lng) || isNaN(range)) {
      toast.error("Koordinat dan radius harus berupa angka yang valid")
      return
    }

    try {
      const updateData = {
        ket: formData.ket.trim(),
        lat: lat,
        lng: lng,
        range: range,
        id_skpd: formData.id_skpd.trim() || undefined,
        id_satker: formData.id_satker.trim() || undefined,
        id_bidang: formData.id_bidang ? parseInt(formData.id_bidang) : undefined,
        status: formData.status
      }

      await updateLocation(locationId, updateData)
      
      toast.success("Lokasi berhasil diperbarui")
      router.push(`/lokasi/${locationId}`)
    } catch (err) {
      console.error("Failed to update location:", err)
      const errorMessage = handleApiError(err)
      toast.error(errorMessage)
    }
  }

  // Get current map center and selected location
  const getMapCenter = (): [number, number] => {
    const lat = parseFloat(formData.lat) || -6.2088
    const lng = parseFloat(formData.lng) || 106.8456
    return [lat, lng]
  }

  const getSelectedLocation = () => {
    const lat = parseFloat(formData.lat) || -6.2088
    const lng = parseFloat(formData.lng) || 106.8456
    const range = parseFloat(formData.range) || 100
    return { lat, lng, range }
  }

  if (loading) {
    return (
      <div className="flex flex-col">
        <PageHeader
          title="Edit Lokasi"
          description="Edit informasi lokasi presensi"
          actions={
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
          }
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Memuat data lokasi...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !location) {
    return (
      <div className="flex flex-col">
        <PageHeader
          title="Edit Lokasi"
          description="Edit informasi lokasi presensi"
          actions={
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
          }
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {error || "Lokasi tidak ditemukan"}
            </p>
            <Button 
              variant="outline" 
              onClick={() => router.back()}
              className="mt-4"
            >
              Kembali
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Edit Lokasi"
        description="Edit informasi lokasi presensi"
        actions={
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Peta Lokasi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] rounded-lg overflow-hidden border">
                  {isMapReady && (
                    <Map
                      center={getMapCenter()}
                      zoom={15}
                      onMapClick={handleMapClick}
                      selectedLocation={getSelectedLocation()}
                      onRadiusChange={handleRadiusChange}
                    />
                  )}
                </div>
                <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <p>• Klik pada peta untuk mengatur koordinat lokasi</p>
                  <p>• Drag marker untuk memindahkan lokasi</p>
                  <p>• Gunakan slider untuk mengatur radius presensi</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Form Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Lokasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Keterangan */}
                <div className="space-y-2">
                  <Label htmlFor="ket">Keterangan Lokasi *</Label>
                  <Input
                    id="ket"
                    value={formData.ket}
                    onChange={(e) => handleInputChange("ket", e.target.value)}
                    placeholder="Masukkan keterangan lokasi"
                    required
                  />
                </div>

                {/* Koordinat */}
                <div className="space-y-3">
                  <Label>Koordinat Lokasi *</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lat" className="text-sm">Latitude</Label>
                      <Input
                        id="lat"
                        type="number"
                        step="any"
                        value={formData.lat}
                        onChange={(e) => handleCoordinateChange("lat", e.target.value)}
                        placeholder="Latitude"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lng" className="text-sm">Longitude</Label>
                      <Input
                        id="lng"
                        type="number"
                        step="any"
                        value={formData.lng}
                        onChange={(e) => handleCoordinateChange("lng", e.target.value)}
                        placeholder="Longitude"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Radius */}
                <div className="space-y-2">
                  <Label htmlFor="range">Radius (meter) *</Label>
                  <Input
                    id="range"
                    type="number"
                    min="25"
                    max="200"
                    step="25"
                    value={formData.range}
                    onChange={(e) => handleRadiusInputChange(e.target.value)}
                    placeholder="Radius dalam meter"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Jarak maksimal untuk presensi dari lokasi ini
                  </p>
                </div>

                {/* ID SKPD */}
                <ReactSelectWrapper
                  label="SKPD"
                  placeholder="Ketik untuk mencari SKPD..."
                  value={formData.id_skpd}
                  onValueChange={(value) => {
                    handleInputChange("id_skpd", value)
                    // Reset satker dan bidang ketika SKPD berubah
                    handleInputChange("id_satker", "")
                    handleInputChange("id_bidang", "")
                  }}
                  onSearch={searchSkpd}
                  required
                />

                {/* ID Satker */}
                <ReactSelectWrapper
                  label="Satker"
                  placeholder={formData.id_skpd ? "Ketik untuk mencari Satker..." : "Pilih SKPD terlebih dahulu"}
                  value={formData.id_satker}
                  onValueChange={(value) => {
                    handleInputChange("id_satker", value)
                    // Reset bidang ketika Satker berubah
                    handleInputChange("id_bidang", "")
                  }}
                  onSearch={searchSatker}
                  disabled={!formData.id_skpd}
                  required
                />

                {/* ID Bidang */}
                <ReactSelectWrapper
                  label="Bidang"
                  placeholder={formData.id_satker ? "Ketik untuk mencari Bidang (opsional)..." : "Pilih Satker terlebih dahulu"}
                  value={formData.id_bidang}
                  onValueChange={(value) => handleInputChange("id_bidang", value)}
                  onSearch={searchBidang}
                  disabled={!formData.id_satker}
                />

                {/* Status */}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <Label htmlFor="status" className="text-base">Status Aktif</Label>
                    <p className="text-sm text-muted-foreground">
                      Lokasi dapat digunakan untuk presensi
                    </p>
                  </div>
                  <Switch
                    id="status"
                    checked={formData.status}
                    onCheckedChange={(checked) => handleInputChange("status", checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isUpdating}
                className="flex-1"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Simpan Perubahan
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
} 