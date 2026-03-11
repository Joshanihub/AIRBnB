'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getEnvironmentConfig, isDevelopmentMode, areDevToolsEnabled, type EnvironmentMode, switchEnvironment } from '@/lib/environment';
import { 
  Code,
  TestTube,
  Globe,
  Settings,
  ChevronDown,
  RefreshCw,
  AlertTriangle,
  LucideIcon 
} from 'lucide-react';

interface EnvironmentSwitcherProps {
  className?: string;
  showLabel?: boolean;
  variant?: 'compact' | 'detailed' | 'dropdown';
}

export const EnvironmentSwitcher: React.FC<EnvironmentSwitcherProps> = ({
  className = '',
  showLabel = true,
  variant = 'compact'
}) => {
  const [config, setConfig] = useState(getEnvironmentConfig());
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setConfig(getEnvironmentConfig());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSwitch = async (newMode: EnvironmentMode) => {
    if (!isDevelopmentMode()) {
      alert('Environment switching is only available in development mode');
      return;
    }

    setIsSwitching(true);
    try {
      switchEnvironment(newMode);
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Failed to switch environment:', error);
      setIsSwitching(false);
    }
  };

  if (!areDevToolsEnabled()) {
    return null;
  }

  const getModeIcon = (mode: EnvironmentMode): LucideIcon => {
    switch (mode) {
      case 'development':
        return Code;
      case 'staging':
        return TestTube;
      case 'production':
        return Globe;
      default:
        return Settings;
    }
  };

  const getModeIconElement = (mode: EnvironmentMode, className = "w-4 h-4") => {
    const Icon = getModeIcon(mode);
    return <Icon className={className} />;
  };

  const getModeColor = (mode: EnvironmentMode) => {
    switch (mode) {
      case 'development':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'staging':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'production':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getModeVariant = (mode: EnvironmentMode) => {
    switch (mode) {
      case 'development':
        return 'success' as const;
      case 'staging':
        return 'warning' as const;
      case 'production':
        return 'primary' as const;
      default:
        return 'neutral' as const;
    }
  };

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {showLabel && (
          <span className="text-sm font-medium text-gray-600">Environment:</span>
        )}
        <Badge 
          variant={getModeVariant(config.mode)}
          icon={getModeIcon(config.mode)}
          size="sm"
        >
          {config.mode.toUpperCase()}
        </Badge>
        {isDevelopmentMode() && (
          <Button
            variant="ghost"
            size="xs"
            leftIcon={Settings}
            onClick={() => setIsOpen(!isOpen)}
          >
            <Settings className="w-3 h-3" />
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'dropdown') {
    return (
      <div className={`relative ${className}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2"
        >
          {getModeIconElement(config.mode, "w-4 h-4 mr-2")}
          {config.mode.toUpperCase()}
          <ChevronDown className="w-4 h-4" />
        </Button>
        
        {isOpen && (
          <Card className="absolute top-full left-0 mt-1 w-48 z-50 shadow-lg border">
            <div className="p-2">
              <div className="text-xs font-medium text-gray-500 mb-2">
                Switch Environment
              </div>
              {(['development', 'staging', 'production'] as EnvironmentMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => handleSwitch(mode)}
                  disabled={!isDevelopmentMode() || mode === config.mode || isSwitching}
                  className={`
                    w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm
                    ${mode === config.mode 
                      ? 'bg-gray-100 text-gray-900 cursor-not-allowed' 
                      : 'hover:bg-gray-50 text-gray-700'
                    }
                    ${!isDevelopmentMode() ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {getModeIconElement(mode)}
                  <span className="capitalize">{mode}</span>
                  {mode === config.mode && (
                    <span className="ml-auto text-xs text-gray-500">Current</span>
                  )}
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Environment Settings</h3>
        </div>
        <Badge variant={getModeVariant(config.mode)} icon={getModeIcon(config.mode)}>
          {config.mode.toUpperCase()}
        </Badge>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Mode
            </label>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getModeColor(config.mode)}`}>
              {getModeIconElement(config.mode)}
              {config.mode.toUpperCase()}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API URL
            </label>
            <code className="block text-xs bg-gray-100 p-2 rounded break-all">
              {config.apiUrl}
            </code>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Quick Switch</span>
            {isDevelopmentMode() ? (
              <span className="text-xs text-green-600">Development Mode Active</span>
            ) : (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Production Mode
              </span>
            )}
          </div>
          
          <div className="flex gap-2">
            {(['development', 'staging', 'production'] as EnvironmentMode[]).map((mode) => (
              <Button
                key={mode}
                variant={mode === config.mode ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleSwitch(mode)}
                disabled={!isDevelopmentMode() || mode === config.mode || isSwitching}
                isLoading={isSwitching}
              >
                {getModeIconElement(mode, "w-4 h-4 mr-2")}
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            ))}
          </div>
          
          {!isDevelopmentMode() && (
            <p className="text-xs text-gray-500 mt-2">
              Environment switching is only available in development mode.
            </p>
          )}
        </div>

        <div className="border-t pt-4">
          <div className="text-xs text-gray-600 space-y-1">
            <div><strong>Debug Mode:</strong> {config.enableDebugMode ? 'Enabled' : 'Disabled'}</div>
            <div><strong>Dev Tools:</strong> {config.enableDevTools ? 'Enabled' : 'Disabled'}</div>
            <div><strong>Logging:</strong> {config.enableLogging ? 'Enabled' : 'Disabled'}</div>
            <div><strong>Mock Data:</strong> {config.enableMockData ? 'Enabled' : 'Disabled'}</div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Page
          </Button>
        </div>
      </div>
    </Card>
  );
};
