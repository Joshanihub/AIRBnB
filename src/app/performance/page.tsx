"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity,
  Zap,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Monitor,
  Smartphone,
  Globe,
  Server,
  Database,
  Cpu,
  HardDrive,
  Wifi,
  Download,
  Upload,
  RefreshCw,
  Settings,
  Target,
  Award,
  Shield,
  Eye,
  Filter,
  Calendar,
  Users,
  MessageSquare,
  CreditCard,
  Home,
  Bell,
  Trash2,
  Archive,
  FileText,
  Play,
  Pause,
  SkipForward,
  FastForward,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { usePerformanceOptimization } from '@/hooks/usePerformanceOptimization';
import { designTokens } from '@/tokens/design-tokens';

// Tab components defined outside of render to avoid React hooks issues
const OverviewTab = ({ performanceScore, scoreColor, metrics, formatTime }: {
  performanceScore: number;
  scoreColor: 'success' | 'warning' | 'error' | 'default' | 'info' | 'neutral' | 'primary' | 'secondary';
  metrics: any;
  formatTime: (ms: number) => string;
}) => (
  <div className="space-y-6">
    {/* Performance Score */}
    <Card variant="glass" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-bnb-cream">Performance Score</h3>
        <div className="flex items-center gap-2">
          <Badge variant={scoreColor} size="lg">
            {performanceScore}/100
          </Badge>
          <span className="text-sm text-bnb-silver">
            {performanceScore >= 90 ? 'Excellent' : 
             performanceScore >= 70 ? 'Good' : 
             performanceScore >= 50 ? 'Fair' : 'Poor'}
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-bnb-cream mb-2">{performanceScore}</div>
          <div className="text-sm text-bnb-silver">Overall Score</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400 mb-2">
            {Math.round((100 - metrics.pageLoadTime / 50) * 100) / 100}%
          </div>
          <div className="text-sm text-bnb-silver">Page Load</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400 mb-2">
            {Math.round((100 - metrics.firstContentfulPaint / 20) * 100) / 100}%
          </div>
          <div className="text-sm text-bnb-silver">FCP</div>
        </div>
      </div>
    </Card>

    {/* Key Metrics */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card variant="glass" className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <Clock className="w-5 h-5 text-bnb-silver" />
          <span className="text-sm text-bnb-silver">Page Load Time</span>
        </div>
        <div className="text-xl font-bold text-bnb-cream">
          {formatTime(metrics.pageLoadTime)}
        </div>
        <div className="text-xs text-bnb-silver">
          Target: &lt; 2s
        </div>
      </Card>

      <Card variant="glass" className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-5 h-5 text-bnb-silver" />
          <span className="text-sm text-bnb-silver">First Contentful Paint</span>
        </div>
        <div className="text-xl font-bold text-bnb-cream">
          {formatTime(metrics.firstContentfulPaint)}
        </div>
        <div className="text-xs text-bnb-silver">
          Target: &lt; 1.8s
        </div>
      </Card>

      <Card variant="glass" className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <Zap className="w-5 h-5 text-bnb-silver" />
          <span className="text-sm text-bnb-silver">Time to Interactive</span>
        </div>
        <div className="text-xl font-bold text-bnb-cream">
          {formatTime(metrics.timeToInteractive)}
        </div>
        <div className="text-xs text-bnb-silver">
          Target: &lt; 3.8s
        </div>
      </Card>

      <Card variant="glass" className="p-4">
        <div className="flex items-center gap-3 mb-2">
          <Database className="w-5 h-5 text-bnb-silver" />
          <span className="text-sm text-bnb-silver">Memory Usage</span>
        </div>
        <div className="text-xl font-bold text-bnb-cream">
          {metrics.memoryUsage.toFixed(1)} MB
        </div>
        <div className="text-xs text-bnb-silver">
          Target: &lt; 50MB
        </div>
      </Card>
    </div>
  </div>
);

const MetricsTab = ({ metrics, formatTime }: {
  metrics: any;
  formatTime: (ms: number) => string;
}) => (
  <div className="space-y-6">
    {/* Performance Charts */}
    <Card variant="glass" className="p-6">
      <h3 className="text-lg font-semibold text-bnb-cream mb-4">Performance Metrics</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="text-md font-medium text-bnb-cream mb-3">Core Web Vitals</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">Largest Contentful Paint</span>
              <span className="text-sm text-bnb-cream font-medium">
                {formatTime(metrics.largestContentfulPaint)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">First Input Delay</span>
              <span className="text-sm text-bnb-cream font-medium">
                {formatTime(metrics.firstInputDelay)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">Total Blocking Time</span>
              <span className="text-sm text-bnb-cream font-medium">
                {formatTime(metrics.totalBlockingTime)}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-bnb-cream mb-3">Resource Metrics</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">Total Resources</span>
              <span className="text-sm text-bnb-cream font-medium">
                {metrics.totalResources}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">Page Size</span>
              <span className="text-sm text-bnb-cream font-medium">
                {(metrics.pageSize / 1024).toFixed(1)} KB
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-bnb-silver">DOM Nodes</span>
              <span className="text-sm text-bnb-cream font-medium">
                {metrics.domNodes}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-bnb-glass/50 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-green-400" />
          <span className="text-sm font-medium text-bnb-cream">Performance Trend</span>
        </div>
        <p className="text-sm text-bnb-silver">
          Shows performance metrics over time
        </p>
      </div>
    </Card>
  </div>
);

const OptimizationTab = ({ settings, updateSettings }: {
  settings: any;
  updateSettings: (settings: any) => void;
}) => (
  <div className="space-y-6">
    <Card variant="glass" className="p-6">
      <h3 className="text-lg font-semibold text-bnb-cream mb-4">Optimization Settings</h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-bnb-silver" />
            <div>
              <p className="font-medium text-bnb-cream">Lazy Loading</p>
              <p className="text-sm text-bnb-silver">Load images and components on demand</p>
            </div>
          </div>
          <Button
            variant={settings.lazyLoading ? 'primary' : 'outline'}
            size="sm"
            onClick={() => updateSettings({ lazyLoading: !settings.lazyLoading })}
          >
            {settings.lazyLoading ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </Button>
        </div>

        <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Monitor className="w-5 h-5 text-bnb-silver" />
            <div>
              <p className="font-medium text-bnb-cream">Image Optimization</p>
              <p className="text-sm text-bnb-silver">Compress and format images automatically</p>
            </div>
          </div>
          <Button
            variant={settings.imageOptimization ? 'primary' : 'outline'}
            size="sm"
            onClick={() => updateSettings({ imageOptimization: !settings.imageOptimization })}
          >
            {settings.imageOptimization ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>
        </div>

        <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-bnb-silver" />
            <div>
              <p className="font-medium text-bnb-cream">Cache Optimization</p>
              <p className="text-sm text-bnb-silver">Optimize browser caching strategies</p>
            </div>
          </div>
          <Button
            variant={settings.cacheOptimization ? 'primary' : 'outline'}
            size="sm"
            onClick={() => updateSettings({ cacheOptimization: !settings.cacheOptimization })}
          >
            {settings.cacheOptimization ? <Shield className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </Card>

    <Card variant="glass" className="p-6">
      <h3 className="text-lg font-semibold text-bnb-cream mb-4">Optimization Results</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-bnb-cream">Page Load Improvement</span>
          </div>
          <div className="text-2xl font-bold text-green-400 mb-1">-23%</div>
          <p className="text-xs text-bnb-silver">Compared to last week</p>
        </div>

        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-bnb-cream">Memory Usage Reduction</span>
          </div>
          <div className="text-2xl font-bold text-blue-400 mb-1">-15%</div>
          <p className="text-xs text-bnb-silver">After optimizations</p>
        </div>
      </div>
    </Card>
  </div>
);

const AlertsTab = ({ alerts }: {
  alerts: any[];
}) => (
  <div className="space-y-6">
    <Card variant="glass" className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-bnb-cream">Performance Alerts</h3>
        <Badge variant="error" size="sm">
          {alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length} Active
        </Badge>
      </div>
      
      {alerts.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
          <p className="text-bnb-silver">No performance alerts</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, index) => (
            <div
              key={alert.id}
              className={`
                p-4 rounded-lg border
                ${alert.severity === 'critical' ? 'bg-red-500/10 border-red-500/20' : ''}
                ${alert.severity === 'high' ? 'bg-orange-500/10 border-orange-500/20' : ''}
                ${alert.severity === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20' : ''}
                ${alert.severity === 'low' ? 'bg-blue-500/10 border-blue-500/20' : ''}
              `}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`
                    w-2 h-2 rounded-full
                    ${alert.severity === 'critical' ? 'bg-red-400' : ''}
                    ${alert.severity === 'high' ? 'bg-orange-400' : ''}
                    ${alert.severity === 'medium' ? 'bg-yellow-400' : ''}
                    ${alert.severity === 'low' ? 'bg-blue-400' : ''}
                  `} />
                  <span className="text-sm font-medium text-bnb-cream capitalize">
                    {alert.severity}
                  </span>
                </div>
                <span className="text-xs text-bnb-silver">
                  {alert.timestamp}
                </span>
              </div>
              <p className="text-sm text-bnb-cream mb-2">
                {alert.message}
              </p>
              {alert.suggestion && (
                <p className="text-xs text-bnb-silver">
                  <span className="font-medium">Suggestion:</span> {alert.suggestion}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  </div>
);

export default function PerformancePage() {
  const {
    metrics,
    settings,
    alerts,
    updateSettings,
    getPerformanceScore,
    clearCache
  } = usePerformanceOptimization();

  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'optimization' | 'alerts'>('overview');
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [isRealTime, setIsRealTime] = useState(true);

  const performanceScore = getPerformanceScore();
  const scoreColor: 'success' | 'warning' | 'error' = performanceScore >= 90 ? 'success' : performanceScore >= 70 ? 'warning' : 'error';

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
    { id: 'metrics', label: 'Metrics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'optimization', label: 'Optimization', icon: <Settings className="w-4 h-4" /> },
    { id: 'alerts', label: 'Alerts', icon: <AlertTriangle className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">Performance Dashboard</h1>
              <p className="text-bnb-silver">Monitor and optimize your application performance</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex bg-bnb-glass rounded-lg p-1">
                {['1h', '24h', '7d', '30d'].map(range => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setTimeRange(range as any)}
                  >
                    {range}
                  </Button>
                ))}
              </div>
              
              <Button
                variant={isRealTime ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setIsRealTime(!isRealTime)}
              >
                <Activity className="w-4 h-4 mr-2" />
                Real-time
              </Button>
              
              <Button variant="outline" size="sm" onClick={clearCache}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Clear Cache
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex bg-bnb-glass rounded-lg p-1">
            {tabs.map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab(tab.id as any)}
                className="flex items-center gap-2"
              >
                {tab.icon}
                {tab.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {activeTab === 'overview' && <OverviewTab performanceScore={performanceScore} scoreColor={scoreColor} metrics={metrics} formatTime={formatTime} />}
          {activeTab === 'metrics' && <MetricsTab metrics={metrics} formatTime={formatTime} />}
          {activeTab === 'optimization' && <OptimizationTab settings={settings} updateSettings={updateSettings} />}
          {activeTab === 'alerts' && <AlertsTab alerts={alerts} />}
        </motion.div>
      </div>
    </div>
  );
}
