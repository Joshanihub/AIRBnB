"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users,
  Search,
  Filter,
  Download,
  UserPlus,
  UserMinus,
  Ban,
  Shield,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Archive,
  Flag,
  RefreshCw,
  ChevronDown,
  UserCheck,
  UserX,
  Crown,
  Hotel,
  MessageSquare,
  CreditCard,
  TrendingUp,
  Activity,
  Settings,
  Bell,
  Lock,
  Unlock,
  Award,
  Target,
  Zap,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { designTokens } from '@/tokens/design-tokens';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string;
  phone: string;
  role: 'guest' | 'host' | 'admin' | 'super_admin';
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  verificationStatus: 'verified' | 'unverified' | 'pending';
  joinDate: Date;
  lastLogin: Date;
  location: {
    city: string;
    country: string;
    coordinates?: { lat: number; lng: number };
  };
  stats: {
    totalBookings: number;
    totalSpent: number;
    totalProperties: number;
    totalReviews: number;
    averageRating: number;
    responseRate: number;
  };
  subscription?: {
    plan: string;
    status: 'active' | 'cancelled' | 'expired';
    renewalDate: Date;
  };
  flags: {
    isFlagged: boolean;
    flagReason?: string;
    warnings: number;
  };
  preferences: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    marketingEmails: boolean;
  };
}

