import { Skeleton, SkeletonDetailPage } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

type RouteLoadingVariant = 'detail' | 'form' | 'dashboard';

interface RouteLoadingProps {
  variant?: RouteLoadingVariant;
  label?: string;
}

function FormLoading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-8 h-4 w-72 max-w-full" />
        <div className="space-y-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Skeleton className="h-11 w-full rounded-xl sm:w-28" />
          <Skeleton className="h-11 w-full rounded-xl sm:w-36" />
        </div>
      </div>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-11 w-36 rounded-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <Skeleton className="mb-4 h-10 w-10 rounded-xl" />
            <Skeleton className="mb-2 h-7 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export function RouteLoading({ variant = 'detail', label = 'Loading page' }: RouteLoadingProps) {
  return (
    <main className={cn('min-h-[60vh] bg-[#F8F9FA]')} aria-busy="true" aria-label={label}>
      {variant === 'form' && <FormLoading />}
      {variant === 'dashboard' && <DashboardLoading />}
      {variant === 'detail' && <SkeletonDetailPage />}
    </main>
  );
}
