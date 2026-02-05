'use client';

import { useState, useEffect } from 'react';
import { useSuperAdminAuth } from '@/hooks/useSuperAdminAuthSimple';
import api from '@/services/api';
import { 
  Search, 
  Filter, 
  Check, 
  X, 
  AlertTriangle, 
  UserCheck,
  UserX,
  Eye,
  MoreVertical
} from 'lucide-react';

interface Host {
  id: number;
  name: string;
  email: string;
  phone?: string;
  business_name?: string;
  host_approved: boolean;
  host_approved_at?: string;
  is_superhost?: boolean;
  trust_score: number;
  is_verified: boolean;
  created_at: string;
  _count: {
    rooms: number;
    bookings: number;
    reviews: number;
  };
}

interface PaginatedResponse {
  hosts: Host[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function HostManagement() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const [selectedHost, setSelectedHost] = useState<Host | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchHosts();
  }, [currentPage, statusFilter, searchTerm]);

  const fetchHosts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
      });

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await api.get(`/super-admin/hosts?${params}`);
      const data: PaginatedResponse = response.data;
      setHosts(data.hosts);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveHost = async (hostId: number) => {
    try {
      setActionLoading(hostId);
      const response = await api.post(`/super-admin/hosts/${hostId}/approve`);

      await fetchHosts(); // Refresh the list
    } catch (err) {
      console.error('Error approving host:', err);
      alert('Failed to approve host. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectHost = async (hostId: number) => {
    if (!confirm('Are you sure you want to reject this host? This will unpublish all their properties.')) {
      return;
    }

    try {
      setActionLoading(hostId);
      const response = await api.post(`/super-admin/hosts/${hostId}/reject`);

      await fetchHosts(); // Refresh the list
    } catch (err) {
      console.error('Error rejecting host:', err);
      alert('Failed to reject host. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSuspendHost = async (hostId: number) => {
    if (!confirm('Are you sure you want to suspend this host? This will unpublish all their properties.')) {
      return;
    }

    try {
      setActionLoading(hostId);
      const response = await api.post(`/super-admin/hosts/${hostId}/suspend`);

      await fetchHosts(); // Refresh the list
    } catch (err) {
      console.error('Error suspending host:', err);
      alert('Failed to suspend host. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading && hosts.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Host Management</h1>
        <p className="text-gray-400 mt-2">Approve, manage, and monitor all platform hosts</p>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search hosts by name, email, or business..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="all">All Hosts</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending Approval</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
          <p className="font-medium">Error loading hosts</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Hosts Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Host
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Business
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Properties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Trust Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {hosts.map((host) => (
                <tr key={host.id} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-white">{host.name}</div>
                      <div className="text-sm text-gray-400">{host.email}</div>
                      {host.phone && (
                        <div className="text-xs text-gray-500">{host.phone}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      {host.business_name || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {host.host_approved ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Pending
                        </span>
                      )}
                      {host.is_superhost && (
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Superhost
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      <div>{host._count.rooms} properties</div>
                      <div className="text-xs text-gray-500">{host._count.bookings} bookings</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm text-gray-300">{host.trust_score}</div>
                      {host.is_verified && (
                        <Check className="h-4 w-4 text-green-500 ml-2" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {formatDate(host.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {!host.host_approved && (
                        <>
                          <button
                            onClick={() => handleApproveHost(host.id)}
                            disabled={actionLoading === host.id}
                            className="text-green-500 hover:text-green-400 disabled:opacity-50"
                            title="Approve"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleRejectHost(host.id)}
                            disabled={actionLoading === host.id}
                            className="text-red-500 hover:text-red-400 disabled:opacity-50"
                            title="Reject"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {host.host_approved && (
                        <button
                          onClick={() => handleSuspendHost(host.id)}
                          disabled={actionLoading === host.id}
                          className="text-yellow-500 hover:text-yellow-400 disabled:opacity-50"
                          title="Suspend"
                        >
                          <AlertTriangle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedHost(host)}
                        className="text-gray-400 hover:text-white"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="bg-gray-700 px-4 py-3 flex items-center justify-between border-t border-gray-600">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                disabled={currentPage === pagination.pages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-300">
                  Showing <span className="font-medium">{(currentPage - 1) * 20 + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(currentPage * 20, pagination.total)}</span> of{' '}
                  <span className="font-medium">{pagination.total}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-600 bg-gray-800 text-sm font-medium text-gray-300 hover:bg-gray-700 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  {[...Array(pagination.pages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === i + 1
                          ? 'z-10 bg-red-500 border-red-500 text-white'
                          : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                    disabled={currentPage === pagination.pages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-600 bg-gray-800 text-sm font-medium text-gray-300 hover:bg-gray-700 disabled:opacity-50"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Host Details Modal */}
      {selectedHost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-white">Host Details</h2>
                <button
                  onClick={() => setSelectedHost(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Basic Information</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Name:</span>
                      <span className="text-white">{selectedHost.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Email:</span>
                      <span className="text-white">{selectedHost.email}</span>
                    </div>
                    {selectedHost.phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Phone:</span>
                        <span className="text-white">{selectedHost.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-400">Business Information</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Business Name:</span>
                      <span className="text-white">{selectedHost.business_name || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Trust Score:</span>
                      <span className="text-white">{selectedHost.trust_score}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Verified:</span>
                      <span className={selectedHost.is_verified ? 'text-green-500' : 'text-red-500'}>
                        {selectedHost.is_verified ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-400">Statistics</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Properties:</span>
                      <span className="text-white">{selectedHost._count.rooms}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Bookings:</span>
                      <span className="text-white">{selectedHost._count.bookings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Reviews:</span>
                      <span className="text-white">{selectedHost._count.reviews}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-400">Timeline</h3>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Joined:</span>
                      <span className="text-white">{formatDate(selectedHost.created_at)}</span>
                    </div>
                    {selectedHost.host_approved_at && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Approved:</span>
                        <span className="text-white">{formatDate(selectedHost.host_approved_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
