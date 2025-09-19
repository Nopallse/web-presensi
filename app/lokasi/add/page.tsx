"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PageHeader } from "@/components/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ReactSelectWrapper } from "@/components/react-select-wrapper"
import { toast } from "sonner"
import dynamic from "next/dynamic"
import { LocationService, SkpdService, SatkerService, BidangService, useApiCall, handleApiError } from "@/lib/api-client"
import { AuthWrapper } from "@/components/auth-wrapper"

// Import Map component dynamically to avoid SSR issues
const Map = dynamic(() => import("@/components/map"), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-muted animate-pulse" />
})

export default function AddLokasiPageWithAuth() {
  return (
    <AuthWrapper>
      <AddLokasiPage />
    </AuthWrapper>
  )
}

function AddLokasiPage() {
  const router = useRouter()
  const [location, setLocation] = useState({
    ket: "",
    lat: "",
    lng: "",
    range: "",
    id_skpd: "",
    id_satker: "",
    id_bidang: "",
    status: true
  })

  // API hook for creating location
  const { execute: createLocation, loading: isCreating } = useApiCall(LocationService.createLocation)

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
    if (!location.id_skpd) {
      console.log("SKPD belum dipilih, tidak dapat mencari Satker")
      return []
    }
    
    try {
      const result = await SatkerService.searchSatkerInSkpd(location.id_skpd, query)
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
    if (!location.id_skpd || !location.id_satker) {
      console.log("SKPD atau Satker belum dipilih, tidak dapat mencari Bidang")
      return []
    }
    
    try {
      const result = await BidangService.searchBidangInSatker(location.id_skpd, location.id_satker, query)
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

  // Handle map click
  const handleMapClick = (lat: number, lng: number) => {
    setLocation(prev => ({
      ...prev,
      lat: lat.toString(),
      lng: lng.toString()
    }))
  }

  // Handle SKPD change - reset Satker and Bidang
  const handleSkpdChange = (value: string) => {
    setLocation(prev => ({
      ...prev,
      id_skpd: value,
      id_satker: "", // Reset satker when SKPD changes
      id_bidang: ""  // Reset bidang when SKPD changes
    }))
  }

  // Handle Satker change - reset Bidang
  const handleSatkerChange = (value: string) => {
    setLocation(prev => ({
      ...prev,
      id_satker: value,
      id_bidang: ""  // Reset bidang when Satker changes
    }))
  }

  // Handle Bidang change
  const handleBidangChange = (value: string) => {
    setLocation(prev => ({
      ...prev,
      id_bidang: value
    }))
  }

  // Handle radius change
  const handleRadiusChange = (radius: number) => {
    setLocation(prev => ({
      ...prev,
      range: radius.toString()
    }))
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await createLocation({
        ...location,
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lng),
        range: parseFloat(location.range),
        id_bidang: location.id_bidang ? parseInt(location.id_bidang) : null
      })

      toast.success("Lokasi berhasil ditambahkan")
      router.push("/lokasi")
    } catch (error) {
      toast.error(handleApiError(error))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tambah Lokasi Baru"
        description="Tambahkan lokasi baru dengan menentukan titik pada peta atau input manual"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Map Section */}
        <div className="space-y-4">
          <div className="h-[400px] rounded-lg overflow-hidden border">
            <Map
              center={[location.lat ? parseFloat(location.lat) : -6.2088, location.lng ? parseFloat(location.lng) : 106.8456]}
              zoom={13}
              onMapClick={handleMapClick}
              selectedLocation={location.lat && location.lng ? {
                lat: parseFloat(location.lat),
                lng: parseFloat(location.lng),
                range: location.range ? parseFloat(location.range) : 0
              } : undefined}
              onRadiusChange={handleRadiusChange}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            Klik pada peta untuk menentukan lokasi, atau gunakan input manual di sebelah kanan
          </div>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ket">Keterangan</Label>
            <Input
              id="ket"
              value={location.ket}
              onChange={(e) => setLocation(prev => ({ ...prev, ket: e.target.value }))}
              placeholder="Masukkan keterangan lokasi"
              required
            />
          </div>

          <ReactSelectWrapper
            label="SKPD"
            placeholder="Ketik untuk mencari SKPD..."
            value={location.id_skpd}
            onValueChange={handleSkpdChange}
            onSearch={searchSkpd}
            required
          />

          <ReactSelectWrapper
            label="Satker"
            placeholder={location.id_skpd ? "Ketik untuk mencari Satker..." : "Pilih SKPD terlebih dahulu"}
            value={location.id_satker}
            onValueChange={handleSatkerChange}
            onSearch={searchSatker}
            disabled={!location.id_skpd}
            required
          />

          <ReactSelectWrapper
            label="Bidang"
            placeholder={location.id_satker ? "Ketik untuk mencari Bidang (opsional)..." : "Pilih Satker terlebih dahulu"}
            value={location.id_bidang}
            onValueChange={handleBidangChange}
            onSearch={searchBidang}
            disabled={!location.id_satker}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={location.lat}
                onChange={(e) => setLocation(prev => ({ ...prev, lat: e.target.value }))}
                placeholder="Masukkan latitude"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={location.lng}
                onChange={(e) => setLocation(prev => ({ ...prev, lng: e.target.value }))}
                placeholder="Masukkan longitude"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="range">Radius (meter)</Label>
            <Input
              id="range"
              type="number"
              min="25"
              max="200"
              step="25"
              value={location.range}
              onChange={(e) => setLocation(prev => ({ ...prev, range: e.target.value }))}
              placeholder="Masukkan radius dalam meter"
              required
            />
            <p className="text-xs text-muted-foreground">
              Jarak maksimal untuk presensi dari lokasi ini (25-200 meter)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={location.status ? "true" : "false"}
              onValueChange={(value) => setLocation(prev => ({ ...prev, status: value === "true" }))}
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Aktif</SelectItem>
                <SelectItem value="false">Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/lokasi")}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
} 