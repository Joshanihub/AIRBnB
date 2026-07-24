'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { hostApi } from '@/services/hostApi';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  Mail,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

type PermissionKey = 'manageBookings' | 'viewAnalytics' | 'editListings' | 'managePayments';

type CoHostStatus = 'active' | 'accepted' | 'pending' | 'inactive';

interface CoHostPermissions {
  manageBookings: boolean;
  viewAnalytics: boolean;
  editListings: boolean;
  managePayments: boolean;
}

interface CoHost {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  status: CoHostStatus;
  permissions: CoHostPermissions;
}

const defaultPermissions: CoHostPermissions = {
  manageBookings: true,
  viewAnalytics: false,
  editListings: false,
  managePayments: false,
};

const permissionOptions: Array<{ key: PermissionKey; label: string; shortLabel: string }> = [
  { key: 'manageBookings', label: 'Manage Bookings', shortLabel: 'Bookings' },
  { key: 'viewAnalytics', label: 'View Analytics', shortLabel: 'Analytics' },
  { key: 'editListings', label: 'Edit Listings', shortLabel: 'Listings' },
  { key: 'managePayments', label: 'Manage Payments', shortLabel: 'Payments' },
];

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string; error?: string } } }).response;
    return response?.data?.message || response?.data?.error || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

