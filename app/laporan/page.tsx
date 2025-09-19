"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/page-header"
import { Download, FileText, Printer } from "lucide-react"
import { DatePickerWithRange } from "@/components/date-picker-with-range"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LaporanChart } from "@/components/laporan/laporan-chart"
import { LaporanTable } from "@/components/laporan/laporan-table"

export default function LaporanPage() {
  const [selectedLocation, setSelectedLocation] = useState("all")

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Laporan"
        description="Laporan presensi karyawan"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        }
      />

      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 py-4">
        <DatePickerWithRange />
        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Pilih Lokasi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Lokasi</SelectItem>
            <SelectItem value="kantor-pusat">Kantor Pusat</SelectItem>
            <SelectItem value="ldkom">LDKOM</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Kehadiran</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,345</div>
            <p className="text-xs text-muted-foreground">+12% dari bulan lalu</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Keterlambatan</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">187</div>
            <p className="text-xs text-muted-foreground">-3% dari bulan lalu</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absensi</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68</div>
            <p className="text-xs text-muted-foreground">+2% dari bulan lalu</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Jam Kerja</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8.5 jam</div>
            <p className="text-xs text-muted-foreground">+0.2 jam dari bulan lalu</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="grafik" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="grafik">Grafik</TabsTrigger>
          <TabsTrigger value="tabel">Tabel</TabsTrigger>
        </TabsList>

        <TabsContent value="grafik" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Statistik Presensi</CardTitle>
              <CardDescription>Statistik presensi karyawan berdasarkan periode yang dipilih</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <LaporanChart />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tabel" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Presensi</CardTitle>
              <CardDescription>Data presensi karyawan berdasarkan periode yang dipilih</CardDescription>
            </CardHeader>
            <CardContent>
              <LaporanTable />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
