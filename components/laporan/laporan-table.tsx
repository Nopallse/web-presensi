"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const data = [
  {
    date: "01/05/2025",
    total: 124,
    present: 120,
    late: 4,
    absent: 0,
    avgHours: "8.5",
  },
  {
    date: "02/05/2025",
    total: 124,
    present: 118,
    late: 6,
    absent: 0,
    avgHours: "8.4",
  },
  {
    date: "03/05/2025",
    total: 124,
    present: 115,
    late: 9,
    absent: 0,
    avgHours: "8.3",
  },
  {
    date: "04/05/2025",
    total: 124,
    present: 0,
    late: 0,
    absent: 124,
    avgHours: "0.0",
  },
  {
    date: "05/05/2025",
    total: 124,
    present: 119,
    late: 5,
    absent: 0,
    avgHours: "8.6",
  },
  {
    date: "06/05/2025",
    total: 124,
    present: 117,
    late: 7,
    absent: 0,
    avgHours: "8.5",
  },
  {
    date: "07/05/2025",
    total: 124,
    present: 116,
    late: 8,
    absent: 0,
    avgHours: "8.4",
  },
  {
    date: "08/05/2025",
    total: 124,
    present: 120,
    late: 4,
    absent: 0,
    avgHours: "8.7",
  },
  {
    date: "09/05/2025",
    total: 124,
    present: 118,
    late: 6,
    absent: 0,
    avgHours: "8.5",
  },
  {
    date: "10/05/2025",
    total: 124,
    present: 115,
    late: 9,
    absent: 0,
    avgHours: "8.3",
  },
]

export function LaporanTable() {
  return (
    <div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Total Karyawan</TableHead>
              <TableHead>Hadir</TableHead>
              <TableHead>Terlambat</TableHead>
              <TableHead>Absen</TableHead>
              <TableHead>Rata-rata Jam</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.date}>
                <TableCell className="font-medium">{row.date}</TableCell>
                <TableCell>{row.total}</TableCell>
                <TableCell>{row.present}</TableCell>
                <TableCell>{row.late}</TableCell>
                <TableCell>{row.absent}</TableCell>
                <TableCell>{row.avgHours} jam</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
