import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center text-center py-12 px-6 rounded-card border border-dashed border-line bg-canvas/60',
      className
    )}
  >
    <div className="w-12 h-12 rounded-[14px] bg-brand-light text-brand flex items-center justify-center mb-4">
      {icon || <Inbox className="w-5 h-5" />}
    </div>
    <h3 className="text-[16px] font-semibold text-ink mb-1">{title}</h3>
    <p className="text-[13.5px] text-ink-secondary max-w-sm mb-5">{description}</p>
    {action}
  </div>
);
