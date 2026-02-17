'use client';

import React, { useState, useEffect } from 'react';
import { Card, Badge, Button } from '@/components/ui';
import { performanceMonitor, performanceUtils } from '@/lib/performance';

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  type: 'render' | 'interaction' | 'network' | 'memory';
}

interface MemoryInfo {
  used: number;
  total: number;
  percentage: number;
}

export const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [memoryInfo, setMemoryInfo] = useState<MemoryInfo | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      const memory = performanceUtils.memory.getMemoryUsage();
      if (memory) {
        setMemoryInfo({
          used: Math.round(memory.usedJSHeapSize / 1048576), // Convert to MB
          total: Math.round(memory.totalJSHeapSize / 1048576),
          percentage: Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100)
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const clearMetrics = () => {
    setMetrics([]);
  };

  const exportMetrics = () => {
    const data = {
      timestamp: new Date().toISOString(),
      metrics,
      memory: memoryInfo,
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-metrics-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getPerformanceGrade = (value: number, type: string) => {
    if (type === 'render') {
      if (value < 16.67) return { grade: 'A', color: 'text-green-500' };
      if (value < 33.34) return { grade: 'B', color: 'text-yellow-500' };
      return { grade: 'C', color: 'text-red-500' };
    }
    return { grade: 'N/A', color: 'text-gray-500' };
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Performance Dashboard</h2>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsMonitoring(!isMonitoring)}
            variant={isMonitoring ? 'danger' : 'primary'}
            size="sm"
          >
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </Button>
          <Button onClick={clearMetrics} variant="ghost" size="sm">
            Clear Metrics
          </Button>
          <Button onClick={exportMetrics} variant="outline" size="sm">
            Export Data
          </Button>
        </div>
      </div>

      {/* Memory Usage */}
      {memoryInfo && (
        <Card variant="glass" className="p-6">
          <h3 className="text-lg font-semibold mb-4">Memory Usage</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                {memoryInfo.used}MB
              </div>
              <div className="text-sm text-muted-foreground">Used</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-500">
                {memoryInfo.total}MB
              </div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                memoryInfo.percentage > 80 ? 'text-red-500' :
                memoryInfo.percentage > 60 ? 'text-yellow-500' : 'text-green-500'
              }`}>
                {memoryInfo.percentage}%
              </div>
              <div className="text-sm text-muted-foreground">Usage</div>
            </div>
          </div>
        </Card>
      )}

      {/* Performance Metrics */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
        {metrics.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No metrics recorded yet. Start monitoring to see performance data.
          </div>
        ) : (
          <div className="space-y-3">
            {metrics.map((metric, index) => {
              const grade = getPerformanceGrade(metric.value, metric.type);
              return (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">{metric.name}</div>
                    <div className="text-sm text-muted-foreground capitalize">{metric.type}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-mono text-lg ${grade.color}`}>
                      {metric.value.toFixed(2)}ms
                    </div>
                    <Badge variant="neutral" className="ml-2">
                      {grade.grade}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Performance Tips */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold mb-4">Optimization Tips</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full mt-1"></div>
            <div>
              <div className="font-medium">Good Performance</div>
              <div className="text-muted-foreground">Render times under 16.67ms (60fps)</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1"></div>
            <div>
              <div className="font-medium">Needs Attention</div>
              <div className="text-muted-foreground">Render times between 16.67ms - 33.34ms</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full mt-1"></div>
            <div>
              <div className="font-medium">Poor Performance</div>
              <div className="text-muted-foreground">Render times over 33.34ms</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
