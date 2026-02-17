"use client";

import { useState, useEffect, useCallback } from 'react';

interface UserBehavior {
  userId: string;
  sessionId: string;
  ipAddress: string;
  device: string;
  location: string;
  timestamp: Date;
  actions: Array<{
    type: string;
    timestamp: Date;
    metadata: Record<string, any>;
  }>;
}

interface TransactionPattern {
  userId: string;
  transactions: Array<{
    id: string;
    amount: number;
    timestamp: Date;
    paymentMethod: string;
    status: string;
    riskScore: number;
  }>;
}

interface FraudSignal {
  id: string;
  type: 'suspicious_pattern' | 'unusual_behavior' | 'high_risk_transaction' | 'identity_mismatch' | 'velocity_check';
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  description: string;
  userId: string;
  timestamp: Date;
  metadata: Record<string, any>;
}

interface FraudDetectionConfig {
  enabled: boolean;
  riskThreshold: number;
  autoBlock: boolean;
  reviewRequired: boolean;
  rules: {
    maxTransactionsPerHour: number;
    maxTransactionsPerDay: number;
    maxAmountPerTransaction: number;
    maxAmountPerDay: number;
    suspiciousLocations: string[];
    suspiciousDevices: string[];
  };
}

export const useFraudDetection = (config: FraudDetectionConfig) => {
  const [fraudSignals, setFraudSignals] = useState<FraudSignal[]>([]);
  const [userBehaviors, setUserBehaviors] = useState<UserBehavior[]>([]);
  const [transactionPatterns, setTransactionPatterns] = useState<TransactionPattern[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statistics, setStatistics] = useState({
    totalSignals: 0,
    blockedTransactions: 0,
    falsePositives: 0,
    accuracy: 0
  });

  const analyzeUserBehavior = useCallback((behavior: UserBehavior): FraudSignal | null => {
    const signals: FraudSignal[] = [];
    
    // Check for unusual login patterns
    const recentLogins = behavior.actions.filter(action => 
      action.type === 'login' && 
      (Date.now() - action.timestamp.getTime()) < 24 * 60 * 60 * 1000 // Last 24 hours
    );
    
    if (recentLogins.length > 5) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'unusual_behavior',
        severity: 'medium',
        confidence: 0.7,
        description: 'Multiple login attempts detected',
        userId: behavior.userId,
        timestamp: new Date(),
        metadata: { loginCount: recentLogins.length, timeframe: '24h' }
      });
    }
    
    // Check for location changes
    const locations = behavior.actions
      .filter(action => action.type === 'login')
      .map(action => action.metadata.location);
    
    const uniqueLocations = [...new Set(locations)];
    if (uniqueLocations.length > 2) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'identity_mismatch',
        severity: 'high',
        confidence: 0.8,
        description: 'Login from multiple unusual locations',
        userId: behavior.userId,
        timestamp: new Date(),
        metadata: { locations: uniqueLocations, count: uniqueLocations.length }
      });
    }
    
    // Check for device changes
    const devices = behavior.actions
      .filter(action => action.type === 'login')
      .map(action => action.metadata.device);
    
    const uniqueDevices = [...new Set(devices)];
    if (uniqueDevices.length > 3) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'unusual_behavior',
        severity: 'medium',
        confidence: 0.6,
        description: 'Multiple devices used for account access',
        userId: behavior.userId,
        timestamp: new Date(),
        metadata: { devices: uniqueDevices, count: uniqueDevices.length }
      });
    }
    
    return signals.length > 0 ? signals[0] : null;
  }, []);

  const analyzeTransactionPattern = useCallback((pattern: TransactionPattern): FraudSignal | null => {
    const signals: FraudSignal[] = [];
    const transactions = pattern.transactions;
    
    // Velocity checks
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const transactionsLastHour = transactions.filter(t => t.timestamp >= oneHourAgo);
    const transactionsLastDay = transactions.filter(t => t.timestamp >= oneDayAgo);
    
    if (transactionsLastHour.length > config.rules.maxTransactionsPerHour) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'velocity_check',
        severity: 'high',
        confidence: 0.9,
        description: 'Excessive transaction velocity detected',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          count: transactionsLastHour.length, 
          timeframe: '1h',
          limit: config.rules.maxTransactionsPerHour
        }
      });
    }
    
    if (transactionsLastDay.length > config.rules.maxTransactionsPerDay) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'velocity_check',
        severity: 'critical',
        confidence: 0.95,
        description: 'Daily transaction limit exceeded',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          count: transactionsLastDay.length, 
          timeframe: '24h',
          limit: config.rules.maxTransactionsPerDay
        }
      });
    }
    
    // Amount checks
    const totalAmountLastDay = transactionsLastDay.reduce((sum, t) => sum + t.amount, 0);
    const highValueTransactions = transactions.filter(t => t.amount > config.rules.maxAmountPerTransaction);
    
    if (highValueTransactions.length > 0) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'high_risk_transaction',
        severity: 'medium',
        confidence: 0.7,
        description: 'High-value transaction detected',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          amount: highValueTransactions[0].amount,
          limit: config.rules.maxAmountPerTransaction
        }
      });
    }
    
    if (totalAmountLastDay > config.rules.maxAmountPerDay) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'velocity_check',
        severity: 'high',
        confidence: 0.85,
        description: 'Daily amount limit exceeded',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          total: totalAmountLastDay,
          limit: config.rules.maxAmountPerDay
        }
      });
    }
    
    // Pattern analysis
    const roundAmounts = transactions.filter(t => t.amount % 100 === 0);
    if (roundAmounts.length > transactions.length * 0.7) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'suspicious_pattern',
        severity: 'medium',
        confidence: 0.6,
        description: 'Suspicious round amount pattern detected',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          roundAmounts: roundAmounts.length,
          totalTransactions: transactions.length
        }
      });
    }
    
    // Rapid successive transactions
    const rapidTransactions = transactions.filter((t, index) => {
      if (index === 0) return false;
      const timeDiff = t.timestamp.getTime() - transactions[index - 1].timestamp.getTime();
      return timeDiff < 5 * 60 * 1000; // Less than 5 minutes apart
    });
    
    if (rapidTransactions.length > 3) {
      signals.push({
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'suspicious_pattern',
        severity: 'high',
        confidence: 0.8,
        description: 'Rapid successive transactions detected',
        userId: pattern.userId,
        timestamp: new Date(),
        metadata: { 
          rapidTransactions: rapidTransactions.length,
          timeframe: '5min intervals'
        }
      });
    }
    
    return signals.length > 0 ? signals[0] : null;
  }, [config.rules]);

  const analyzeLocationRisk = useCallback((location: string): number => {
    // Simple location risk scoring (in real implementation, this would use a more sophisticated system)
    const highRiskLocations = [
      'Nigeria', 'Romania', 'Ukraine', 'Russia', 'China', 'North Korea'
    ];
    
    const mediumRiskLocations = [
      'Brazil', 'South Africa', 'Malaysia', 'Turkey'
    ];
    
    if (highRiskLocations.some(risky => location.toLowerCase().includes(risky.toLowerCase()))) {
      return 0.8;
    }
    
    if (mediumRiskLocations.some(risky => location.toLowerCase().includes(risky.toLowerCase()))) {
      return 0.5;
    }
    
    return 0.1;
  }, []);

  const calculateRiskScore = useCallback((signal: FraudSignal): number => {
    let riskScore = signal.confidence;
    
    // Adjust based on signal type
    switch (signal.type) {
      case 'identity_mismatch':
        riskScore *= 1.5;
        break;
      case 'velocity_check':
        riskScore *= 1.3;
        break;
      case 'high_risk_transaction':
        riskScore *= 1.2;
        break;
      case 'suspicious_pattern':
        riskScore *= 1.1;
        break;
      case 'unusual_behavior':
        riskScore *= 1.0;
        break;
    }
    
    // Adjust based on severity
    switch (signal.severity) {
      case 'critical':
        riskScore *= 1.5;
        break;
      case 'high':
        riskScore *= 1.3;
        break;
      case 'medium':
        riskScore *= 1.1;
        break;
      case 'low':
        riskScore *= 1.0;
        break;
    }
    
    return Math.min(1.0, riskScore);
  }, []);

  const addFraudSignal = useCallback((signal: FraudSignal) => {
    setFraudSignals(prev => [...prev, signal]);
    
    // Auto-block if configured and risk is high enough
    if (config.autoBlock && calculateRiskScore(signal) > config.riskThreshold) {
      // In real implementation, this would trigger account blocking
      console.log('Auto-blocking user due to high fraud risk:', signal.userId);
    }
    
    // Update statistics
    setStatistics(prev => ({
      totalSignals: prev.totalSignals + 1,
      blockedTransactions: prev.blockedTransactions + (calculateRiskScore(signal) > config.riskThreshold ? 1 : 0),
      falsePositives: prev.falsePositives,
      accuracy: prev.totalSignals > 0 ? 
        ((prev.totalSignals + 1 - prev.falsePositives) / (prev.totalSignals + 1)) * 100 : 100
    }));
  }, [config.autoBlock, config.riskThreshold, calculateRiskScore]);

  const resolveFraudSignal = useCallback((signalId: string, isFalsePositive: boolean) => {
    setFraudSignals(prev => prev.map(signal => 
      signal.id === signalId 
        ? { ...signal, resolved: true, falsePositive: isFalsePositive }
        : signal
    ));
    
    // Update statistics
    if (isFalsePositive) {
      setStatistics(prev => ({
        ...prev,
        falsePositives: prev.falsePositives + 1,
        accuracy: prev.totalSignals > 0 ? 
          ((prev.totalSignals - prev.falsePositives - 1) / prev.totalSignals) * 100 : 100
      }));
    }
  }, []);

  const analyzeUser = useCallback(async (userId: string, behavior: UserBehavior) => {
    if (!config.enabled) return;
    
    setIsAnalyzing(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const behaviorSignal = analyzeUserBehavior(behavior);
      if (behaviorSignal) {
        addFraudSignal(behaviorSignal);
      }
      
      // Update user behavior tracking
      setUserBehaviors(prev => {
        const existingIndex = prev.findIndex(b => b.userId === userId);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = behavior;
          return updated;
        }
        return [...prev, behavior];
      });
      
    } catch (error) {
      console.error('Error analyzing user behavior:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [config.enabled, analyzeUserBehavior, addFraudSignal]);

  const analyzeTransaction = useCallback(async (userId: string, transaction: any) => {
    if (!config.enabled) return;
    
    setIsAnalyzing(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get or create transaction pattern for user
      let pattern = transactionPatterns.find(p => p.userId === userId);
      if (!pattern) {
        pattern = {
          userId,
          transactions: []
        };
      }
      
      // Add new transaction
      pattern.transactions.push({
        ...transaction,
        timestamp: new Date(),
        riskScore: 0.5 // Initial risk score
      });
      
      const transactionSignal = analyzeTransactionPattern(pattern);
      if (transactionSignal) {
        addFraudSignal(transactionSignal);
      }
      
      // Update transaction pattern tracking
      setTransactionPatterns(prev => {
        const existingIndex = prev.findIndex(p => p.userId === userId);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = pattern;
          return updated;
        }
        return [...prev, pattern];
      });
      
    } catch (error) {
      console.error('Error analyzing transaction:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [config.enabled, analyzeTransactionPattern, addFraudSignal, transactionPatterns]);

  // Simulate real-time monitoring
  useEffect(() => {
    if (!config.enabled) return;
    
    const interval = setInterval(() => {
      // Simulate random fraud signals for demonstration
      if (Math.random() > 0.95) {
        const mockSignal: FraudSignal = {
          id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'suspicious_pattern',
          severity: Math.random() > 0.7 ? 'high' : 'medium',
          confidence: 0.7 + Math.random() * 0.2,
          description: 'Unusual activity pattern detected',
          userId: `user_${Math.floor(Math.random() * 1000)}`,
          timestamp: new Date(),
          metadata: {
            source: 'automated_monitoring',
            pattern: 'velocity_check'
          }
        };
        
        addFraudSignal(mockSignal);
      }
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [config.enabled, addFraudSignal]);

  return {
    fraudSignals,
    userBehaviors,
    transactionPatterns,
    isAnalyzing,
    statistics,
    analyzeUser,
    analyzeTransaction,
    addFraudSignal,
    resolveFraudSignal,
    calculateRiskScore
  };
};

export default useFraudDetection;
