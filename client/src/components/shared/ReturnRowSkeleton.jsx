import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ReturnRowSkeleton() {
  return (
    <div className="flex items-center justify-between p-4 border border-eva-outline/20 rounded-lg">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
  );
}