export default function CoHostsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const coHostsQueryKey = ['host-cohosts', user?.id];

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePermissions, setInvitePermissions] = useState<CoHostPermissions>(defaultPermissions);
  const [selectedCoHost, setSelectedCoHost] = useState<CoHost | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<CoHostPermissions>(defaultPermissions);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  const {
    data: coHosts = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<CoHost[]>({
    queryKey: coHostsQueryKey,
    queryFn: () => hostApi.getCoHosts(),
    enabled: Boolean(user?.id),
  });

  const inviteMutation = useMutation({
    mutationFn: () => hostApi.inviteCoHost(inviteEmail.trim(), invitePermissions),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: coHostsQueryKey });
      setInviteEmail('');
      setInvitePermissions(defaultPermissions);
      setShowInviteForm(false);
      showToast('Co-host invitation sent.');
    },
    onError: (mutationError) => {
      showToast(getErrorMessage(mutationError, 'Failed to send invitation.'), 'error');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (coHostId: string) => hostApi.removeCoHost(coHostId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: coHostsQueryKey });
      setSelectedCoHost(null);
      showToast('Co-host removed.');
    },
    onError: (mutationError) => {
      showToast(getErrorMessage(mutationError, 'Failed to remove co-host.'), 'error');
    },
  });

  const permissionsMutation = useMutation({
    mutationFn: ({ coHostId, permissions }: { coHostId: string; permissions: CoHostPermissions }) =>
      hostApi.updateCoHostPermissions(coHostId, permissions),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: coHostsQueryKey });
      setSelectedCoHost(null);
      showToast('Permissions updated.');
    },
    onError: (mutationError) => {
      showToast(getErrorMessage(mutationError, 'Failed to update permissions.'), 'error');
    },
  });

  const openDetails = (coHost: CoHost) => {
    setSelectedCoHost(coHost);
    setSelectedPermissions(coHost.permissions);
  };

  const togglePermission = (
    key: PermissionKey,
    setter: React.Dispatch<React.SetStateAction<CoHostPermissions>>
  ) => {
    setter((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) {
      showToast('Enter a co-host email address.', 'error');
      return;
    }

    inviteMutation.mutate();
  };

  const handleRemove = (coHost: CoHost) => {
    if (!window.confirm(`Remove ${coHost.name || coHost.email} as a co-host?`)) return;
    removeMutation.mutate(coHost.id);
  };

  const handleSavePermissions = () => {
    if (!selectedCoHost) return;
    permissionsMutation.mutate({ coHostId: selectedCoHost.id, permissions: selectedPermissions });
  };

  return (
    <div className="space-y-8 mt-20">
      {toast && (
        <div
          role="status"
          className={`fixed top-6 right-6 z-[60] flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-2xl ${
            toast.type === 'success' ? 'bg-success' : 'bg-error'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-bnb-cream">Co-Host Management</h1>
          <p className="text-bnb-silver">Invite and manage co-hosts for your properties</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="h-12 w-12 inline-flex items-center justify-center rounded-xl border border-white/10 text-bnb-silver hover:text-bnb-cream hover:bg-white/5 transition-colors"
            aria-label="Refresh co-hosts"
          >
            <RefreshCw className={`w-5 h-5 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <Button onClick={() => setShowInviteForm(true)} className="btn-primary gap-2 h-12" leftIcon={UserPlus}>
            Invite Co-Host
          </Button>
        </div>
      </div>

      {showInviteForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowInviteForm(false)}
            aria-label="Close invite form"
          />

          <div className="relative bg-bnb-dark border border-white/10 rounded-3xl max-w-md w-full p-8 glass-panel">
            <h2 className="text-2xl font-bold text-bnb-cream mb-6">Invite a Co-Host</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="cohost-email" className="block text-sm font-semibold text-bnb-silver/70 mb-2">
                  Email Address
                </label>
                <input
                  id="cohost-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="cohost@example.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent/50"
                />
              </div>

              <fieldset>
                <legend className="block text-sm font-semibold text-bnb-silver/70 mb-2">Initial Permissions</legend>
                <div className="space-y-2">
                  {permissionOptions.map((permission) => (
                    <label key={permission.key} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-white/20"
                        checked={invitePermissions[permission.key]}
                        onChange={() => togglePermission(permission.key, setInvitePermissions)}
                      />
                      <span className="text-sm text-bnb-cream">{permission.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex gap-3 pt-6">
                <Button
                  onClick={() => setShowInviteForm(false)}
                  className="flex-1 glass-panel border border-white/20 text-bnb-cream hover:bg-white/10"
                  isDisabled={inviteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleInvite}
                  className="btn-primary flex-1"
                  isLoading={inviteMutation.isPending}
                  isDisabled={!inviteEmail.trim()}
                  leftIcon={Mail}
                >
                  Send Invitation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="glass-panel rounded-2xl h-28 border border-white/10 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : isError ? (
          <div className="glass-panel rounded-2xl p-12 border border-error/20 text-center">
            <AlertCircle size={48} className="mx-auto text-error mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">Could not load co-hosts</h3>
            <p className="text-bnb-silver/60 mb-6">{getErrorMessage(error, 'Please try again.')}</p>
            <Button onClick={() => refetch()} className="btn-primary gap-2" leftIcon={RefreshCw}>
              Retry
            </Button>
          </div>
        ) : coHosts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 border border-dashed border-white/10 text-center">
            <Users size={48} className="mx-auto text-bnb-silver/40 mb-4" />
            <h3 className="text-xl font-bold text-bnb-cream mb-2">No co-hosts yet</h3>
            <p className="text-bnb-silver/60 mb-6">Invite co-hosts to help manage your properties</p>
            <Button onClick={() => setShowInviteForm(true)} className="btn-primary gap-2" leftIcon={UserPlus}>
              Invite Your First Co-Host
            </Button>
          </div>
        ) : (
          coHosts.map((coHost) => (
            <div
              key={coHost.id}
              className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all cursor-pointer"
              onClick={() => openDetails(coHost)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') openDetails(coHost);
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-bnb-cream">{coHost.name}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                        coHost.status === 'active' || coHost.status === 'accepted'
                          ? 'bg-success/20 text-success'
                          : coHost.status === 'pending'
                            ? 'bg-warning/20 text-brand-accent'
                            : 'bg-gray-500/20 text-gray-400'
                      }`}
                    >
                      {(coHost.status === 'active' || coHost.status === 'accepted') && <CheckCircle size={12} />}
                      {coHost.status === 'pending' && <Clock size={12} />}
                      {coHost.status.charAt(0).toUpperCase() + coHost.status.slice(1)}
                    </span>
                  </div>

                  <p className="text-sm text-bnb-silver/60 mb-3 truncate">{coHost.email}</p>

                  <div className="flex flex-wrap gap-2">
                    {permissionOptions.map((permission) =>
                      coHost.permissions[permission.key] ? (
                        <span
                          key={permission.key}
                          className="px-2 py-1 rounded-lg bg-bnb-accent/10 text-xs font-semibold text-bnb-accent flex items-center gap-1"
                        >
                          <Shield size={12} />
                          {permission.shortLabel}
                        </span>
                      ) : null
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleRemove(coHost);
                  }}
                  className="p-2 text-bnb-silver/40 hover:text-error transition-colors"
                  aria-label={`Remove ${coHost.name}`}
                  disabled={removeMutation.isPending}
                >
                  {removeMutation.isPending ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedCoHost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedCoHost(null)}
            aria-label="Close co-host details"
          />

          <div className="relative bg-bnb-dark border border-white/10 rounded-3xl max-w-2xl w-full p-8 glass-panel">
            <button
              type="button"
              onClick={() => setSelectedCoHost(null)}
              className="absolute top-6 right-6 text-bnb-silver hover:text-bnb-cream"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-bold text-bnb-cream mb-6">Manage Co-Host</h2>

            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-bnb-silver/60 mb-2 uppercase">Name</span>
                  <p className="text-bnb-cream font-semibold">{selectedCoHost.name}</p>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-bnb-silver/60 mb-2 uppercase">Email</span>
                  <p className="text-bnb-cream break-all">{selectedCoHost.email}</p>
                </div>
              </div>

              <fieldset>
                <legend className="block text-sm font-semibold text-bnb-cream mb-3">Permissions</legend>
                <div className="space-y-2">
                  {permissionOptions.map((permission) => (
                    <label
                      key={permission.key}
                      className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-white/5 transition-all"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions[permission.key]}
                        onChange={() => togglePermission(permission.key, setSelectedPermissions)}
                        className="w-4 h-4 rounded border-white/20 cursor-pointer"
                      />
                      <span className="text-sm text-bnb-cream">{permission.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex gap-3 pt-6 border-t border-white/10">
                <Button
                  onClick={() => setSelectedCoHost(null)}
                  className="flex-1 glass-panel border border-white/20 text-bnb-cream hover:bg-white/10"
                  isDisabled={permissionsMutation.isPending}
                >
                  Close
                </Button>
                <Button
                  onClick={handleSavePermissions}
                  className="btn-primary flex-1"
                  isLoading={permissionsMutation.isPending}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
