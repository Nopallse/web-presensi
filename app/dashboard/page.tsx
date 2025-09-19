"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarClock, MapPin, Users, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import { apiClient, getServiceByLevel } from "@/lib/api-client"

// Tipe data untuk dashboard overview
interface DashboardOverview {
  overview: {
    totalUsers: number
    activeUsers: number
    inactiveUsers: number
    totalLocations: number
    activeLocations: number
  }
  todayStats: {
    totalAttendance: number
    present: number
    late: number
    absent: number
    attendanceRate: number
  }
  monthStats: {
    totalAttendance: number
    present: number
    late: number
    averageDaily: number
  }
  absenceStats: {
    pending: number
    approved: number
    rejected: number
  }
  latenessStats: {
    pending: number
    approved: number
    rejected: number
  }
}

// Tipe data untuk weekly stats
interface WeeklyStats {
  day: string
  date: string
  present: number
  late: number
  absent: number
}

// Tipe data untuk top users
interface TopUser {
  user: {
    id: number
    username: string
    email: string
    level: string
  }
  attendanceCount: number
  presentCount: number
  lateCount: number
  attendanceRate: number
}

// Tipe data untuk location stats
interface LocationStats {
  location: {
    lokasi_id: number
    ket: string
    lat: number
    lng: number
  }
  totalAttendance: number
  presentCount: number
  lateCount: number
  attendanceRate: number
}

// Tipe data untuk realtime stats
interface RealtimeStats {
  currentTime: string
  todayTotal: number
  notCheckedOut: number
  hourlyStats: Array<{
    hour: number
    count: number
  }>
  recentAttendance: Array<{
    id: number
    user: string
    checkin: string
    category: string
    timestamp: string
  }>
}

