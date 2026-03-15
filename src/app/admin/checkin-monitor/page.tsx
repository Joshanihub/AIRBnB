'use client';

import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Phone,
  MessageSquare,
  Camera,
  ShieldCheck,
  Users,
  Calendar,
  Search,
  Filter,
  Bell,
  Eye,
  MapPin,
  CreditCard,
  Activity,
  Smartphone,
  Mail,
  Home
} from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import api from '@/services/api';

interface CheckInEvent {
  id: number;
  booking_id: number;
  guest_name: string;
  room_name: string;
  property_address: string;
  scheduled_time: string;
  actual_time?: string;
  status: 'pending' | 'completed' | 'failed' | 'overdue';
  detection_method?: 'phone_call' | 'sms' | 'app' | 'camera' | 'manual';
  payment_status: 'pending' | 'paid' | 'failed';
  guest_phone: string;
  guest_email: string;
  notes?: string;
  alerts?: SecurityAlert[];
}

interface SecurityAlert {
  id: number;
  type: 'unusual_activity' | 'camera_motion' | 'noise_complaint' | 'access_attempt';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
  resolved: boolean;
}

export default function CheckInMonitorPage() {
  const { user } = useAuth();
  const { hasFeature } = useSubscription();
  const [events, setEvents] = useState<CheckInEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CheckInEvent | null>(null);

  useEffect(() => {
    fetchCheckInEvents();
    const interval = setInterval(fetchCheckInEvents, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchCheckInEvents = async () => {
    try {
      const response = await api.get('/admin/checkin-events');
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch check-in events:', error);
      // Mock data for demo
      setEvents([
        {
          id: 1,
          booking_id: 101,
          guest_name: 'John Doe',
          room_name: 'Ocean Villa Suite',
          property_address: '123 Beach Road, Mombasa',
          scheduled_time: '2024-01-15T14:00:00Z',
          status: 'pending',
          payment_status: 'paid',
          guest_phone: '+254712345678',
          guest_email: 'john@example.com',
          alerts: []
        },
        {
          id: 2,
          booking_id: 102,
          guest_name: 'Jane Smith',
          room_name: 'Mountain Retreat',
          property_address: '456 Highland Ave, Nairobi',
          scheduled_time: '2024-01-15T16:00:00Z',
          actual_time: '2024-01-15T15:45:00Z',
          status: 'completed',
          detection_method: 'phone_call',
          payment_status: 'paid',
          guest_phone: '+254723456789',
          guest_email: 'jane@example.com',
          alerts: []
        },
        {
          id: 3,
          booking_id: 103,
          guest_name: 'Mike Johnson',
          room_name: 'City Apartment',
          property_address: '789 Urban St, Nairobi',
          scheduled_time: '2024-01-14T12:00:00Z',
          status: 'overdue',
          payment_status: 'pending',
          guest_phone: '+254734567890',
          guest_email: 'mike@example.com',
          alerts: [
            {
              id: 1,
              type: 'unusual_activity',
              severity: 'medium',
              message: 'Multiple failed access attempts detected',
              timestamp: '2024-01-14T13:30:00Z',
              resolved: false
            }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerCheckIn = async (eventId: number, method: string) => {
    try {
      await api.post(`/admin/checkin-events/${eventId}/trigger`, { method });
      fetchCheckInEvents();
    } catch (error) {
      console.error('Failed to trigger check-in:', error);
    }
  };

  const handleManualConfirm = async (eventId: number) => {
    try {
      await api.post(`/admin/checkin-events/${eventId}/manual-confirm`);
      fetchCheckInEvents();
    } catch (error) {
      console.error('Failed to confirm check-in:', error);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesFilter = filter === 'all' || event.status === filter;
    const matchesSearch = searchQuery === '' || 
      event.guest_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.room_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-400/10';
      case 'pending': return 'text-yellow-400 bg-yellow-400/10';
      case 'failed': return 'text-red-400 bg-red-400/10';
      case 'overdue': return 'text-orange-400 bg-orange-400/10';
      default: return 'text-bnb-silver bg-bnb-silver/10';
    }
  };

  const getDetectionIcon = (method?: string) => {
    switch (method) {
      case 'phone_call': return <Phone className="w-4 h-4" />;
      case 'sms': return <Smartphone className="w-4 h-4" />;
      case 'app': return <MessageSquare className="w-4 h-4" />;
      case 'camera': return <Camera className="w-4 h-4" />;
      case 'manual': return <Users className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter">Check-in/Check-out Monitor</h1>
          <p className="text-bnb-silver/60 mt-2">Real-time monitoring of guest arrivals and departures</p>
        </div>
        
        <div className="flex gap-4">
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notification Settings
          </Button>
          <Button variant="ghost" size="sm" className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Security Protocols
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-400/10 flex items-center justify-center text-yellow-400">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {events.filter(e => e.status === 'pending').length}
              </p>
              <p className="text-sm text-bnb-silver/60">Pending Check-ins</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-400/10 flex items-center justify-center text-green-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {events.filter(e => e.status === 'completed').length}
              </p>
              <p className="text-sm text-bnb-silver/60">Completed Today</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-400/10 flex items-center justify-center text-orange-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {events.filter(e => e.status === 'overdue').length}
              </p>
              <p className="text-sm text-bnb-silver/60">Overdue</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-400/10 flex items-center justify-center text-red-400">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {events.filter(e => e.payment_status === 'pending').length}
              </p>
              <p className="text-sm text-bnb-silver/60">Payment Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by guest name or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={Search}
          />
        </div>
        
        <div className="flex gap-2">
          {(['all', 'pending', 'completed', 'failed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={clsx(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                filter === status
                  ? "bg-bnb-accent text-bnb-cream"
                  : "bg-white/5 text-bnb-silver hover:bg-white/10"
              )}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {filteredEvents.map((event) => (
          <div key={event.id} className="glass-panel p-6 rounded-2xl border-white/5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-lg font-bold text-bnb-cream">{event.guest_name}</h3>
                  <span className={clsx("px-3 py-1 rounded-lg text-xs font-bold", getStatusColor(event.status))}>
                    {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                  </span>
                  {event.detection_method && (
                    <div className="flex items-center gap-1 text-bnb-silver/60">
                      {getDetectionIcon(event.detection_method)}
                      <span className="text-xs capitalize">{event.detection_method.replace('_', ' ')}</span>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-bnb-silver/60">
                    <Home className="w-4 h-4" />
                    <span>{event.room_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-bnb-silver/60">
                    <MapPin className="w-4 h-4" />
                    <span>{event.property_address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-bnb-silver/60">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Scheduled: {new Date(event.scheduled_time).toLocaleString()}
                      {event.actual_time && (
                        <> | Actual: {new Date(event.actual_time).toLocaleString()}</>
                      )}
                    </span>
                  </div>
                </div>

                {/* Security Alerts */}
                {event.alerts && event.alerts.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {event.alerts.map((alert) => (
                      <div key={alert.id} className={clsx(
                        "p-3 rounded-lg border flex items-center gap-3",
                        alert.severity === 'high' ? 'bg-red-500/10 border-red-500/20' :
                        alert.severity === 'medium' ? 'bg-orange-500/10 border-orange-500/20' :
                        'bg-yellow-500/10 border-yellow-500/20'
                      )}>
                        <AlertCircle className={clsx(
                          "w-4 h-4",
                          alert.severity === 'high' ? 'text-red-400' :
                          alert.severity === 'medium' ? 'text-orange-400' :
                          'text-yellow-400'
                        )} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-bnb-cream">{alert.message}</p>
                          <p className="text-xs text-bnb-silver/60">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                        {!alert.resolved && (
                          <Button variant="ghost" size="sm">Resolve</Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-4">
                <div className="text-right mb-2">
                  <p className="text-sm text-bnb-silver/60">Payment Status</p>
                  <span className={clsx(
                    "inline-flex items-center gap-1 text-xs font-bold",
                    event.payment_status === 'paid' ? 'text-green-400' :
                    event.payment_status === 'failed' ? 'text-red-400' :
                    'text-yellow-400'
                  )}>
                    {event.payment_status === 'paid' && <CreditCard className="w-3 h-3" />}
                    {event.payment_status === 'failed' && <XCircle className="w-3 h-3" />}
                    {event.payment_status === 'pending' && <Clock className="w-3 h-3" />}
                    {event.payment_status.toUpperCase()}
                  </span>
                </div>

                {event.status === 'pending' && (
                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleTriggerCheckIn(event.id, 'phone_call')}
                      className="flex items-center gap-2"
                    >
                      <Phone className="w-3 h-3" />
                      Call Guest
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleTriggerCheckIn(event.id, 'sms')}
                      className="flex items-center gap-2"
                    >
                      <Smartphone className="w-3 h-3" />
                      Send SMS
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleManualConfirm(event.id)}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Manual Confirm
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Guest Contact Info */}
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-bnb-silver/60">
                <Phone className="w-4 h-4" />
                <span>{event.guest_phone}</span>
              </div>
              <div className="flex items-center gap-2 text-bnb-silver/60">
                <Mail className="w-4 h-4" />
                <span>{event.guest_email}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-bnb-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Eye className="w-10 h-10 text-bnb-accent" />
          </div>
          <h3 className="text-xl font-bold text-bnb-cream mb-2">No check-in events found</h3>
          <p className="text-bnb-silver/60">Try adjusting your filters or search query</p>
        </div>
      )}
    </div>
  );
}
