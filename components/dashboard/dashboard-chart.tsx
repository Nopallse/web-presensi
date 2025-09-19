"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

const data = [
  {
    name: "Senin",
    masuk: 120,
    terlambat: 4,
  },
  {
    name: "Selasa",
    masuk: 118,
    terlambat: 6,
  },
  {
    name: "Rabu",
    masuk: 115,
    terlambat: 9,
  },
  {
    name: "Kamis",
    masuk: 119,
    terlambat: 5,
  },
  {
    name: "Jumat",
    masuk: 117,
    terlambat: 7,
  },
  {
    name: "Sabtu",
    masuk: 60,
    terlambat: 2,
  },
  {
    name: "Minggu",
    masuk: 0,
    terlambat: 0,
  },
]

export function DashboardChart() {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
        <Bar dataKey="masuk" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} className="fill-primary" />
        <Bar dataKey="terlambat" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} className="fill-destructive" />
      </BarChart>
    </ResponsiveContainer>
  )
}
