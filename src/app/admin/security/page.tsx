'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  EyeOff,
  Lock,
  Activity,
  Users,
  Globe,
  Clock,
  Filter,
  Download,
  Ban,
  ShieldAlert
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';

interface SecurityEvent {
  id: string;
  type: 'login' | 'failed_login' | 'permission_denied' | 'suspicious_activity' | 'data_breach_attempt';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  userId?: string;
  ip: string;
  userAgent: string;
  details: string;
  resolved: boolean;
}

interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: 'authentication' | 'authorization' | 'data_protection' | 'network_security';
}

export default function SecurityPage() {
  const { user, token } = useAuth();
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const loadSecurityData = useCallback(async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Load security events
      const eventsRes = await fetch(`${API_URL}/api/v1/admin/security/events`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const eventsData = await eventsRes.json();
      
      // Load security policies
      const policiesRes = await fetch(`${API_URL}/api/v1/admin/security/policies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const policiesData = await policiesRes.json();
      
      setEvents(eventsData.data || []);
      setPolicies(policiesData.data || []);
    } catch (error) {
      console.error('Failed to load security data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const filteredEvents = events.filter(event => {
    const matchesSeverity = filterSeverity === 'all' || event.severity === filterSeverity;
    const matchesType = filterType === 'all' || event.type === filterType;
    return matchesSeverity && matchesType;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'login': return <CheckCircle className="w-4 h-4" />;
      case 'failed_login': return <Ban className="w-4 h-4" />;
      case 'permission_denied': return <ShieldAlert className="w-4 h-4" />;
      case 'suspicious_activity': return <AlertTriangle className="w-4 h-4" />;
      case 'data_breach_attempt': return <Shield className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const handleResolveEvent = async (eventId: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      await fetch(`${API_URL}/api/v1/admin/security/events/${eventId}/resolve`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setEvents(events.map(e => 
        e.id === eventId ? { ...e, resolved: true } : e
      ));
    } catch (error) {
      console.error('Failed to resolve event:', error);
    }
  };

  const handleTogglePolicy = async (policyId: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const policy = policies.find(p => p.id === policyId);
      
      await fetch(`${API_URL}/api/v1/admin/security/policies/${policyId}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ enabled: !policy?.enabled })
      });
      
      setPolicies(policies.map(p => 
        p.id === policyId ? { ...p, enabled: !p.enabled } : p
      ));
    } catch (error) {
      console.error('Failed to update policy:', error);
    }
  };

  const exportSecurityReport = () => {
    const csvContent = [
      ['Timestamp', 'Type', 'Severity', 'IP Address', 'User ID', 'Details', 'Resolved'],
      ...filteredEvents.map(e => [
        e.timestamp,
        e.type,
        e.severity,
        e.ip,
        e.userId || 'N/A',
        `"${e.details.replace(/"/g, '""')}"`,
        e.resolved ? 'Yes' : 'No'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `security_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bnb-accent border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl space-y-10 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Security Operations</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Monitor threats, manage policies, and maintain platform integrity.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={exportSecurityReport} className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10 text-bnb-silver">
            <Download className="w-4 h-4" /> Export Report
          </Button>
          <Button className="btn-primary h-12 gap-2 px-8">
            <Shield className="w-4 h-4" /> Security Audit
          </Button>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Threats', value: events.filter(e => !e.resolved && e.severity === 'critical').length, icon: <AlertTriangle className="w-5 h-5 text-red-400" />, trend: '+2' },
          { label: 'Failed Logins', value: events.filter(e => e.type === 'failed_login').length, icon: <Ban className="w-5 h-5 text-orange-400" />, trend: '-12%' },
          { label: 'Suspicious IP', value: events.filter(e => e.type === 'suspicious_activity').length, icon: <Globe className="w-5 h-5 text-yellow-400" />, trend: '+5' },
          { label: 'Resolved Today', value: events.filter(e => e.resolved).length, icon: <CheckCircle className="w-5 h-5 text-green-400" />, trend: '+18%' }
        ].map((stat, index) => (
          <div key={index} className="glass-panel p-6 rounded-2xl border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5">
                  {stat.icon}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-2xl font-bold text-bnb-cream">{stat.value}</p>
                </div>
              </div>
              <div className="text-xs font-bold text-green-400">{stat.trend}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-6 items-center border-white/5">
        <div className="flex items-center gap-3 text-xs font-bold text-bnb-silver/60 uppercase tracking-widest">
          <Filter className="w-4 h-4 text-bnb-accent" /> Filters:
        </div>
        <div className="flex gap-2">
          <select
            value={filterSeverity}
            onChange={e => setFilterSeverity(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-bnb-cream outline-none"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-bnb-cream outline-none"
          >
            <option value="all">All Types</option>
            <option value="login">Login</option>
            <option value="failed_login">Failed Login</option>
            <option value="permission_denied">Permission Denied</option>
            <option value="suspicious_activity">Suspicious Activity</option>
            <option value="data_breach_attempt">Breach Attempt</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Security Events */}
        <div className="glass-panel p-8 rounded-[40px] border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-bnb-cream">Security Events</h3>
            <div className="flex items-center gap-2 text-bnb-accent">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Live Monitor</span>
            </div>
          </div>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
                <p className="text-bnb-silver/40">No security events found</p>
              </div>
            ) : (
              filteredEvents.map((event) => (
                <div key={event.id} className={clsx(
                  "p-4 rounded-xl border transition-all cursor-pointer hover:border-bnb-accent/30",
                  event.resolved ? "opacity-60 border-white/5" : "border-red-500/20"
                )} onClick={() => setShowDetails(showDetails === event.id ? null : event.id)}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={clsx("p-2 rounded-lg", getSeverityColor(event.severity))}>
                        {getEventIcon(event.type)}
                      </div>
                      <div>
                        <p className="font-bold text-bnb-cream text-sm">{event.type.replace(/_/g, ' ').toUpperCase()}</p>
                        <p className="text-xs text-bnb-silver/40">
                          {new Date(event.timestamp).toLocaleString()} • {event.ip}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!event.resolved && (
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleResolveEvent(event.id);
                          }}
                          className="h-8 px-3 text-xs"
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {showDetails === event.id && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-sm text-bnb-silver/60">{event.details}</p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-bnb-silver/40">
                        <span>User Agent: {event.userAgent}</span>
                        {event.userId && <span>User ID: {event.userId}</span>}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Security Policies */}
        <div className="glass-panel p-8 rounded-[40px] border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-bnb-cream">Security Policies</h3>
            <Lock className="w-4 h-4 text-bnb-accent" />
          </div>
          
          <div className="space-y-4">
            {policies.map((policy) => (
              <div key={policy.id} className="p-4 rounded-xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-bnb-cream text-sm mb-1">{policy.name}</h4>
                    <p className="text-xs text-bnb-silver/60">{policy.description}</p>
                    <div className="mt-2">
                      <span className="text-[10px] px-2 py-1 rounded-full bg-bnb-accent/10 text-bnb-accent font-bold uppercase tracking-widest">
                        {policy.category.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant={policy.enabled ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => handleTogglePolicy(policy.id)}
                    className={clsx(
                      "h-8 px-3 text-xs",
                      policy.enabled ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-white/5 text-bnb-silver border-white/10"
                    )}
                  >
                    {policy.enabled ? 'Enabled' : 'Disabled'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
