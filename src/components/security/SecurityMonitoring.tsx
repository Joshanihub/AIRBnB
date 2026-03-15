'use client';

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Camera,
  AlertTriangle,
  CheckCircle,
  Eye,
  Phone,
  MessageSquare,
  Activity,
  Clock,
  MapPin,
  Bell,
  Settings,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import api from '@/services/api';

interface SecurityEvent {
  id: string;
  type: 'motion_detected' | 'door_opened' | 'unauthorized_access' | 'system_alert';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  location: string;
  timestamp: string;
  camera_id?: string;
  resolved: boolean;
  actions_taken: string[];
}

interface CameraFeed {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'offline' | 'recording';
  last_activity: string;
  privacy_mode: boolean;
}

export default function SecurityMonitoring() {
  const { user } = useAuth();
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [cameras, setCameras] = useState<CameraFeed[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    fetchSecurityData();
    const interval = setInterval(fetchSecurityData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const [eventsRes, camerasRes] = await Promise.all([
        api.get('/security/events'),
        api.get('/security/cameras')
      ]);
      
      setEvents(eventsRes.data);
      setCameras(camerasRes.data);
    } catch (error) {
      console.error('Failed to fetch security data:', error);
      // Mock data for demo
      setEvents([
        {
          id: '1',
          type: 'motion_detected',
          severity: 'medium',
          title: 'Motion Detected - Front Entrance',
          description: 'Movement detected at front entrance during non-guest hours.',
          location: 'Front Entrance',
          timestamp: new Date(Date.now() - 300000).toISOString(),
          camera_id: 'cam_001',
          resolved: false,
          actions_taken: ['notification_sent']
        },
        {
          id: '2',
          type: 'door_opened',
          severity: 'low',
          title: 'Door Opened - Back Exit',
          description: 'Back door opened by authorized guest.',
          location: 'Back Exit',
          timestamp: new Date(Date.now() - 600000).toISOString(),
          camera_id: 'cam_002',
          resolved: true,
          actions_taken: ['logged']
        },
        {
          id: '3',
          type: 'system_alert',
          severity: 'high',
          title: 'Camera Offline - Garage',
          description: 'Camera at garage location has gone offline.',
          location: 'Garage',
          timestamp: new Date(Date.now() - 900000).toISOString(),
          resolved: false,
          actions_taken: ['maintenance_alert_sent']
        }
      ]);
      
      setCameras([
        {
          id: 'cam_001',
          name: 'Front Entrance',
          location: 'Front Entrance',
          status: 'online',
          last_activity: new Date().toISOString(),
          privacy_mode: false
        },
        {
          id: 'cam_002',
          name: 'Back Exit',
          location: 'Back Exit',
          status: 'recording',
          last_activity: new Date(Date.now() - 300000).toISOString(),
          privacy_mode: false
        },
        {
          id: 'cam_003',
          name: 'Garage',
          location: 'Garage',
          status: 'offline',
          last_activity: new Date(Date.now() - 3600000).toISOString(),
          privacy_mode: true
        },
        {
          id: 'cam_004',
          name: 'Parking Area',
          location: 'Parking Area',
          status: 'online',
          last_activity: new Date(Date.now() - 180000).toISOString(),
          privacy_mode: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resolveEvent = async (eventId: string) => {
    try {
      await api.patch(`/security/events/${eventId}/resolve`);
      setEvents(prev =>
        prev.map(e => e.id === eventId ? { ...e, resolved: true } : e)
      );
    } catch (error) {
      console.error('Failed to resolve event:', error);
    }
  };

  const toggleCameraPrivacy = async (cameraId: string) => {
    try {
      await api.patch(`/security/cameras/${cameraId}/privacy`);
      setCameras(prev =>
        prev.map(c => c.id === cameraId ? { ...c, privacy_mode: !c.privacy_mode } : c)
      );
    } catch (error) {
      console.error('Failed to toggle camera privacy:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-400';
      case 'recording': return 'text-red-400';
      case 'offline': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const unresolvedCount = events.filter(e => !e.resolved).length;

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
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter">Security Monitoring</h1>
          <p className="text-bnb-silver/60 mt-2">External-only security monitoring with privacy protection</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className={clsx('w-2 h-2 rounded-full', isMonitoring ? 'bg-green-400' : 'bg-red-400')} />
            <span className="text-bnb-silver/60">
              {isMonitoring ? 'Monitoring Active' : 'Monitoring Paused'}
            </span>
          </div>
          <Button
            variant={isMonitoring ? 'glass' : 'primary'}
            size="sm"
            onClick={() => setIsMonitoring(!isMonitoring)}
          >
            {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isMonitoring ? 'Pause' : 'Resume'}
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Camera className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{cameras.length}</p>
              <p className="text-sm text-bnb-silver/60">Total Cameras</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Eye className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {cameras.filter(c => c.status === 'online' || c.status === 'recording').length}
              </p>
              <p className="text-sm text-bnb-silver/60">Online</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{unresolvedCount}</p>
              <p className="text-sm text-bnb-silver/60">Unresolved Events</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {cameras.filter(c => c.privacy_mode).length}
              </p>
              <p className="text-sm text-bnb-silver/60">Privacy Mode</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Security Events */}
        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-bnb-cream">Security Events</h3>
            <Button variant="ghost" size="sm">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            {events.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="w-8 h-8 text-bnb-silver/40 mx-auto mb-2" />
                <p className="text-sm text-bnb-silver/60">No security events</p>
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className={clsx(
                    'p-4 rounded-xl border transition-all',
                    event.resolved ? 'bg-white/5 border-white/10 opacity-60' : 'bg-white/5 border-white/20'
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={clsx(
                          'px-2 py-1 rounded-lg text-xs font-bold border',
                          getSeverityColor(event.severity)
                        )}>
                          {event.severity.toUpperCase()}
                        </span>
                        {!event.resolved && (
                          <div className="w-2 h-2 bg-bnb-accent rounded-full" />
                        )}
                      </div>
                      <h4 className="font-semibold text-bnb-cream mb-1">{event.title}</h4>
                      <p className="text-sm text-bnb-silver/60 mb-2">{event.description}</p>
                      <div className="flex items-center gap-4 text-xs text-bnb-silver/40">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {event.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {!event.resolved && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => resolveEvent(event.id)}
                        >
                          <CheckCircle className="w-3 h-3" />
                          Resolve
                        </Button>
                      )}
                      <Button variant="ghost" size="sm">
                        <Eye className="w-3 h-3" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Camera Feeds */}
        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-bnb-cream">Camera Feeds</h3>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            {cameras.map((camera) => (
              <div
                key={camera.id}
                className={clsx(
                  'p-4 rounded-xl border cursor-pointer transition-all',
                  selectedCamera === camera.id
                    ? 'bg-bnb-accent/10 border-bnb-accent/30'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                )}
                onClick={() => setSelectedCamera(camera.id === selectedCamera ? null : camera.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', camera.privacy_mode ? 'bg-gray-500/10' : 'bg-blue-500/10')}>
                      <Camera className={clsx('w-5 h-5', camera.privacy_mode ? 'text-gray-400' : 'text-blue-400')} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-bnb-cream">{camera.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-bnb-silver/60">
                        <span className={getStatusColor(camera.status)}>
                          {camera.status}
                        </span>
                        <span>•</span>
                        <span>{camera.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {camera.privacy_mode && (
                      <div className="px-2 py-1 bg-gray-500/10 rounded-lg text-xs font-bold text-gray-400">
                        Privacy
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCameraPrivacy(camera.id);
                      }}
                    >
                      <Shield className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                
                {selectedCamera === camera.id && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="aspect-video bg-black/50 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Camera className="w-8 h-8 text-bnb-silver/40 mx-auto mb-2" />
                        <p className="text-xs text-bnb-silver/60">
                          {camera.privacy_mode ? 'Privacy Mode Active' : 'Camera Feed'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-bnb-silver/40">
                      <span>Last activity: {new Date(camera.last_activity).toLocaleString()}</span>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="p-1">
                          <Play className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="p-1">
                          <Bell className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="glass-panel p-6 rounded-2xl border-bnb-accent/20 bg-bnb-accent/5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-bnb-accent" />
          </div>
          <div>
            <h4 className="font-semibold text-bnb-cream mb-2">Privacy-First Security</h4>
            <p className="text-sm text-bnb-silver/60 leading-relaxed">
              Our security system uses external-only cameras to protect your property while respecting guest privacy. 
              No cameras are installed inside rental units. All monitoring is clearly disclosed to guests, 
              and privacy mode can be enabled at any time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
