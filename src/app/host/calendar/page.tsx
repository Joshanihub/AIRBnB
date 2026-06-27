"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Users,
  Lock,
  Unlock,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Settings,
  Download,
  Filter,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { designTokens } from '@/tokens/design-tokens';

interface CalendarDay {
  date: Date;
  isAvailable: boolean;
  price?: number;
  bookingId?: string;
  guestName?: string;
  minStay?: number;
  notes?: string;
}

// Fetch calendar availability from the backend
async function fetchCalendarData(): Promise<CalendarDay[]> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('supabase_access_token') : null;
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/host/calendar`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) return [];
  const json = await res.json();
  return (json.data || []).map((d: any) => ({ ...d, date: new Date(d.date) }));
}

export default function HostCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  const { data: calendarData = [], isLoading: calendarLoading, error: calendarError } = useQuery({
    queryKey: ['host-calendar'],
    queryFn: fetchCalendarData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getDayData = (date: Date): CalendarDay | undefined => {
    return calendarData.find(day => 
      day.date.toDateString() === date.toDateString()
    );
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days: React.ReactNode[] = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-20" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayData = getDayData(date);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = selectedDate?.toDateString() === date.toDateString();

      days.push(
        <motion.div
          key={day}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSelectedDate(date)}
          className={`
            h-20 p-2 border border-bnb-silver/20 rounded-lg cursor-pointer transition-all
            ${isToday ? 'ring-2 ring-bnb-accent' : ''}
            ${isSelected ? 'bg-bnb-accent/20' : 'bg-bnb-glass'}
            ${dayData?.bookingId ? 'bg-red-900/20' : ''}
            ${dayData?.notes ? 'bg-yellow-900/20' : ''}
            hover:bg-bnb-glass/80
          `}
        >
          <div className="text-center">
            <div className="text-sm font-medium text-bnb-cream">
              {day}
            </div>
            {dayData?.price && (
              <div className="text-xs text-bnb-silver">
                ${dayData.price}
              </div>
            )}
            {dayData?.bookingId && (
              <div className="text-error text-xs truncate">
                {dayData.guestName}
              </div>
            )}
            {dayData?.notes && !dayData.bookingId && (
              <div className="text-brand-accent text-xs truncate">
                {dayData.notes}
              </div>
            )}
          </div>
        </motion.div>
      );
    }

    return days;
  };

  const totalRevenue = calendarData
    .filter(day => day.bookingId)
    .reduce((sum, day) => sum + (day.price || 0), 0);

  const occupancyRate = (calendarData.filter(day => day.bookingId).length / calendarData.length) * 100;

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
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">Calendar</h1>
              <p className="text-bnb-silver">Manage availability and pricing</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button variant="primary" size="sm">
                Smart Pricing
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Occupancy Rate</p>
                  <p className="text-2xl font-bold text-bnb-cream">{occupancyRate.toFixed(1)}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Expected Revenue</p>
                  <p className="text-2xl font-bold text-bnb-cream">${totalRevenue.toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Available Nights</p>
                  <p className="text-2xl font-bold text-bnb-cream">
                    {calendarData.filter(day => day.isAvailable).length}
                  </p>
                </div>
                <Unlock className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Booked Nights</p>
                  <p className="text-2xl font-bold text-bnb-cream">
                    {calendarData.filter(day => day.bookingId).length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="glass" className="p-6">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth('prev')}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-semibold text-bnb-cream">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth('next')}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'month' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('month')}
                >
                  Month
                </Button>
                <Button
                  variant={viewMode === 'week' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('week')}
                >
                  Week
                </Button>
              </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-medium text-bnb-silver py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {renderCalendarDays()}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-bnb-silver/20">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-bnb-glass border border-bnb-silver/20 rounded"></div>
                <span className="text-sm text-bnb-silver">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-900/20 border border-error/20 rounded"></div>
                <span className="text-sm text-bnb-silver">Booked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-900/20 border border-warning/20 rounded"></div>
                <span className="text-sm text-bnb-silver">Blocked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-bnb-accent/20 border border-bnb-accent/20 rounded"></div>
                <span className="text-sm text-bnb-silver">Selected</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Selected Date Details */}
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              
              {(() => {
                const dayData = getDayData(selectedDate);
                if (!dayData) return null;

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-bnb-cream mb-3">Status & Pricing</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-bnb-silver">Status:</span>
                          <Badge variant={dayData.isAvailable ? 'success' : 'error'}>
                            {dayData.isAvailable ? 'Available' : dayData.bookingId ? 'Booked' : 'Blocked'}
                          </Badge>
                        </div>
                        {dayData.price && (
                          <div className="flex items-center justify-between">
                            <span className="text-bnb-silver">Price:</span>
                            <span className="text-bnb-cream font-medium">${dayData.price}</span>
                          </div>
                        )}
                        {dayData.minStay && dayData.minStay > 1 && (
                          <div className="flex items-center justify-between">
                            <span className="text-bnb-silver">Min Stay:</span>
                            <span className="text-bnb-cream">{dayData.minStay} nights</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-bnb-cream mb-3">Actions</h4>
                      <div className="flex gap-2">
                        {dayData.isAvailable ? (
                          <>
                            <Button variant="outline" size="sm">
                              Block Date
                            </Button>
                            <Button variant="primary" size="sm">
                              Set Price
                            </Button>
                          </>
                        ) : dayData.bookingId ? (
                          <Button variant="outline" size="sm">
                            View Booking
                          </Button>
                        ) : (
                          <Button variant="primary" size="sm">
                            Unblock Date
                          </Button>
                        )}
                      </div>
                    </div>

                    {dayData.notes && (
                      <div className="md:col-span-2">
                        <h4 className="font-medium text-bnb-cream mb-2">Notes</h4>
                        <p className="text-bnb-silver">{dayData.notes}</p>
                      </div>
                    )}
                  </div>
                );
              })()}
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
