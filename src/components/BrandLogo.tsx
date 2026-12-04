import React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showTagline = false, className }) => {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center bg-brand text-white shadow-sm shrink-0',
          iconBox
        )}
      >
        <Sparkles className={size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'} />
      </div>
      <div className="leading-tight">
        <div className={cn('font-bold tracking-tight text-ink-primary flex items-center gap-1', textSize)}>
          <span>DukaanOS</span>
          <span className="text-brand font-extrabold">AI</span>
        </div>
        {showTagline && (
          <p className="text-[11px] font-medium text-ink-secondary">Your Business. One AI Assistant.</p>
        )}
      </div>
    </div>
  );
};
