import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const padClasses = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  className,
  padding = 'md',
  hoverable = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-surface border border-line rounded-card shadow-card',
        hoverable && 'transition-all duration-200 hover:border-brand-muted hover:shadow-elevated',
        padClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