const mockUsers: User[] = [
  {
    id: '1',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    avatar: '/api/placeholder/40/40',
    phone: '+1 555-0123',
    role: 'guest',
    status: 'active',
    verificationStatus: 'verified',
    joinDate: new Date('2024-01-15'),
    lastLogin: new Date('2024-02-20'),
    location: {
      city: 'New York',
      country: 'USA'
    },
    stats: {
      totalBookings: 12,
      totalSpent: 3450,
      totalProperties: 0,
      totalReviews: 8,
      averageRating: 4.7,
      responseRate: 95
    },
    flags: {
      isFlagged: false,
      warnings: 0
    },
    preferences: {
      emailNotifications: true,
      smsNotifications: true,
      marketingEmails: false
    }
  },
  {
    id: '2',
    email: 'sarah.johnson@example.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    avatar: '/api/placeholder/40/41',
    phone: '+1 555-0124',
    role: 'host',
    status: 'active',
    verificationStatus: 'verified',
    joinDate: new Date('2023-12-01'),
    lastLogin: new Date('2024-02-19'),
    location: {
      city: 'Malibu',
      country: 'USA'
    },
    stats: {
      totalBookings: 0,
      totalSpent: 0,
      totalProperties: 3,
      totalReviews: 45,
      averageRating: 4.9,
      responseRate: 98
    },
    subscription: {
      plan: 'Professional',
      status: 'active',
      renewalDate: new Date('2024-03-01')
    },
    flags: {
      isFlagged: false,
      warnings: 0
    },
    preferences: {
      emailNotifications: true,
      smsNotifications: true,
      marketingEmails: true
    }
  },
  {
    id: '3',
    email: 'mike.chen@example.com',
    firstName: 'Mike',
    lastName: 'Chen',
    avatar: '/api/placeholder/40/42',
    phone: '+1 555-0125',
    role: 'guest',
    status: 'suspended',
    verificationStatus: 'verified',
    joinDate: new Date('2024-02-01'),
    lastLogin: new Date('2024-02-18'),
    location: {
      city: 'Los Angeles',
      country: 'USA'
    },
    stats: {
      totalBookings: 5,
      totalSpent: 1200,
      totalProperties: 0,
      totalReviews: 3,
      averageRating: 4.2,
      responseRate: 85
    },
    flags: {
      isFlagged: true,
      flagReason: 'Multiple booking cancellations',
      warnings: 2
    },
    preferences: {
      emailNotifications: true,
      smsNotifications: false,
      marketingEmails: true
    }
  }
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [filteredUsers, setFilteredUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedVerification, setSelectedVerification] = useState<string>('all');
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'joinDate' | 'lastLogin' | 'bookings' | 'revenue'>('joinDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filterUsers = React.useCallback(() => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Role filter
    if (selectedRole !== 'all') {
      filtered = filtered.filter(user => user.role === selectedRole);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(user => user.status === selectedStatus);
    }

    // Verification filter
    if (selectedVerification !== 'all') {
      filtered = filtered.filter(user => user.verificationStatus === selectedVerification);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          break;
        case 'joinDate':
          comparison = a.joinDate.getTime() - b.joinDate.getTime();
          break;
        case 'lastLogin':
          comparison = a.lastLogin.getTime() - b.lastLogin.getTime();
          break;
        case 'bookings':
          comparison = a.stats.totalBookings - b.stats.totalBookings;
          break;
        case 'revenue':
          comparison = a.stats.totalSpent - b.stats.totalSpent;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredUsers(filtered);
  }, [users, searchTerm, selectedRole, selectedStatus, selectedVerification, sortBy, sortOrder]);

  const handleUserAction = (action: string, user: User) => {
    setSelectedUser(user);
    switch (action) {
      case 'view':
        setShowUserModal(true);
        break;
      case 'suspend':
        setShowSuspendModal(true);
        break;
      case 'delete':
        setShowDeleteModal(true);
        break;
      case 'verify':
        setUsers(prev => prev.map(u => 
          u.id === user.id ? { ...u, verificationStatus: 'verified' } : u
        ));
        break;
    }
  };

  const confirmSuspend = () => {
    if (selectedUser) {
      setUsers(prev => prev.map(user => 
        user.id === selectedUser.id ? { ...user, status: 'suspended' } : user
      ));
      setShowSuspendModal(false);
      setSelectedUser(null);
    }
  };

  const confirmDelete = () => {
    if (selectedUser) {
      setUsers(prev => prev.filter(user => user.id !== selectedUser.id));
      setShowDeleteModal(false);
      setSelectedUser(null);
    }
  };

  const roleIcons = {
    guest: <Users className="w-4 h-4" />,
    host: <Hotel className="w-4 h-4" />,
    admin: <Shield className="w-4 h-4" />,
    super_admin: <Crown className="w-4 h-4" />
  };

  const statusColors = {
    active: 'success',
    inactive: 'warning',
    suspended: 'error',
    pending: 'info'
  } as const;

  const verificationColors = {
    verified: 'success',
    unverified: 'error',
    pending: 'warning'
  } as const;

  const roleColors = {
    guest: 'secondary',
    host: 'primary',
    admin: 'warning',
    super_admin: 'error'
  } as const;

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
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">User Management</h1>
              <p className="text-bnb-silver">Manage users, roles, and permissions</p>
            </div>
            
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <UserPlus className="w-4 h-4 mr-2" />
                Add User
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card variant="glass" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={Search}
                />
              </div>
              
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
              >
                <option value="all">All Roles</option>
                <option value="guest">Guest</option>
                <option value="host">Host</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
              
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
                <option value="pending">Pending</option>
              </select>
              
              <select
                value={selectedVerification}
                onChange={(e) => setSelectedVerification(e.target.value)}
                className="px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
                <option value="pending">Pending</option>
              </select>
              
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="flex-1 px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
                >
                  <option value="joinDate">Join Date</option>
                  <option value="name">Name</option>
                  <option value="lastLogin">Last Login</option>
                  <option value="bookings">Bookings</option>
                  <option value="revenue">Revenue</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  <ChevronDown className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Users Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card variant="glass" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-bnb-glass/50 border-b border-bnb-silver/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Verification
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Stats
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-bnb-silver uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bnb-silver/10">
                  {filteredUsers.map((user, index) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="hover:bg-bnb-glass/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={user.avatar}
                            alt={`${user.firstName} ${user.lastName}`}
                            size="md"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-bnb-cream">
                                {user.firstName} {user.lastName}
                              </p>
                              {user.flags.isFlagged && (
                                <Flag className="w-4 h-4 text-red-400" />
                              )}
                            </div>
                            <p className="text-sm text-bnb-silver">{user.email}</p>
                            <div className="flex items-center gap-2 text-xs text-bnb-silver">
                              <MapPin className="w-3 h-3" />
                              <span>{user.location.city}, {user.location.country}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {roleIcons[user.role]}
                          <Badge variant={roleColors[user.role]} size="sm">
                            {user.role.replace('_', ' ')}
                          </Badge>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <Badge variant={statusColors[user.status]} size="sm">
                          {user.status}
                        </Badge>
                      </td>
                      
                      <td className="px-6 py-4">
                        <Badge variant={verificationColors[user.verificationStatus]} size="sm">
                          {user.verificationStatus}
                        </Badge>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          {user.role === 'host' ? (
                            <div>
                              <p className="text-bnb-cream">{user.stats.totalProperties} properties</p>
                              <p className="text-bnb-silver">{user.stats.averageRating} ⭐</p>
                            </div>
                          ) : (
                            <div>
                              <p className="text-bnb-cream">{user.stats.totalBookings} bookings</p>
                              <p className="text-bnb-silver">${user.stats.totalSpent}</p>
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-bnb-cream">
                            {user.joinDate.toLocaleDateString()}
                          </p>
                          <p className="text-bnb-silver">
                            Last: {user.lastLogin.toLocaleDateString()}
                          </p>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUserAction('view', user)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUserAction('suspend', user)}
                            disabled={user.status === 'suspended'}
                          >
                            {user.status === 'suspended' ? (
                              <Unlock className="w-4 h-4" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUserAction('delete', user)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

        {/* User Details Modal */}
        <Modal
          isOpen={showUserModal}
          onClose={() => setShowUserModal(false)}
          title="User Details"
          size="lg"
        >
          {selectedUser && (
            <div className="p-6">
              <div className="flex items-start gap-6 mb-6">
                <Avatar
                  src={selectedUser.avatar}
                  alt={`${selectedUser.firstName} ${selectedUser.lastName}`}
                  size="lg"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-bnb-cream mb-2">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <div className="flex items-center gap-3 mb-3">
                    <Badge variant={roleColors[selectedUser.role]}>
                      {selectedUser.role.replace('_', ' ')}
                    </Badge>
                    <Badge variant={statusColors[selectedUser.status]}>
                      {selectedUser.status}
                    </Badge>
                    <Badge variant={verificationColors[selectedUser.verificationStatus]}>
                      {selectedUser.verificationStatus}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-bnb-silver">Email</p>
                      <p className="text-bnb-cream">{selectedUser.email}</p>
                    </div>
                    <div>
                      <p className="text-bnb-silver">Phone</p>
                      <p className="text-bnb-cream">{selectedUser.phone}</p>
                    </div>
                    <div>
                      <p className="text-bnb-silver">Location</p>
                      <p className="text-bnb-cream">
                        {selectedUser.location.city}, {selectedUser.location.country}
                      </p>
                    </div>
                    <div>
                      <p className="text-bnb-silver">Join Date</p>
                      <p className="text-bnb-cream">
                        {selectedUser.joinDate.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-bnb-cream mb-3">Statistics</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Total Bookings</span>
                      <span className="text-bnb-cream">{selectedUser.stats.totalBookings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Total Spent</span>
                      <span className="text-bnb-cream">${selectedUser.stats.totalSpent}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Properties</span>
                      <span className="text-bnb-cream">{selectedUser.stats.totalProperties}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Average Rating</span>
                      <span className="text-bnb-cream">{selectedUser.stats.averageRating}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-bnb-cream mb-3">Flags & Warnings</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Flagged</span>
                      <Badge variant={selectedUser.flags.isFlagged ? 'error' : 'success'}>
                        {selectedUser.flags.isFlagged ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                    {selectedUser.flags.flagReason && (
                      <div>
                        <span className="text-bnb-silver">Reason</span>
                        <p className="text-bnb-cream text-sm">{selectedUser.flags.flagReason}</p>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-bnb-silver">Warnings</span>
                      <span className="text-bnb-cream">{selectedUser.flags.warnings}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Suspend Modal */}
        <Modal
          isOpen={showSuspendModal}
          onClose={() => setShowSuspendModal(false)}
          title="Suspend User"
          size="md"
        >
          {selectedUser && (
            <div className="p-6">
              <p className="text-bnb-cream mb-4">
                Are you sure you want to suspend {selectedUser.firstName} {selectedUser.lastName}?
              </p>
              <p className="text-bnb-silver mb-6">
                This will prevent the user from accessing their account and making bookings.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowSuspendModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={confirmSuspend}
                >
                  Suspend User
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete User"
          size="md"
        >
          {selectedUser && (
            <div className="p-6">
              <p className="text-bnb-cream mb-4">
                Are you sure you want to delete {selectedUser.firstName} {selectedUser.lastName}?
              </p>
              <p className="text-bnb-silver mb-6">
                This action cannot be undone and will permanently remove all user data.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={confirmDelete}
                >
                  Delete User
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}
