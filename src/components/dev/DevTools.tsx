'use client';

import React, { useState, useEffect } from 'react';
import { 
  areDevToolsEnabled, 
  isDevelopmentMode, 
  isDebugEnabled, 
  isLoggingEnabled,
  isPerformanceMonitoringEnabled,
  shouldUseMockData,
  getEnvironmentConfig,
  logger,
  performanceMonitor,
  type EnvironmentMode
} from '@/lib/environment';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EnvironmentSwitcher } from '@/components/ui/EnvironmentSwitcher';
import { 
  Bug, 
  Terminal, 
  Activity, 
  Database, 
  Eye, 
  EyeOff,
  Trash2,
  Download,
  RefreshCw,
  Settings,
  Zap,
  Clock
} from 'lucide-react';

interface DevToolsProps {
  className?: string;
}

export const DevTools: React.FC<DevToolsProps> = ({ className = '' }) => {
  const [config, setConfig] = useState(getEnvironmentConfig());
  const [logs, setLogs] = useState<Array<{timestamp: string; level: string; message: string}>>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'performance' | 'storage'>('overview');
  const [mockDataEnabled, setMockDataEnabled] = useState(shouldUseMockData());

  useEffect(() => {
    if (!areDevToolsEnabled()) return;

    const interval = setInterval(() => {
      setConfig(getEnvironmentConfig());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Console override for logging (only in development)
  useEffect(() => {
    const isDevMode = isDevelopmentMode();
    const isLogging = isLoggingEnabled();
    
    if (!isDevMode || !isLogging) return;

    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    const addLog = (level: string, ...args: any[]) => {
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      
      setLogs(prev => [
        ...prev.slice(-99), // Keep last 100 logs
        {
          timestamp: new Date().toISOString(),
          level,
          message
        }
      ]);
    };

    console.log = (...args) => {
      originalLog(...args);
      addLog('INFO', ...args);
    };

    console.warn = (...args) => {
      originalWarn(...args);
      addLog('WARN', ...args);
    };

    console.error = (...args) => {
      originalError(...args);
      addLog('ERROR', ...args);
    };

    return () => {
      console.log = originalLog;
      console.warn = originalWarn;
      console.error = originalError;
    };
  }, []);

  if (!areDevToolsEnabled()) {
    return null;
  }

  const clearLogs = () => {
    setLogs([]);
  };

  const exportLogs = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `dev-logs-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const clearStorage = () => {
    if (confirm('Are you sure you want to clear all localStorage data?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const toggleMockData = () => {
    const newValue = !mockDataEnabled;
    setMockDataEnabled(newValue);
    localStorage.setItem('mock_data_enabled', newValue.toString());
    logger.info(`Mock data ${newValue ? 'enabled' : 'disabled'}`);
  };

  const getPerformanceMetrics = () => {
    if (typeof window === 'undefined' || !window.performance) return [];
    
    const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const metrics = [
      { label: 'DOM Content Loaded', value: `${Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart)}ms` },
      { label: 'Page Load', value: `${Math.round(navigation.loadEventEnd - navigation.loadEventStart)}ms` },
      { label: 'Time to First Byte', value: `${Math.round(navigation.responseStart - navigation.requestStart)}ms` },
    ];
    
    if (navigation.transferSize) {
      metrics.push({ label: 'Transfer Size', value: `${(navigation.transferSize / 1024).toFixed(2)} KB` });
    }
    
    return metrics;
  };

  const getStorageInfo = () => {
    const storage: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key);
        try {
          storage[key] = value && value.startsWith('{') ? JSON.parse(value) : value;
        } catch {
          storage[key] = value;
        }
      }
    }
    return storage;
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      {!isExpanded ? (
        <Button
          variant="glass"
          size="sm"
          icon={<Bug className="w-4 h-4" />}
          onClick={() => setIsExpanded(true)}
          className="shadow-lg"
        >
          Dev Tools
        </Button>
      ) : (
        <Card className="w-96 max-h-[80vh] overflow-hidden shadow-xl">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Development Tools</h3>
              <Badge variant="primary" size="xs">
                {config.mode.toUpperCase()}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="xs"
              icon={<EyeOff className="w-4 h-4" />}
              onClick={() => setIsExpanded(false)}
            />
          </div>

          <div className="flex border-b">
            {[
              { id: 'overview', label: 'Overview', icon: <Settings className="w-4 h-4" /> },
              { id: 'logs', label: 'Logs', icon: <Terminal className="w-4 h-4" /> },
              { id: 'performance', label: 'Performance', icon: <Activity className="w-4 h-4" /> },
              { id: 'storage', label: 'Storage', icon: <Database className="w-4 h-4" /> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto" style={{ maxHeight: '400px' }}>
            {activeTab === 'overview' && (
              <div className="p-4 space-y-4">
                <EnvironmentSwitcher variant="detailed" />
                
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Environment Status</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Debug Mode</span>
                      <Badge variant={config.enableDebugMode ? 'success' : 'neutral'}>
                        {config.enableDebugMode ? 'ON' : 'OFF'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Logging</span>
                      <Badge variant={config.enableLogging ? 'success' : 'neutral'}>
                        {config.enableLogging ? 'ON' : 'OFF'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Mock Data</span>
                      <Badge variant={mockDataEnabled ? 'warning' : 'neutral'}>
                        {mockDataEnabled ? 'ON' : 'OFF'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Performance</span>
                      <Badge variant={config.enablePerformanceMonitoring ? 'success' : 'neutral'}>
                        {config.enablePerformanceMonitoring ? 'ON' : 'OFF'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Quick Actions</h4>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      icon={<Zap className="w-3 h-3" />}
                      onClick={toggleMockData}
                    >
                      Toggle Mock Data
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      icon={<Trash2 className="w-3 h-3" />}
                      onClick={clearStorage}
                    >
                      Clear Storage
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      icon={<RefreshCw className="w-3 h-3" />}
                      onClick={() => window.location.reload()}
                    >
                      Reload
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">API Configuration</h4>
                  <div className="text-xs bg-gray-50 p-2 rounded">
                    <div><strong>Base URL:</strong> {config.apiUrl}</div>
                    <div><strong>WebSocket:</strong> {config.wsUrl}</div>
                    <div><strong>App URL:</strong> {config.appUrl}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Console Logs</h4>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={<Download className="w-3 h-3" />}
                      onClick={exportLogs}
                    >
                      Export
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={<Trash2 className="w-3 h-3" />}
                      onClick={clearLogs}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-1 max-h-64 overflow-auto">
                  {logs.length === 0 ? (
                    <p className="text-sm text-gray-500">No logs yet</p>
                  ) : (
                    logs.map((log, index) => (
                      <div key={index} className="text-xs font-mono bg-gray-50 p-2 rounded">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-gray-500">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                          <Badge 
                            variant={
                              log.level === 'ERROR' ? 'error' : 
                              log.level === 'WARN' ? 'warning' : 'neutral'
                            }
                            size="xs"
                          >
                            {log.level}
                          </Badge>
                        </div>
                        <div className="text-gray-700 break-all">{log.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'performance' && (
              <div className="p-4">
                <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
                <div className="space-y-2">
                  {getPerformanceMetrics().map((metric, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{metric.label}</span>
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                        {metric.value}
                      </span>
                    </div>
                  ))}
                </div>
                
                {!isPerformanceMonitoringEnabled() && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      Performance monitoring is disabled. Enable it in your environment configuration.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'storage' && (
              <div className="p-4">
                <h4 className="font-medium text-gray-900 mb-3">Local Storage</h4>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {Object.entries(getStorageInfo()).map(([key, value]) => (
                    <div key={key} className="text-xs">
                      <div className="font-medium text-gray-700 mb-1">{key}</div>
                      <div className="bg-gray-50 p-2 rounded font-mono break-all">
                        {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
