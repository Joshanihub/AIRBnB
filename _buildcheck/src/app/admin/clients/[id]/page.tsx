'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  TrendingUp, 
  Clock, 
  History,
  ChevronLeft,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { Badge } from '@/components/admin/Badge';
import { Button } from '@/components/ui/Button';

export default function ClientDetailPage() {
  const params = useParams();
  const id = typeof params?.id === 'string' ? params.id : '';
  const router = useRouter();

  // Custom fetch function for single client
  const fetchClient = React.useCallback(() => {
    if (!id) return Promise.resolve(null as any);
    return adminApiService.getClientDetail(Number(id));
  }, [id]);
  const { data: client, isLoading } = useAdminData(fetchClient);

  if (!id) {
    return <div>Invalid client ID</div>;
  }

  if (isLoading) return <div className="p-20 text-center animate-pulse text-bnb-silver">Fetching client profile...</div>;
  if (!client) return <div className="p-20 text-center text-bnb-accent font-bold uppercase tracking-widest">Profile not found</div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.back()}
          className="group flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors font-bold text-xs uppercase tracking-widest"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Directory
        </button>
        <div className="flex gap-4">
          <Button variant="ghost" className="border-white/5 bg-white/5 text-bnb-silver h-12 rounded-2xl">Edit Profile</Button>
          <Button className="btn-primary h-12 rounded-2xl px-10 shadow-2xl shadow-bnb-accent/20">Send Note</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-8">
          <div className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-bnb-accent/5 blur-3xl rounded-full" />
            <div className="w-24 h-24 rounded-[32px] bg-bnb-accent/10 border-2 border-bnb-accent/20 flex items-center justify-center text-bnb-accent text-3xl font-bold mb-8">
              {client.name?.charAt(0)}
            </div>
            <h1 className="text-3xl font-bold text-bnb-cream tracking-tight mb-2">{client.name}</h1>
            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] mb-8">Verified Premium Guest</p>
            
            <div className="space-y-6 pt-8 border-t border-white/5">
              <InfoRow icon={Mail} label="Email Address" value={client.email} />
              <InfoRow icon={Phone} label="Contact Phone" value={client.phone} />
              <InfoRow icon={Calendar} label="Member Since" value={new Date(client.created_at || '').toLocaleDateString()} />
            </div>
          </div>

          <div className="glass-panel p-8 rounded-[32px] border-white/5">
            <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-6">Financial Overview</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest mb-1">Total Bookings</p>
                <p className="text-2xl font-bold text-bnb-cream">{client.bookings?.length || 0}</p>
              </div>
              <div>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest mb-1">Total LTV</p>
                <p className="text-2xl font-bold text-bnb-accent">$1,240</p>
              </div>
            </div>
          </div>
        </div>

        {/* History & Activity */}
        <div className="lg:col-span-2 space-y-10">
          <div className="glass-panel p-10 rounded-[40px] border-white/5">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <History className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-bnb-cream">Activity & Stay History</h2>
            </div>

            <div className="space-y-6">
              {client.bookings?.map((booking: any) => (
                <div key={booking.id} className="p-6 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-bnb-accent/5 flex items-center justify-center text-bnb-accent/40 group-hover:bg-bnb-accent group-hover:text-bnb-cream transition-all duration-500">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-bnb-cream font-bold text-base mb-1">{booking.room?.name || 'Coastal Retreat'}</p>
                      <p className="text-xs text-bnb-silver/40 font-medium">{booking.check_in} — {booking.check_out}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-bnb-cream font-bold mb-1">${booking.total_amount}</p>
                    <Badge variant="success">{booking.status}</Badge>
                  </div>
                </div>
              ))}
              
              {(!client.bookings || client.bookings.length === 0) && (
                <div className="py-20 text-center opacity-20">
                  <Clock className="w-12 h-12 mx-auto mb-4" />
                  <p className="font-bold uppercase tracking-widest text-xs">No activity recorded</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-accent/60">
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{label}</p>
        <p className="text-sm font-bold text-bnb-cream">{value || 'Not provided'}</p>
      </div>
    </div>
  );
}
