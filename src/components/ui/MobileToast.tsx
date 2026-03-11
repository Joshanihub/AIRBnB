'use client';

import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

type ToastType = 'success' | 'error' | 'warning' | 'info';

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
  showToast: (message: string, type?: ToastType, options?: Partial<Toast>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useMobileToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useMobileToast must be used within a MobileToastProvider');
  }
  return context;
}

export function MobileToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info', options?: Partial<Toast>) => {
    const id = Date.now().toString();
    const newToast: Toast = {
      id,
      message,
      type,
      duration: 4000,
      ...options,
    };
    
    setToasts(prev => [...prev, newToast]);
    
    return id;
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <MobileToastContainer toasts={toasts} dismissToast={dismissToast} />
    </ToastContext.Provider>
  );
}

function MobileToastContainer({ toasts, dismissToast }: { toasts: Toast[]; dismissToast: (id: string) => void }) {
  return (
    <div className="fixed bottom-24 left-4 right-4 z-[300] flex flex-col gap-2 pointer-events-none md:hidden">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <MobileToastItem key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function MobileToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    if (toast.duration) {
      const timer = setTimeout(onDismiss, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.duration, onDismiss]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-400" />,
    error: <AlertCircle className="w-5 h-5 text-red-400" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
    info: <Info className="w-5 h-5 text-blue-400" />,
  };

  const bgColors = {
    success: 'bg-green-500/10 border-green-500/20',
    error: 'bg-red-500/10 border-red-500/20',
    warning: 'bg-yellow-500/10 border-yellow-500/20',
    info: 'bg-blue-500/10 border-blue-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={clsx(
        'mobile-toast pointer-events-auto',
        bgColors[toast.type]
      )}
    >
      <div className="flex items-start gap-3">
        {icons[toast.type]}
        <p className="flex-1 text-sm font-medium text-bnb-cream">
          {toast.message}
        </p>
        <button
          onClick={onDismiss}
          className="p-1 text-bnb-silver/60 hover:text-bnb-cream transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {toast.action && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <button
            onClick={() => {
              toast.action?.onClick();
              onDismiss();
            }}
            className="text-sm font-bold text-bnb-accent hover:text-bnb-accent/80 transition-colors"
          >
            {toast.action.label}
          </button>
        </div>
      )}
    </motion.div>
  );
}

// Standalone toast functions for quick use
let toastId = 0;
let toastContainer: HTMLDivElement | null = null;

function ensureContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'mobile-toast-container';
    toastContainer.className = 'fixed bottom-24 left-4 right-4 z-[300] flex flex-col gap-2 pointer-events-none md:hidden';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

export function showMobileToast(message: string, type: ToastType = 'info', duration = 4000) {
  if (typeof window === 'undefined') return;
  
  const container = ensureContainer();
  const id = `toast-${++toastId}`;
  
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  const colors = {
    success: 'border-green-500/20',
    error: 'border-red-500/20',
    warning: 'border-yellow-500/20',
    info: 'border-blue-500/20',
  };

  const toast = document.createElement('div');
  toast.id = id;
  toast.className = `mobile-toast pointer-events-auto ${colors[type]}`;
  toast.innerHTML = `
    <div class="flex items-center gap-3">
      <span class="text-lg">${icons[type]}</span>
      <p class="flex-1 text-sm font-medium text-bnb-cream">${message}</p>
    </div>
  `;
  
  container.appendChild(toast);
  
  // Animate in
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  });

  // Auto dismiss
  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, duration);

  return id;
}