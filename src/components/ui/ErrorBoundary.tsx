'use client';

import React from 'react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; resetErrorBoundary: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
    this.props.onError?.(error, errorInfo);
  }

  resetErrorBoundary = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent
          error={this.state.error}
          resetErrorBoundary={this.resetErrorBoundary}
        />
      );
    }

    return this.props.children;
  }
}

const DefaultErrorFallback: React.FC<{ error?: Error; resetErrorBoundary: () => void }> = ({
  error,
  resetErrorBoundary,
}) => {
  return (
    <div className="min-h-[200px] flex flex-col items-center justify-center p-6 bg-bnb-glass/60 backdrop-blur-sm border border-bnb-silver/40 rounded-xl">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h2 className="text-lg font-semibold text-bnb-text-primary mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-bnb-neutral-600 mb-4 text-center max-w-md">
        {error?.message || 'An unexpected error occurred. Please try again.'}
      </p>
      <button
        onClick={resetErrorBoundary}
        className="inline-flex items-center gap-2 px-4 py-2 bg-bnb-accent text-white rounded-lg hover:bg-bnb-accent/90 transition-colors duration-200"
      >
        <RefreshCw className="w-4 h-4" />
        Try Again
      </button>
    </div>
  );
};

// Query-aware error boundary wrapper
export const QueryErrorBoundary: React.FC<{
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; resetErrorBoundary: () => void }>;
}> = ({ children, fallback }) => {
  return (
    <QueryErrorResetBoundary>
      <ErrorBoundary fallback={fallback}>
        {children}
      </ErrorBoundary>
    </QueryErrorResetBoundary>
  );
};

// Specialized error boundaries for different contexts
export const ApiErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <QueryErrorBoundary
      fallback={({ error, resetErrorBoundary }) => (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-800 mb-1">API Error</h3>
              <p className="text-sm text-red-600 mb-3">
                {error?.message || 'Failed to load data. Please check your connection and try again.'}
              </p>
              <button
                onClick={resetErrorBoundary}
                className="text-sm text-red-700 hover:text-red-800 underline"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    >
      {children}
    </QueryErrorBoundary>
  );
};

export const NetworkErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <QueryErrorBoundary
      fallback={({ error, resetErrorBoundary }) => (
        <div className="p-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-bnb-glass/50 rounded-full mb-4">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>
          <h3 className="text-lg font-semibold text-bnb-text-primary mb-2">
            Connection Error
          </h3>
          <p className="text-sm text-bnb-neutral-600 mb-4 max-w-sm">
            {error?.message?.includes('Network') 
              ? 'Unable to connect to our servers. Please check your internet connection.'
              : 'Something went wrong while loading this content.'
            }
          </p>
          <button
            onClick={resetErrorBoundary}
            className="inline-flex items-center gap-2 px-4 py-2 bg-bnb-accent text-white rounded-lg hover:bg-bnb-accent/90 transition-colors duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}
    >
      {children}
    </QueryErrorBoundary>
  );
};

export default ErrorBoundary;
