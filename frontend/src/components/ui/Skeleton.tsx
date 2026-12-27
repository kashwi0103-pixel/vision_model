import React from 'react';
import { cn } from '../../lib/utils';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn('animate-pulse rounded-[10px] bg-neutral-200/70', className)}
    aria-hidden="true"
  />
);
