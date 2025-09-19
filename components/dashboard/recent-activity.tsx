import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const activities = [
  {
    id: 1,
    user: {
      name: "Budi Santoso",
      avatar: "/placeholder.svg?height=32&width=32",
      initial: "BS",
    },
    type: "masuk",
    time: "08:02",
    location: "Kantor Pusat",
  },
  {
    id: 2,
    user: {
      name: "Siti Rahayu",
      avatar: "/placeholder.svg?height=32&width=32",
      initial: "SR",
    },
    type: "masuk",
    time: "08:05",
    location: "Kantor Pusat",
  },
  {
    id: 3,
    user: {
      name: "Ahmad Hidayat",
      avatar: "/placeholder.svg?height=32&width=32",
      initial: "AH",
    },
    type: "terlambat",
    time: "08:32",
    location: "Kantor Pusat",
  },
  {
    id: 4,
    user: {
      name: "Dewi Lestari",
      avatar: "/placeholder.svg?height=32&width=32",
      initial: "DL",
    },
    type: "masuk",
    time: "07:55",
    location: "LDKOM",
  },
  {
    id: 5,
    user: {
      name: "Rudi Hartono",
      avatar: "/placeholder.svg?height=32&width=32",
      initial: "RH",
    },
    type: "keluar",
    time: "17:05",
    location: "Kantor Pusat",
  },
]

export function RecentActivity() {
  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src={activity.user.avatar || "/placeholder.svg"} alt={activity.user.name} />
            <AvatarFallback>{activity.user.initial}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium leading-none">{activity.user.name}</p>
            <p className="text-sm text-muted-foreground">
              {activity.type === "masuk" && "Masuk"}
              {activity.type === "terlambat" && "Terlambat"}
              {activity.type === "keluar" && "Keluar"} pukul {activity.time} di {activity.location}
            </p>
          </div>
          <div
            className={`h-2 w-2 rounded-full ${
              activity.type === "masuk"
                ? "bg-green-500"
                : activity.type === "terlambat"
                  ? "bg-yellow-500"
                  : "bg-blue-500"
            }`}
          />
        </div>
      ))}
    </div>
  )
}
