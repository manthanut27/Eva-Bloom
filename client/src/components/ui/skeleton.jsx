import { cn } from '@/lib/utils';
import React from 'react';

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-eva-surface-container-high', className)}
      {...props}
    />
  );
}

export { Skeleton };
