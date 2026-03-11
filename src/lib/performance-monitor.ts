/**
 * Performance Monitoring for Unified Data Layer
 * Tracks query performance, cache efficiency, and user experience metrics
 */

import { Query, QueryClient } from '@tanstack/react-query';
import { isDebugEnabled } from './environment';

interface PerformanceMetrics {
  queryCount: number;
  cacheHitRate: number;
  averageResponseTime: number;
  errorRate: number;
  retryRate: number;
  backgroundRefreshRate: number;
}

interface QueryMetrics {
  queryKey: string[];
  fetchCount: number;
  lastFetchTime: number;
  averageResponseTime: number;
  errorCount: number;
  retryCount: number;
  cacheHits: number;
  cacheMisses: number;
}

class PerformanceMonitor {
  private metrics: Map<string, QueryMetrics> = new Map();
  private queryTimes: Map<string, number[]> = new Map();
  private globalMetrics: PerformanceMetrics = {
    queryCount: 0,
    cacheHitRate: 0,
    averageResponseTime: 0,
    errorRate: 0,
    retryRate: 0,
    backgroundRefreshRate: 0,
  };

  // Track query start time
  trackQueryStart(queryKey: string[]): string {
    const key = JSON.stringify(queryKey);
    const startTime = Date.now();
    this.queryTimes.set(key, [...(this.queryTimes.get(key) || []), startTime]);
    
    if (isDebugEnabled()) {
      console.log(`🚀 Query Started: ${key}`);
    }
    
    return key;
  }

  // Track query completion
  trackQueryComplete(queryKey: string[], success: boolean, responseTime?: number) {
    const key = JSON.stringify(queryKey);
    const metrics = this.metrics.get(key) || {
      queryKey,
      fetchCount: 0,
      lastFetchTime: 0,
      averageResponseTime: 0,
      errorCount: 0,
      retryCount: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };

    metrics.fetchCount++;
    metrics.lastFetchTime = Date.now();

    if (success) {
      const times = this.queryTimes.get(key) || [];
      if (times.length > 0) {
        const startTime = times[times.length - 1];
        const queryTime = responseTime || Date.now() - startTime;
        
        // Update average response time
        const totalTime = metrics.averageResponseTime * (metrics.fetchCount - 1) + queryTime;
        metrics.averageResponseTime = totalTime / metrics.fetchCount;
      }
    } else {
      metrics.errorCount++;
    }

    this.metrics.set(key, metrics);
    this.updateGlobalMetrics();

    if (isDebugEnabled()) {
      console.log(`✅ Query Complete: ${key}`, {
        success,
        responseTime: responseTime || 'N/A',
        averageResponseTime: metrics.averageResponseTime,
        errorCount: metrics.errorCount,
      });
    }
  }

  // Track cache hit
  trackCacheHit(queryKey: string[]) {
    const key = JSON.stringify(queryKey);
    const metrics = this.metrics.get(key) || {
      queryKey,
      fetchCount: 0,
      lastFetchTime: 0,
      averageResponseTime: 0,
      errorCount: 0,
      retryCount: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };

    metrics.cacheHits++;
    this.metrics.set(key, metrics);
    this.updateGlobalMetrics();

    if (isDebugEnabled()) {
      console.log(`💾 Cache Hit: ${key}`);
    }
  }

  // Track cache miss
  trackCacheMiss(queryKey: string[]) {
    const key = JSON.stringify(queryKey);
    const metrics = this.metrics.get(key) || {
      queryKey,
      fetchCount: 0,
      lastFetchTime: 0,
      averageResponseTime: 0,
      errorCount: 0,
      retryCount: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };

    metrics.cacheMisses++;
    this.metrics.set(key, metrics);
    this.updateGlobalMetrics();

    if (isDebugEnabled()) {
      console.log(`❌ Cache Miss: ${key}`);
    }
  }

  // Track retry
  trackRetry(queryKey: string[]) {
    const key = JSON.stringify(queryKey);
    const metrics = this.metrics.get(key) || {
      queryKey,
      fetchCount: 0,
      lastFetchTime: 0,
      averageResponseTime: 0,
      errorCount: 0,
      retryCount: 0,
      cacheHits: 0,
      cacheMisses: 0,
    };

    metrics.retryCount++;
    this.metrics.set(key, metrics);
    this.updateGlobalMetrics();

    if (isDebugEnabled()) {
      console.log(`🔄 Query Retry: ${key}`);
    }
  }

  // Track background refresh
  trackBackgroundRefresh(queryKey: string[]) {
    this.globalMetrics.backgroundRefreshRate++;
    
    if (isDebugEnabled()) {
      console.log(`🔄 Background Refresh: ${JSON.stringify(queryKey)}`);
    }
  }

