import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

interface ErrorProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message: string;
  onRetry?: () => void;
  fullScreen?: boolean;
}

export function Error({
  title = 'Something went wrong',
  message,
  onRetry,
  fullScreen,
  className,
  ...props
}: ErrorProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-6 text-center rounded-xl bg-error-light/30 border border-error/20',
        fullScreen && 'min-h-[50vh]',
        className
      )}
      {...props}
    >
      <AlertTriangle className="w-10 h-10 text-error mb-4" />
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-sm text-neutral-600 max-w-md mb-6">{message}</p>
      
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" className="gap-2">
          <RefreshCcw className="w-4 h-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}
