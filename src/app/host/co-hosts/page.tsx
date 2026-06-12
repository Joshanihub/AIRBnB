'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { Users, UserPlus, Mail, Trash2, Shield, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CoHost {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  status: 'active' | 'pending' | 'inactive';
  permissions: {
    manageBookings: boolean;
    viewAnalytics: boolean;
    editListings: boolean;
    managePayments: boolean;
  };
}

export default function CoHostsPage() {
  const { user } = useAuth();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [selectedCoHost, setSelectedCoHost] = useState<CoHost | null>(null);

  // Mock data - replace with real API call
  const { data: coHosts = [] } = useQuery({
    queryKey: ['host-cohosts', user?.id],
    queryFn: async () => {
      // TODO: Replace with real API call to GET /api/v1/host/co-hosts
      return [
        {
          id: '1',
          name: 'Alex Martinez',
          email: 'alex@example.com',
          joinDate: '2026-03-15',
          status: 'active' as const,
          permissions: {
            manageBookings: true,
            viewAnalytics: true,
            editListings: false,
            managePayments: false
          }
        },
        {
          id: '2',
          name: 'Jordan Lee',
          email: 'jordan@example.com',
          joinDate: '2026-05-20',
          status: 'pending' as const,
          permissions: {
            manageBookings: true,
            viewAnalytics: false,
            editListings: false,
            managePayments: false
          }
        }
      ];
    }
  });

  const handleInvite = async () => {
    if (!inviteEmail) return;
    // TODO: Call API to POST /api/v1/host/co-hosts/invite
    console.log('Inviting:', inviteEmail);
    setInviteEmail('');
    setShowInviteForm(false);
  };

  return (
    <div className="space-y-8 mt-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-bnb-cream">Co-Host Management</h1>
          <p className="text-bnb-silver">Invite and manage co-hosts for your properties</p>
        </div>
        <Button onClick={() => setShowInviteForm(true)} className="btn-primary gap-2 h-12">
          <UserPlus size={20} />
          Invite Co-Host
        </Button>
      </div>

      {/* Invite Form Modal */}
      {showInviteForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowInviteForm(false)} />

          <div className="relative bg-bnb-dark border border-white/10 rounded-3xl max-w-md w-full p-8 glass-panel">
            <h2 className="text-2xl font-bold text-bnb-cream mb-6">Invite a Co-Host</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-bnb-silver/70 mb-2">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="cohost@example.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent/50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-bnb-silver/70 mb-2">Initial Permissions</label>
                <div className="space-y-2">
                  {[
                    { key: 'manageBookings', label: 'Manage Bookings' },
                    { key: 'viewAnalytics', label: 'View Analytics' },
                    { key: 'editListings', label: 'Edit Listings' },
                    { key: 'managePayments', label: 'Manage Payments' }
                  ].map((perm) => (
                    <label key={perm.key} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-white/20" defaultChecked={perm.key === 'manageBookings'} />
                      <span className="text-sm text-bnb-cream">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <Button onClick={() => setShowInviteForm(false)} className="flex-1 glass-panel border border-white/20 text-bnb-cream hover:bg-white/10">
                  Cancel
                </Button>
                <Button onClick={handleInvite} className="btn-primary flex-1">
                  Send Invitation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Co-Hosts List */}
      <div className="space-y-4">
        {coHosts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 border border-dashed border-white/10 text-center">
            <Users size={48} className="mx-auto text-bnb-silver/40 mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No co-hosts yet</h3>
            <p className="text-bnb-silver/60 mb-6">Invite co-hosts to help manage your properties</p>
            <Button onClick={() => setShowInviteForm(true)} className="btn-primary gap-2">
              <UserPlus size={16} />
              Invite Your First Co-Host
            </Button>
          </div>
        ) : (
          coHosts.map((coHost) => (
            <div
              key={coHost.id}
              className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all cursor-pointer"
              onClick={() => setSelectedCoHost(coHost)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-bnb-cream">{coHost.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                      coHost.status === 'active' ? 'bg-green-500/20 text-green-400' :
                      coHost.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {coHost.status === 'active' && <CheckCircle size={12} />}
                      {coHost.status === 'pending' && <Clock size={12} />}
                      {coHost.status.charAt(0).toUpperCase() + coHost.status.slice(1)}
                    </span>
                  </div>

                  <p className="text-sm text-bnb-silver/60 mb-3">{coHost.email}</p>

                  {/* Permissions */}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(coHost.permissions).map(([key, hasPermission]) => (
                      hasPermission && (
                        <span key={key} className="px-2 py-1 rounded-lg bg-bnb-accent/10 text-xs font-semibold text-bnb-accent flex items-center gap-1">
                          <Shield size={12} />
                          {key === 'manageBookings' && 'Bookings'}
                          {key === 'viewAnalytics' && 'Analytics'}
                          {key === 'editListings' && 'Listings'}
                          {key === 'managePayments' && 'Payments'}
                        </span>
                      )
                    ))}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // TODO: Handle remove co-host
                  }}
                  className="p-2 text-bnb-silver/40 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Co-Host Detail Modal */}
      {selectedCoHost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedCoHost(null)} />

          <div className="relative bg-bnb-dark border border-white/10 rounded-3xl max-w-2xl w-full p-8 glass-panel">
            <button
              onClick={() => setSelectedCoHost(null)}
              className="absolute top-6 right-6 text-bnb-silver hover:text-bnb-cream"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-bnb-cream mb-6">Manage Co-Host</h2>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-bnb-silver/60 mb-2 uppercase">Name</label>
                  <p className="text-bnb-cream font-semibold">{selectedCoHost.name}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bnb-silver/60 mb-2 uppercase">Email</label>
                  <p className="text-bnb-cream">{selectedCoHost.email}</p>
                </div>
              </div>

              {/* Permissions Update */}
              <div>
                <label className="block text-sm font-semibold text-bnb-cream mb-3">Permissions</label>
                <div className="space-y-2">
                  {Object.entries(selectedCoHost.permissions).map(([key, hasPermission]) => (
                    <label key={key} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-white/5 transition-all">
                      <input
                        type="checkbox"
                        checked={hasPermission}
                        onChange={() => {
                          // TODO: Update permissions
                        }}
                        className="w-4 h-4 rounded border-white/20 cursor-pointer"
                      />
                      <span className="text-sm text-bnb-cream">
                        {key === 'manageBookings' && 'Manage Bookings'}
                        {key === 'viewAnalytics' && 'View Analytics'}
                        {key === 'editListings' && 'Edit Listings'}
                        {key === 'managePayments' && 'Manage Payments'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-6 border-t border-white/10">
                <Button onClick={() => setSelectedCoHost(null)} className="flex-1 glass-panel border border-white/20 text-bnb-cream hover:bg-white/10">
                  Close
                </Button>
                <Button className="btn-primary flex-1">Save Changes</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