  // Update global metrics
  private updateGlobalMetrics() {
    const allMetrics = Array.from(this.metrics.values());
    
    if (allMetrics.length === 0) return;

    // Calculate global metrics
    this.globalMetrics.queryCount = allMetrics.reduce((sum, m) => sum + m.fetchCount, 0);
    
    const totalCacheHits = allMetrics.reduce((sum, m) => sum + m.cacheHits, 0);
    const totalCacheRequests = allMetrics.reduce((sum, m) => sum + m.cacheHits + m.cacheMisses, 0);
    this.globalMetrics.cacheHitRate = totalCacheRequests > 0 ? totalCacheHits / totalCacheRequests : 0;
    
    const totalResponseTime = allMetrics.reduce((sum, m) => sum + m.averageResponseTime * m.fetchCount, 0);
    this.globalMetrics.averageResponseTime = this.globalMetrics.queryCount > 0 ? totalResponseTime / this.globalMetrics.queryCount : 0;
    
    const totalErrors = allMetrics.reduce((sum, m) => sum + m.errorCount, 0);
    this.globalMetrics.errorRate = this.globalMetrics.queryCount > 0 ? totalErrors / this.globalMetrics.queryCount : 0;
    
    const totalRetries = allMetrics.reduce((sum, m) => sum + m.retryCount, 0);
    this.globalMetrics.retryRate = this.globalMetrics.queryCount > 0 ? totalRetries / this.globalMetrics.queryCount : 0;
  }

  // Get performance report
  getPerformanceReport(): {
    global: PerformanceMetrics;
    queries: Array<{ queryKey: string[]; metrics: QueryMetrics }>;
    insights: string[];
  } {
    const queryReports = Array.from(this.metrics.entries()).map(([key, metrics]) => ({
      queryKey: JSON.parse(key),
      metrics,
    }));

    const insights = this.generateInsights();

    return {
      global: this.globalMetrics,
      queries: queryReports,
      insights,
    };
  }

  // Generate performance insights
  private generateInsights(): string[] {
    const insights: string[] = [];

    // Cache efficiency
    if (this.globalMetrics.cacheHitRate < 0.5) {
      insights.push('⚠️ Low cache hit rate. Consider increasing stale time for frequently accessed data.');
    } else if (this.globalMetrics.cacheHitRate > 0.8) {
      insights.push('✅ Excellent cache efficiency.');
    }

    // Response time
    if (this.globalMetrics.averageResponseTime > 2000) {
      insights.push('⚠️ Slow average response time. Consider optimizing API endpoints or adding loading states.');
    } else if (this.globalMetrics.averageResponseTime < 500) {
      insights.push('✅ Fast response times.');
    }

    // Error rate
    if (this.globalMetrics.errorRate > 0.1) {
      insights.push('⚠️ High error rate. Check API health and error handling.');
    } else if (this.globalMetrics.errorRate === 0) {
      insights.push('✅ No errors detected.');
    }

    // Retry rate
    if (this.globalMetrics.retryRate > 0.2) {
      insights.push('⚠️ High retry rate. Consider improving network reliability or API stability.');
    }

    // Background refresh
    if (this.globalMetrics.backgroundRefreshRate > this.globalMetrics.queryCount * 0.5) {
      insights.push('ℹ️ High background refresh activity. This is normal for real-time data.');
    }

    return insights;
  }

  // Log performance summary
  logPerformanceSummary() {
    const report = this.getPerformanceReport();
    
    console.group('📊 Performance Summary');
    console.log('Global Metrics:', report.global);
    console.log('Query Performance:', report.queries);
    console.log('Insights:', report.insights);
    console.groupEnd();
  }

  // Reset all metrics
  resetMetrics() {
    this.metrics.clear();
    this.queryTimes.clear();
    this.globalMetrics = {
      queryCount: 0,
      cacheHitRate: 0,
      averageResponseTime: 0,
      errorRate: 0,
      retryRate: 0,
      backgroundRefreshRate: 0,
    };
  }

  // Export metrics for analytics
  exportMetrics() {
    return {
      timestamp: new Date().toISOString(),
      metrics: this.globalMetrics,
      queries: Array.from(this.metrics.entries()).map(([key, metrics]) => ({
        queryKey: JSON.parse(key),
        metrics,
      })),
    };
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React Query config with performance monitoring
export const performanceQueryConfig = {
  defaultOptions: {
    queries: {
      onSuccess: (data, query) => {
        performanceMonitor.trackQueryComplete(query.queryKey, true);
      },
      onError: (error, query) => {
        performanceMonitor.trackQueryComplete(query.queryKey, false);
      },
      onSettled: (data, error, query) => {
        if (query.state.dataUpdatedAt && query.state.dataUpdatedAt > 0) {
          // This was a background refresh
          performanceMonitor.trackBackgroundRefresh(query.queryKey);
        }
      },
    },
    mutations: {
      onSuccess: (data, variables, context) => {
        if (isDebugEnabled()) {
          console.log('✅ Mutation Success:', { data, variables });
        }
      },
      onError: (error, variables, context) => {
        if (isDebugEnabled()) {
          console.log('❌ Mutation Error:', { error, variables });
        }
      },
    },
  },
};

export default performanceMonitor;