export default function DashboardPage() {
  const [overviewData, setOverviewData] = useState<DashboardOverview | null>(null)
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats[]>([])
  const [topUsers, setTopUsers] = useState<TopUser[]>([])
  const [locationStats, setLocationStats] = useState<LocationStats[]>([])
  const [realtimeStats, setRealtimeStats] = useState<RealtimeStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Get services based on user level
  const services = getServiceByLevel()

  // Fetch dashboard overview
  const fetchDashboardOverview = async () => {
    try {
      const data = await services.DashboardService.getOverview()
      setOverviewData(data.data)
    } catch (error) {
      console.error("Error fetching dashboard overview:", error)
      toast.error("Gagal memuat data dashboard")
    }
  }

  // Fetch weekly stats
  const fetchWeeklyStats = async () => {
    try {
      const data = await services.DashboardService.getWeeklyStats()
      setWeeklyStats(data.data)
    } catch (error) {
      console.error("Error fetching weekly stats:", error)
    }
  }

  // Fetch top users
  const fetchTopUsers = async () => {
    try {
      const data = await services.DashboardService.getTopUsers()
      setTopUsers(data.data)
    } catch (error) {
      console.error("Error fetching top users:", error)
    }
  }

  // Fetch location stats
  const fetchLocationStats = async () => {
    try {
      const data = await services.DashboardService.getLocationStats()
      setLocationStats(data.data)
    } catch (error) {
      console.error("Error fetching location stats:", error)
    }
  }

  // Fetch realtime stats
  const fetchRealtimeStats = async () => {
    try {
      const data = await services.DashboardService.getRealtimeStats()
      setRealtimeStats(data.data)
    } catch (error) {
      console.error("Error fetching realtime stats:", error)
    }
  }

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([
        fetchDashboardOverview(),
        fetchWeeklyStats(),
        fetchTopUsers(),
        fetchLocationStats(),
        fetchRealtimeStats()
      ])
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Effect to fetch data on mount
  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Auto refresh realtime data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRealtimeStats()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  // Format time
  const formatTime = (timeString: string) => {
    if (!timeString) return "-"
    return new Date(timeString).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  // Get status badge variant
  const getStatusBadgeVariant = (category: string) => {
    switch (category) {
      case "hadir":
        return "default"
      case "telat":
        return "secondary"
      case "izin":
      case "sakit":
      case "cuti":
      case "dinas":
        return "outline"
      default:
        return "outline"
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <PageHeader title="Dashboard" description="Ringkasan data presensi karyawan" />
        <div className="flex items-center justify-center h-[50vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Memuat data dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <PageHeader title="Dashboard" description="Ringkasan data presensi karyawan" />

      {/* Overview Stats */}
      {overviewData && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Karyawan</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewData.overview.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {overviewData.overview.activeUsers} aktif, {overviewData.overview.inactiveUsers} tidak aktif
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Lokasi</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewData.overview.totalLocations}</div>
              <p className="text-xs text-muted-foreground">
                {overviewData.overview.activeLocations} lokasi aktif
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Presensi Hari Ini</CardTitle>
              <CalendarClock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewData.todayStats.totalAttendance}</div>
              <p className="text-xs text-muted-foreground">
                {overviewData.todayStats.attendanceRate}% dari total karyawan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rata-rata Harian</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overviewData.monthStats.averageDaily}</div>
              <p className="text-xs text-muted-foreground">
                rata-rata per hari bulan ini
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Today's Quick Stats */}
      {overviewData && (
        <div className="grid gap-4 md:grid-cols-4 mt-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Hadir</p>
                  <p className="text-2xl font-bold text-green-600">{overviewData.todayStats.present}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium">Terlambat</p>
                  <p className="text-2xl font-bold text-yellow-600">{overviewData.todayStats.late}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <div>
                  <p className="text-sm font-medium">Absen</p>
                  <p className="text-2xl font-bold text-red-600">{overviewData.todayStats.absent}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Belum Checkout</p>
                  <p className="text-2xl font-bold text-blue-600">{realtimeStats?.notCheckedOut || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="harian" className="mt-6">
        <TabsList>
          <TabsTrigger value="harian">Harian</TabsTrigger>
          <TabsTrigger value="mingguan">Mingguan</TabsTrigger>
          <TabsTrigger value="bulanan">Bulanan</TabsTrigger>
        </TabsList>

        <TabsContent value="harian" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Statistik Presensi Hari Ini</CardTitle>
                <CardDescription>Kehadiran per jam hari ini</CardDescription>
              </CardHeader>
              <CardContent>
                {realtimeStats ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-6 gap-2">
                      {realtimeStats.hourlyStats.map((stat) => (
                        <div key={stat.hour} className="text-center">
                          <div className="text-sm font-medium">{stat.hour}:00</div>
                          <div className="text-2xl font-bold text-primary">{stat.count}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada data statistik hari ini
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Kehadiran Terbaru</CardTitle>
                <CardDescription>5 menit terakhir</CardDescription>
              </CardHeader>
              <CardContent>
                {realtimeStats?.recentAttendance && realtimeStats.recentAttendance.length > 0 ? (
                  <div className="space-y-3">
                    {realtimeStats.recentAttendance.slice(0, 5).map((attendance) => (
                      <div key={attendance.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{attendance.user}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatTime(attendance.checkin)}
                          </p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(attendance.category)}>
                          {attendance.category}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada kehadiran terbaru
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mingguan" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Statistik Presensi Mingguan</CardTitle>
                <CardDescription>Kehadiran per hari dalam seminggu</CardDescription>
              </CardHeader>
              <CardContent>
                {weeklyStats.length > 0 ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-7 gap-2">
                      {weeklyStats.map((stat) => (
                        <div key={stat.day} className="text-center">
                          <div className="text-sm font-medium">{stat.day}</div>
                          <div className="text-lg font-bold text-green-600">{stat.present}</div>
                          <div className="text-xs text-yellow-600">{stat.late}</div>
                          <div className="text-xs text-red-600">{stat.absent}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada data statistik mingguan
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>Karyawan dengan kehadiran terbaik</CardDescription>
              </CardHeader>
              <CardContent>
                {topUsers.length > 0 ? (
                  <div className="space-y-3">
                    {topUsers.slice(0, 5).map((user, index) => (
                      <div key={user.user.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{user.user.username}</p>
                            <p className="text-xs text-muted-foreground">
                              {user.attendanceCount} hari
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">{user.attendanceRate}%</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada data top performers
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bulanan" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Statistik Presensi Bulanan</CardTitle>
                <CardDescription>Ringkasan kehadiran bulan ini</CardDescription>
              </CardHeader>
              <CardContent>
                {overviewData ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{overviewData.monthStats.present}</div>
                        <div className="text-sm text-muted-foreground">Hadir</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{overviewData.monthStats.late}</div>
                        <div className="text-sm text-muted-foreground">Terlambat</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{overviewData.monthStats.averageDaily}</div>
                        <div className="text-sm text-muted-foreground">Rata-rata/Hari</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada data statistik bulanan
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Statistik Lokasi</CardTitle>
                <CardDescription>Kehadiran per lokasi</CardDescription>
              </CardHeader>
              <CardContent>
                {locationStats.length > 0 ? (
                  <div className="space-y-3">
                    {locationStats.slice(0, 5).map((location) => (
                      <div key={location.location.lokasi_id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{location.location.ket}</p>
                          <p className="text-xs text-muted-foreground">
                            {location.totalAttendance} kehadiran
                          </p>
                        </div>
                        <Badge variant="outline">{location.attendanceRate}%</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada data statistik lokasi
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
