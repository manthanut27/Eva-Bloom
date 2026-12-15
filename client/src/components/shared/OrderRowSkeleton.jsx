import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrderRowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-4 p-4 sm:p-5 bg-eva-surface-lowest border border-eva-outline-variant/65 rounded-xl"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32 bg-eva-surface-container-high" />
        <Skeleton className="h-3 w-24 bg-eva-surface-container-low" />
      </div>
      <Skeleton className="h-4 w-20 bg-eva-surface-container-high" />
      <Skeleton className="h-6 w-24 rounded-full bg-eva-surface-container-high" />
    </div>
  );
}
