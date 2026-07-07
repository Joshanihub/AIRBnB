'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, X, Info, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error' | 'info' | 'warning' | 'loading';

export interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  isVisible: boolean;
  onClose?: (id: string) => void;
}

export const Toast = ({ 
  id, 
  message, 
  type, 
  duration = 5000,
  action,
  isVisible, 
  onClose 
}: ToastProps) => {
  useEffect(() => {
    if (isVisible && type !== 'loading') {
      const timer = setTimeout(() => {
        if (onClose) {
          onClose(id);
        }
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, duration, type, id]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-600" />,
    error: <AlertCircle className="w-5 h-5 text-red-600" />,
    info: <Info className="w-5 h-5 text-info-dark" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600" />,
    loading: <Loader2 className="w-5 h-5 text-primary-600 animate-spin" />
  };

  const variantStyles = {
    success: 'bg-green-50 border-green-200 text-green-900',
    error: 'bg-red-50 border-red-200 text-red-900',
    info: 'bg-info-surface border-info text-info-dark',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    loading: 'bg-primary-50 border-primary-200 text-primary-900'
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={cn(
            'fixed bottom-8 right-8 z-[9999] flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-sm min-w-[320px] max-w-md',
            variantStyles[type]
          )}
          role="alert"
          aria-live={type === 'error' ? 'assertive' : 'polite'}
        >
          <div className="flex-shrink-0 mt-0.5">
            {icons[type]}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium leading-relaxed">{message}</p>
            
            {action && (
              <button
                onClick={action.onClick}
                className="mt-2 text-sm font-medium underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current rounded"
              >
                {action.label}
              </button>
            )}
          </div>
          
          {type !== 'loading' && onClose && (
            <button
              onClick={() => onClose(id)}
              className="flex-shrink-0 p-1 rounded-lg hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Toast container and context for managing multiple toasts
interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = React.useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    
    setToasts(prev => {
      // Remove duplicate toasts with the same message
      const filtered = prev.filter(t => t.message !== toast.message);
      return [...filtered, newToast];
    });
    
    return id;
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = React.useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearAllToasts }}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer: React.FC<{ 
  toasts: Toast[]; 
  onClose: (id: string) => void; 
}> = ({ toasts, onClose }) => {
  return (
    <div className="fixed bottom-8 right-8 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="pointer-events-auto"
          >
            <Toast
              {...toast}
              isVisible={true}
              onClose={onClose}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// Hook for using toasts
export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  
  return {
    ...context,
    success: (message: string, options?: Partial<Omit<Toast, 'id' | 'message' | 'type'>>) =>
      context.addToast({ message, type: 'success', ...options }),
    error: (message: string, options?: Partial<Omit<Toast, 'id' | 'message' | 'type'>>) =>
      context.addToast({ message, type: 'error', ...options }),
    info: (message: string, options?: Partial<Omit<Toast, 'id' | 'message' | 'type'>>) =>
      context.addToast({ message, type: 'info', ...options }),
    warning: (message: string, options?: Partial<Omit<Toast, 'id' | 'message' | 'type'>>) =>
      context.addToast({ message, type: 'warning', ...options }),
    loading: (message: string, options?: Partial<Omit<Toast, 'id' | 'message' | 'type'>>) =>
      context.addToast({ message, type: 'loading', ...options }),
  };
};

// Convenience functions for common toast patterns
export const showSuccessToast = (message: string, action?: Toast['action']) => {
  // This would be used with the toast hook
  console.log('Success:', message, action);
};

export const showErrorToast = (message: string, action?: Toast['action']) => {
  // This would be used with the toast hook
  console.log('Error:', message, action);
};

export const showInfoToast = (message: string, action?: Toast['action']) => {
  // This would be used with the toast hook
  console.log('Info:', message, action);
};
