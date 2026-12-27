import React from 'react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';

interface LogoProps {
  variant?: 'default' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showSubtext?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { box: 'w-8 h-8 rounded-[10px]', icon: 18, text: 'text-[15px]', sub: 'text-[10px]' },
  md: { box: 'w-10 h-10 rounded-[12px]', icon: 22, text: 'text-[18px]', sub: 'text-[10.5px]' },
  lg: { box: 'w-12 h-12 rounded-[14px]', icon: 26, text: 'text-[22px]', sub: 'text-[11px]' },
  xl: { box: 'w-20 h-20 rounded-[22px]', icon: 44, text: 'text-[34px]', sub: 'text-[13px]' },
};

/**
 * Minimal geometric automotive inspection mark:
 * precision viewfinder corners framing a clean two-wheeler shield/check silhouette.
 */
export const Logo: React.FC<LogoProps> = ({
  variant = 'default',
  size = 'md',
  showWordmark = true,
  showSubtext = false,
  className,
}) => {
  const s = sizeMap[size];
  const isWhite = variant === 'white';
  const { t } = useLanguage();

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center shrink-0 transition-transform duration-200',
          s.box,
          isWhite
            ? 'bg-white text-brand shadow-elevated'
            : 'bg-brand text-white shadow-brand-sm'
        )}
      >
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Precision scan viewfinder corners */}
          <path
            d="M4 9.5V6.5C4 5.11929 5.11929 4 6.5 4H9.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M18.5 4H21.5C22.8807 4 24 5.11929 24 6.5V9.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M24 18.5V21.5C24 22.8807 22.8807 24 21.5 24H18.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M9.5 24H6.5C5.11929 24 4 22.8807 4 21.5V18.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Inspection checkmark inside shield ring */}
          <path
            d="M9.5 14.3L12.6 17.4L18.8 10.9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={cn(
              'font-display font-bold tracking-tight whitespace-nowrap',
              s.text,
              isWhite ? 'text-white' : 'text-ink'
            )}
          >
            AutoCheck{' '}
            <span className={isWhite ? 'text-white/90 font-semibold' : 'text-brand'}>
              Pro
            </span>
          </span>
          {showSubtext && (
            <span
              className={cn(
                'font-medium tracking-wide uppercase truncate',
                s.sub,
                isWhite ? 'text-white/80' : 'text-ink-secondary'
              )}
            >
              {t.brandSubtext}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
