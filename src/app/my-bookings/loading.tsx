import { Skeleton } from '@/components/ui/Skeleton';

export default function BookingsLoading() {
  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <Skeleton className="h-9 w-48 rounded-xl mb-6" />
        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200 pb-1">
          {['Upcoming', 'Past', 'Cancelled'].map((t) => (
            <Skeleton key={t} className="h-10 w-28 rounded-t-xl" />
          ))}
        </div>
        {/* Booking cards */}
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex">
              <Skeleton className="w-40 h-36 flex-shrink-0 rounded-none" />
              <div className="flex-1 p-5 space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-48 rounded" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-32 rounded" />
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-4 w-24 rounded" />
                </div>
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-9 w-24 rounded-xl" />
                  <Skeleton className="h-9 w-24 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
