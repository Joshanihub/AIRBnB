'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Calendar,
  User,
  Activity,
  Shield,
  Database,
  Settings,
  Eye,
  ChevronDown,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

export default function AuditPage() {
  const { user, token } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [dateRange, setDateRange] = useState('7days');
  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage] = useState(50);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const loadAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: logsPerPage.toString(),
        dateRange,
        ...(selectedAction !== 'all' && { action: selectedAction }),
        ...(selectedSeverity !== 'all' && { severity: selectedSeverity }),
        ...(searchTerm && { search: searchTerm })
      });

      const response = await fetch(`${API_URL}/api/v1/admin/audit-logs?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      setLogs(data.logs || []);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, logsPerPage, dateRange, selectedAction, selectedSeverity, searchTerm, token]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const getActionIcon = (action: string) => {
    if (action.includes('CREATE') || action.includes('ADD')) return <Database className="w-4 h-4 text-green-400" />;
    if (action.includes('UPDATE') || action.includes('EDIT')) return <Settings className="w-4 h-4 text-blue-400" />;
    if (action.includes('DELETE') || action.includes('REMOVE')) return <Shield className="w-4 h-4 text-red-400" />;
    return <Activity className="w-4 h-4 text-bnb-silver" />;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = !searchTerm || 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = selectedAction === 'all' || log.action === selectedAction;
    const matchesSeverity = selectedSeverity === 'all' || log.severity === selectedSeverity;
    
    return matchesSearch && matchesAction && matchesSeverity;
  });

  const handleExport = () => {
    const csvContent = [
      ['Timestamp', 'User ID', 'Action', 'Entity', 'Entity ID', 'IP Address', 'Severity', 'Details'],
      ...filteredLogs.map(log => [
        log.timestamp,
        log.userId,
        log.action,
        log.entity,
        log.entityId || 'N/A',
        log.ipAddress,
        log.severity,
        `"${JSON.stringify(log.newValues || {}).replace(/"/g, '""')}"`,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionDescription = (action: string) => {
    const descriptions: Record<string, string> = {
      'USER_LOGIN': 'User logged in',
      'USER_LOGOUT': 'User logged out',
      'CREATE_BOOKING': 'Created new booking',
      'UPDATE_BOOKING': 'Updated booking',
      'CANCEL_BOOKING': 'Cancelled booking',
      'CREATE_PROPERTY': 'Created new property',
      'UPDATE_PROPERTY': 'Updated property',
      'DELETE_PROPERTY': 'Deleted property',
      'CREATE_REVIEW': 'Created new review',
      'UPDATE_REVIEW': 'Updated review',
      'DELETE_REVIEW': 'Deleted review',
      'PROCESS_PAYMENT': 'Processed payment',
      'REFUND_PAYMENT': 'Refunded payment',
      'UPDATE_USER': 'Updated user profile',
      'DELETE_USER': 'Deleted user account',
      'ADMIN_LOGIN': 'Admin logged in',
      'PERMISSION_DENIED': 'Permission denied',
      'SECURITY_BREACH': 'Security breach detected'
    };
    return descriptions[action] || action;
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
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Audit Logs</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Complete system activity tracking and compliance monitoring.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={handleExport} className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10 text-bnb-silver">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button className="btn-primary h-12 gap-2 px-8">
            <FileText className="w-4 h-4" /> Generate Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-6 items-center border-white/5">
        <div className="flex items-center gap-3 text-xs font-bold text-bnb-silver/60 uppercase tracking-widest">
          <Filter className="w-4 h-4 text-bnb-accent" /> Filters:
        </div>
        
        <div className="flex gap-3 flex-1">
          <Input
            placeholder="Search logs..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            leftIcon={Search}
            className="w-64"
          />
          
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-bnb-cream outline-none"
          >
            <option value="24hours">Last 24 Hours</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
          
          <select
            value={selectedAction}
            onChange={e => setSelectedAction(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-bnb-cream outline-none"
          >
            <option value="all">All Actions</option>
            <option value="USER_LOGIN">User Login</option>
            <option value="CREATE_BOOKING">Create Booking</option>
            <option value="UPDATE_BOOKING">Update Booking</option>
            <option value="CREATE_PROPERTY">Create Property</option>
            <option value="UPDATE_PROPERTY">Update Property</option>
            <option value="PROCESS_PAYMENT">Process Payment</option>
            <option value="ADMIN_LOGIN">Admin Login</option>
            <option value="PERMISSION_DENIED">Permission Denied</option>
          </select>
          
          <select
            value={selectedSeverity}
            onChange={e => setSelectedSeverity(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-bnb-cream outline-none"
          >
            <option value="all">All Severities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-panel p-8 rounded-[40px] border-white/5">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-bold text-bnb-cream">System Activity Logs</h3>
          <div className="flex items-center gap-2 text-bnb-silver/40">
            <Clock className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">
              {filteredLogs.length} entries found
            </span>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-bnb-silver/20 mx-auto mb-4" />
            <p className="text-bnb-silver/40">No audit logs found matching your criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Timestamp</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">User</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Action</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Entity</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">IP Address</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Severity</th>
                  <th className="text-left p-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, index) => (
                  <tr 
                    key={log.id} 
                    className={clsx(
                      "border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer",
                      index % 2 === 0 && "bg-white/[0.02]"
                    )}
                    onClick={() => setSelectedLog(log)}
                  >
                    <td className="p-4 text-sm text-bnb-silver/60">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-bnb-accent" />
                        <span className="text-sm text-bnb-cream">{log.userId}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        <span className="text-sm text-bnb-cream">{getActionDescription(log.action)}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-bnb-cream">{log.entity}</td>
                    <td className="p-4 text-sm text-bnb-silver/60">{log.ipAddress}</td>
                    <td className="p-4">
                      <span className={clsx(
                        "text-xs px-2 py-1 rounded-full font-bold uppercase",
                        getSeverityColor(log.severity)
                      )}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredLogs.length > logsPerPage && (
          <div className="flex items-center justify-between mt-8 pt-8 border-t border-white/10">
            <div className="text-sm text-bnb-silver/40">
              Showing {((currentPage - 1) * logsPerPage) + 1} to {Math.min(currentPage * logsPerPage, filteredLogs.length)} of {filteredLogs.length} entries
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="h-10 px-4"
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage * logsPerPage >= filteredLogs.length}
                className="h-10 px-4"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Log Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-4xl rounded-[40px] border-white/10 p-10 shadow-2xl relative max-h-[80vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedLog(null)} 
              className="absolute top-8 right-8 text-bnb-silver/40 hover:text-bnb-cream"
            >
              ×
            </button>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-bnb-cream mb-4">Audit Log Details</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Event Information</p>
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs text-bnb-silver/60">Timestamp:</span>
                        <p className="text-sm text-bnb-cream">{formatTimestamp(selectedLog.timestamp)}</p>
                      </div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">Action:</span>
                        <p className="text-sm text-bnb-cream">{getActionDescription(selectedLog.action)}</p>
                      </div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">Entity:</span>
                        <p className="text-sm text-bnb-cream">{selectedLog.entity}</p>
                      </div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">Severity:</span>
                        <span className={clsx(
                          "text-xs px-2 py-1 rounded-full font-bold uppercase",
                          getSeverityColor(selectedLog.severity)
                        )}>
                          {selectedLog.severity}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">User Information</p>
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs text-bnb-silver/60">User ID:</span>
                        <p className="text-sm text-bnb-cream">{selectedLog.userId}</p>
                      </div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">IP Address:</span>
                        <p className="text-sm text-bnb-cream">{selectedLog.ipAddress}</p>
                      </div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">User Agent:</span>
                        <p className="text-sm text-bnb-cream break-all">{selectedLog.userAgent}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {(selectedLog.oldValues || selectedLog.newValues) && (
                  <div>
                    <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mb-4">Changes Made</p>
                    <div className="grid grid-cols-2 gap-6">
                      {selectedLog.oldValues && (
                        <div>
                          <span className="text-xs text-bnb-silver/60">Previous Values:</span>
                          <pre className="text-xs bg-white/5 p-3 rounded-lg border border-white/10 text-bnb-cream overflow-x-auto">
                            {JSON.stringify(selectedLog.oldValues, null, 2)}
                          </pre>
                        </div>
                      )}
                      {selectedLog.newValues && (
                        <div>
                          <span className="text-xs text-bnb-silver/60">New Values:</span>
                          <pre className="text-xs bg-white/5 p-3 rounded-lg border border-white/10 text-bnb-cream overflow-x-auto">
                            {JSON.stringify(selectedLog.newValues, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
