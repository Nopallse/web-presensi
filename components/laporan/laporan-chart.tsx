"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const data = [
  {
    name: "1 Mei",
    hadir: 120,
    terlambat: 4,
    absen: 0,
  },
  {
    name: "2 Mei",
    hadir: 118,
    terlambat: 6,
    absen: 0,
  },
  {
    name: "3 Mei",
    hadir: 115,
    terlambat: 9,
    absen: 0,
  },
  {
    name: "4 Mei",
    hadir: 0,
    terlambat: 0,
    absen: 124,
  },
  {
    name: "5 Mei",
    hadir: 119,
    terlambat: 5,
    absen: 0,
  },
  {
    name: "6 Mei",
    hadir: 117,
    terlambat: 7,
    absen: 0,
  },
  {
    name: "7 Mei",
    hadir: 116,
    terlambat: 8,
    absen: 0,
  },
  {
    name: "8 Mei",
    hadir: 120,
    terlambat: 4,
    absen: 0,
  },
  {
    name: "9 Mei",
    hadir: 118,
    terlambat: 6,
    absen: 0,
  },
  {
    name: "10 Mei",
    hadir: 115,
    terlambat: 9,
    absen: 0,
  },
  {
    name: "11 Mei",
    hadir: 0,
    terlambat: 0,
    absen: 124,
  },
  {
    name: "12 Mei",
    hadir: 119,
    terlambat: 5,
    absen: 0,
  },
  {
    name: "13 Mei",
    hadir: 117,
    terlambat: 7,
    absen: 0,
  },
  {
    name: "14 Mei",
    hadir: 116,
    terlambat: 8,
    absen: 0,
  },
]

export function LaporanChart() {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
        <Tooltip />
        <Legend />
        <Bar dataKey="hadir" name="Hadir" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} className="fill-primary" />
        <Bar dataKey="terlambat" name="Terlambat" fill="hsl(var(--warning, 48 96% 89%))" radius={[4, 4, 0, 0]} />
        <Bar
          dataKey="absen"
          name="Absen"
          fill="hsl(var(--destructive))"
          radius={[4, 4, 0, 0]}
          className="fill-destructive"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
