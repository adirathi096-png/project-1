import React, { useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/format';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}> = ({ children, className, padding = 'md', onClick }) => {
  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-card border border-line bg-surface-card shadow-card transition-colors',
        padMap[padding],
        onClick && 'cursor-pointer hover:border-brand/40',
        className
      )}
    >
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className,
  ...rest
}) => {
  const variants = {
    primary:
      'bg-brand text-white hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand/40 shadow-subtle',
    secondary:
      'bg-brand-light text-brand hover:bg-brand/15 dark:hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-brand/30',
    outline:
      'border border-line bg-surface-card text-ink-primary hover:bg-surface-secondary focus-visible:ring-2 focus-visible:ring-brand/30',
    ghost:
      'text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary focus-visible:ring-2 focus-visible:ring-brand/30',
    danger:
      'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500/40',
  };

  const sizes = {
    xs: 'h-7 px-2.5 text-xs rounded-lg gap-1.5',
    sm: 'h-8 px-3 text-xs font-medium rounded-lg gap-1.5',
    md: 'h-10 px-4 text-sm font-medium rounded-control gap-2',
    lg: 'h-11 px-5 text-sm font-semibold rounded-control gap-2',
  };

  return (
    <button
      {...rest}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus:outline-none whitespace-nowrap',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {icon}
      {children}
    </button>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  className?: string;
}> = ({ children, variant = 'neutral', className }) => {
  const styles = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
    warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    error: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
    info: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
    neutral: 'bg-surface-secondary text-ink-secondary border-line',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & FieldProps> = ({
  label,
  error,
  hint,
  required,
  className,
  id,
  ...rest
}) => {
  const inputId = id || (label ? `field-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-ink-primary">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        {...rest}
        className={cn(
          'w-full h-10 rounded-control border border-line bg-surface-main px-3 text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
        )}
      />
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-secondary">{hint}</p>
      ) : null}
    </div>
  );
};

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & FieldProps> = ({
  label,
  error,
  hint,
  required,
  className,
  id,
  children,
  ...rest
}) => {
  const selectId = id || (label ? `field-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-ink-primary">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        {...rest}
        className={cn(
          'w-full h-10 rounded-control border border-line bg-surface-main px-3 text-sm text-ink-primary focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors',
          error && 'border-red-500'
        )}
      >
        {children}
      </select>
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-secondary">{hint}</p>
      ) : null}
    </div>
  );
};

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps> = ({
  label,
  error,
  hint,
  required,
  className,
  id,
  ...rest
}) => {
  const areaId = id || (label ? `field-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={areaId} className="block text-xs font-medium text-ink-primary">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        {...rest}
        className={cn(
          'w-full rounded-control border border-line bg-surface-main p-3 text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors',
          error && 'border-red-500'
        )}
      />
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-secondary">{hint}</p>
      ) : null}
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={cn(
          'w-full rounded-card border border-line bg-surface-card shadow-elevated overflow-hidden',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
            {subtitle && <p className="text-xs text-ink-secondary mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-md h-full bg-surface-card border-l border-line shadow-elevated flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}> = ({ title, subtitle, backTo, backLabel = 'Back', actions, badge }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
    <div className="space-y-1">
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-brand mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>
      )}
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-primary">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="text-sm text-ink-secondary">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4 rounded-card border border-dashed border-line bg-surface-secondary/40">
    <div className="h-12 w-12 rounded-xl bg-brand-light text-brand flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
    <p className="text-xs text-ink-secondary max-w-sm mt-1">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
}> = ({ page, totalPages, onPageChange, totalItems }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-ink-secondary">
      <span>
        Showing page <strong className="text-ink-primary">{page}</strong> of{' '}
        <strong className="text-ink-primary">{totalPages}</strong> ({totalItems} items)
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          icon={<ChevronLeft className="h-3.5 w-3.5" />}
        >
          Prev
        </Button>
        <Button
          variant="outline"
          size="xs"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};
