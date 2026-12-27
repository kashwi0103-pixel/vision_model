import React from 'react';
import { cn } from '../../lib/utils';

export type BadgeTone = 'orange' | 'success' | 'warning' | 'error' | 'neutral' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  orange: 'bg-brand-light text-brand border-brand-muted/60',
  success: 'bg-status-successBg text-status-success border-emerald-200/80',
  warning: 'bg-status-warningBg text-amber-700 border-amber-200/80',
  error: 'bg-status-errorBg text-status-error border-red-200/80',
  info: 'bg-status-infoBg text-status-info border-blue-200/80',
  neutral: 'bg-neutral-100 text-ink-secondary border-line',
};

const dotClasses: Record<BadgeTone, string> = {
  orange: 'bg-brand',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  error: 'bg-status-error',
  info: 'bg-status-info',
  neutral: 'bg-ink-muted',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  dot = false,
  className,
  children,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-[12px] font-medium border whitespace-nowrap leading-none',
        toneClasses[tone],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotClasses[tone])} />}
      {children}
    </span>
  );
};
