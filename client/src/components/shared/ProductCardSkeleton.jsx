import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      <Skeleton className="aspect-[4/5] w-full rounded-xl mb-3.5 bg-eva-surface-container-high" />
      <div className="flex flex-col items-center gap-2 px-2">
        <Skeleton className="h-3 w-16 bg-eva-surface-container-low" />
        <Skeleton className="h-5 w-3/4 bg-eva-surface-container-high" />
        <Skeleton className="h-4 w-20 bg-eva-surface-container-low" />
      </div>
    </div>
  );
}
