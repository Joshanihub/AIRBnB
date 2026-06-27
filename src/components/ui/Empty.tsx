import React from 'react';
import { FileQuestion, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

interface EmptyProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function Empty({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
  ...props
}: EmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center min-h-[300px] border border-dashed border-neutral-300 rounded-xl bg-surface-secondary',
        className
      )}
      {...props}
    >
      <div className="mb-4 text-neutral-400 bg-surface-primary p-4 rounded-full shadow-sm">
        {icon || <FileQuestion className="w-10 h-10" />}
      </div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-neutral-500 max-w-sm mb-6">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
