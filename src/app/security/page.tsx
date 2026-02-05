'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  History,
  Smartphone,
  Lock,
  ChevronRight,
  AlertTriangle,
  ArrowLeft,
  LogOut,
  Fingerprint,
  RefreshCcw,
  Globe
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import axios from 'axios';

interface ActivityLog {
  id: number;
  action: string;
  entity: string;
  entity_id: number;
  ip_address: string;
  created_at: string;
}

export default function SecurityCenterPage() {
  const { user, token, logout } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
        const res = await axios.get(`${API_URL}/security/activity-logs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data.activities || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchLogs();
  }, [token]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 lg:px-16 bg-bnb-dark">
      <div className="max-w-5xl mx-auto">

        <Link
          href="/profile"
          className="group inline-flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors mb-10 font-bold text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Profile
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-3 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
               <ShieldCheck className="w-4 h-4" />
               Account Integrity
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter">Security Center</h1>
          </div>
          <p className="text-bnb-silver/40 text-sm max-w-xs">
            Manage your session security, login alerts, and account recovery options.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">

          {/* Main Security Actions */}
          <div className="lg:col-span-2 space-y-8">

            {/* Quick Stats/Badges */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-400 mb-4">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">Biometrics</p>
                <p className="text-[9px] text-green-400/60 font-bold uppercase mt-1">Active</p>
              </div>
              <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-bnb-accent/10 rounded-xl flex items-center justify-center text-bnb-accent mb-4">
                  <Smartphone className="w-5 h-5" />
                </div>
                <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">2FA SMS</p>
                <p className="text-[9px] text-bnb-silver/40 font-bold uppercase mt-1">Enabled</p>
              </div>
              <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center hidden md:flex">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 mb-4">
                  <RefreshCcw className="w-5 h-5" />
                </div>
                <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">Password</p>
                <p className="text-[9px] text-bnb-silver/40 font-bold uppercase mt-1">90 Days Old</p>
              </div>
            </div>

            {/* Activity Logs */}
            <div className="glass-panel p-10 rounded-[40px] border-white/5">
              <h2 className="text-xl font-bold text-bnb-cream mb-8 flex items-center gap-3">
                <History className="w-5 h-5 text-bnb-accent" />
                Recent Login Activity
              </h2>

              <div className="space-y-6">
                {loading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-16 w-full bg-white/5 animate-pulse rounded-2xl" />
                  ))
                ) : logs.length === 0 ? (
                  <p className="text-bnb-silver/40 text-sm">No activity recorded yet.</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors group border border-transparent hover:border-white/5">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-bnb-cream leading-tight mb-1">{log.action.replace(/_/g, ' ')}</p>
                        <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">
                          {log.ip_address} • {formatTime(log.created_at)}
                        </p>
                      </div>
                      <ShieldCheck className="w-4 h-4 text-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="lg:col-span-1 space-y-8">
            <div className="glass-panel p-8 rounded-[40px] border-white/5">
              <h3 className="text-lg font-bold text-bnb-cream mb-6">Security Actions</h3>
              <div className="space-y-4">
                <Link href="/forgot-password" disable-nprogress="true">
                  <Button variant="ghost" className="w-full justify-between h-14 bg-white/5 hover:bg-white/10 border-white/5 px-6 rounded-2xl group">
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4 text-bnb-accent" />
                      <span className="text-sm font-bold">Update Password</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-bnb-silver/20 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button variant="ghost" className="w-full justify-between h-14 bg-white/5 hover:bg-white/10 border-white/5 px-6 rounded-2xl group">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-bnb-accent" />
                    <span className="text-sm font-bold">Trusted Devices</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-bnb-silver/20 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  onClick={logout}
                  className="w-full h-14 bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 rounded-2xl gap-3 mt-4"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out of All Sessions
                </Button>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-[40px] border-red-500/10 bg-red-500/[0.02]">
              <div className="flex items-center gap-3 mb-4 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold uppercase tracking-widest text-[10px]">Danger Zone</h3>
              </div>
              <p className="text-xs text-bnb-silver/60 mb-6 leading-relaxed">
                Deleting your account is permanent. All your data, bookings, and history will be erased.
              </p>
              <Link href="/profile">
                <button className="text-xs font-bold text-red-400/60 hover:text-red-400 transition-colors uppercase tracking-widest border-b border-red-500/20 pb-1">
                  Start deletion process
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
