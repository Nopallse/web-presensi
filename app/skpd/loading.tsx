import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/page-header"

export default function SkpdLoading() {
  return (
    <div className="flex flex-col">
      <PageHeader
        title="SKPD"
        description="Memuat data SKPD..."
      />

      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <Skeleton className="h-4 w-full" />
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 gap-4">
        <Skeleton className="h-10 w-full max-w-sm" />
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Skeleton className="h-10 w-[180px]" />
          <Skeleton className="h-10 w-20" />
        </div>
      </div>

      <div className="mb-4 p-4 bg-muted/50 rounded-lg">
        <Skeleton className="h-4 w-48 mb-2" />
        <Skeleton className="h-3 w-32" />
      </div>

      <div className="rounded-md border">
        <div className="p-4">
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 