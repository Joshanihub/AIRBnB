"use client";

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { 
  Calendar,
  Users,
  MapPin,
  Home,
  Star,
  Shield,
  CreditCard,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Clock,
  DollarSign,
  FileText,
  Heart,
  Wifi,
  Car,
  Waves as PoolIcon,
  Utensils as KitchenIcon,
  Wind,
  Tv,
  BedDouble,
  Bath,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { designTokens } from '@/tokens/design-tokens';

interface BookingData {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests: {
    adults: number;
    children: number;
    infants: number;
    pets: number;
  };
  totalPrice: number;
  nightlyRate: number;
  cleaningFee: number;
  serviceFee: number;
  taxes: number;
  specialRequests: string;
  paymentMethod: {
    type: 'card' | 'paypal' | 'mpesa';
    details: string;
  };
  cancellationPolicy: string;
  agreeToTerms: boolean;
}

const mockProperty = {
  id: '1',
  title: 'Luxury Beachfront Villa with Private Pool',
  type: 'entire_home',
  location: {
    city: 'Malibu',
    country: 'California, USA'
  },
  images: ['/api/placeholder/800/600', '/api/placeholder/800/601'],
  host: {
    name: 'Sarah Johnson',
    avatar: '/api/placeholder/40/40',
    isSuperhost: true,
    responseRate: 98
  },
  capacity: {
    guests: 8,
    bedrooms: 4,
    beds: 6,
    bathrooms: 3
  },
  amenities: ['wifi', 'pool', 'parking', 'kitchen', 'gym', 'air_conditioning', 'tv', 'workspace'],
  pricing: {
    nightly: 450,
    cleaning: 150,
    serviceFeeRate: 0.15,
    taxRate: 0.08
  },
  stats: {
    rating: 4.9,
    reviews: 127
  },
  policies: {
    cancellation: 'flexible',
    checkIn: '3:00 PM',
    checkOut: '11:00 AM',
    houseRules: [
      'No smoking',
      'No parties',
      'Quiet hours after 10 PM',
      'Pets allowed with fee'
    ]
  }
};

export default function BookingFlowPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingData, setBookingData] = useState<BookingData>({
    propertyId: mockProperty.id,
    checkIn: '',
    checkOut: '',
    guests: {
      adults: 1,
      children: 0,
      infants: 0,
      pets: 0
    },
    totalPrice: 0,
    nightlyRate: mockProperty.pricing.nightly,
    cleaningFee: mockProperty.pricing.cleaning,
    serviceFee: 0,
    taxes: 0,
    specialRequests: '',
    paymentMethod: {
      type: 'card',
      details: ''
    },
    cancellationPolicy: 'flexible',
    agreeToTerms: false
  });

  const confirmationNumber = useMemo(() => {
    return `BNB-2024-CONFIRM`;
  }, []);

  const steps = [
    { id: 1, title: 'Dates & Guests', icon: Calendar },
    { id: 2, title: 'Review Details', icon: FileText },
    { id: 3, title: 'Payment', icon: CreditCard },
    { id: 4, title: 'Confirmation', icon: CheckCircle }
  ];

  const calculateTotalPrice = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    if (nights <= 0) return 0;
    
    const subtotal = (nights * bookingData.nightlyRate) + bookingData.cleaningFee;
    const serviceFee = subtotal * mockProperty.pricing.serviceFeeRate;
    const taxes = subtotal * mockProperty.pricing.taxRate;
    
    return subtotal + serviceFee + taxes;
  };

  const updateBookingData = (field: keyof BookingData, value: any) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return bookingData.checkIn && bookingData.checkOut && 
               new Date(bookingData.checkOut) > new Date(bookingData.checkIn);
      case 2:
        return true; // Always valid, just review
      case 3:
        return bookingData.paymentMethod.details && bookingData.agreeToTerms;
      default:
        return true;
    }
  };

  const amenityIcons: Record<string, React.ReactNode> = {
    wifi: <Wifi className="w-4 h-4" />,
    parking: <Car className="w-4 h-4" />,
    pool: <PoolIcon className="w-4 h-4" />,
    kitchen: <KitchenIcon className="w-4 h-4" />,
    gym: <Wind className="w-4 h-4" />,
    air_conditioning: <Wind className="w-4 h-4" />,
    tv: <Tv className="w-4 h-4" />,
    workspace: <KitchenIcon className="w-4 h-4" />
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Property Info */}
            <div className="lg:col-span-2 space-y-6">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Select Dates & Guests</h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-bnb-silver mb-2">Check-in</label>
                      <Input
                        type="date"
                        value={bookingData.checkIn}
                        onChange={(e) => updateBookingData('checkIn', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-bnb-silver mb-2">Check-out</label>
                      <Input
                        type="date"
                        value={bookingData.checkOut}
                        onChange={(e) => updateBookingData('checkOut', e.target.value)}
                        min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-bnb-silver mb-2">Guests</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-bnb-silver mb-1">Adults</label>
                        <Input
                          type="number"
                          min="1"
                          max={mockProperty.capacity.guests}
                          value={bookingData.guests.adults}
                          onChange={(e) => updateBookingData('guests', {
                            ...bookingData.guests,
                            adults: parseInt(e.target.value) || 1
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-bnb-silver mb-1">Children</label>
                        <Input
                          type="number"
                          min="0"
                          max={mockProperty.capacity.guests - bookingData.guests.adults}
                          value={bookingData.guests.children}
                          onChange={(e) => updateBookingData('guests', {
                            ...bookingData.guests,
                            children: parseInt(e.target.value) || 0
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-bnb-silver mb-1">Infants</label>
                        <Input
                          type="number"
                          min="0"
                          value={bookingData.guests.infants}
                          onChange={(e) => updateBookingData('guests', {
                            ...bookingData.guests,
                            infants: parseInt(e.target.value) || 0
                          })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-bnb-silver mb-1">Pets</label>
                        <Input
                          type="number"
                          min="0"
                          value={bookingData.guests.pets}
                          onChange={(e) => updateBookingData('guests', {
                            ...bookingData.guests,
                            pets: parseInt(e.target.value) || 0
                          })}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-bnb-silver mb-2">Special Requests (Optional)</label>
                    <textarea
                      className="w-full px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent resize-none"
                      rows={3}
                      placeholder="Any special requests or requirements..."
                      value={bookingData.specialRequests}
                      onChange={(e) => updateBookingData('specialRequests', e.target.value)}
                    />
                  </div>
                </div>
              </Card>

              {/* Property Details */}
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Property Details</h3>
                <div className="flex gap-4">
                  <Image
                    src={mockProperty.images[0]}
                    alt={mockProperty.title}
                    width={128}
                    height={128}
                    className="rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-bnb-cream mb-2">{mockProperty.title}</h4>
                    <div className="flex items-center gap-2 text-sm text-bnb-silver mb-2">
                      <MapPin className="w-4 h-4" />
                      <span>{mockProperty.location.city}, {mockProperty.location.country}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-bnb-silver">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{mockProperty.capacity.guests} guests</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BedDouble className="w-4 h-4" />
                        <span>{mockProperty.capacity.bedrooms} bedrooms</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Bath className="w-4 h-4" />
                        <span>{mockProperty.capacity.bathrooms} baths</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Pricing Summary */}
            <div className="space-y-4">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Price Details</h3>
                
                {bookingData.checkIn && bookingData.checkOut && (
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver">
                        ${bookingData.nightlyRate} x {Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights
                      </span>
                      <span className="text-bnb-cream">
                        ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)))}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver">Cleaning fee</span>
                      <span className="text-bnb-cream">${bookingData.cleaningFee}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver">Service fee</span>
                      <span className="text-bnb-cream">
                        ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))) * mockProperty.pricing.serviceFeeRate}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-bnb-silver">Taxes</span>
                      <span className="text-bnb-cream">
                        ${((bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) + bookingData.cleaningFee) * mockProperty.pricing.taxRate).toFixed(2)}
                      </span>
                    </div>
                    <div className="border-t border-bnb-silver/20 pt-3">
                      <div className="flex justify-between font-semibold text-bnb-cream">
                        <span>Total</span>
                        <span>${calculateTotalPrice()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Host Information</h3>
                <div className="flex items-center gap-3 mb-3">
                  <Image
                    src={mockProperty.host.avatar}
                    alt={mockProperty.host.name}
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                  <div>
                    <p className="font-medium text-bnb-cream">{mockProperty.host.name}</p>
                    <p className="text-sm text-bnb-silver">Response rate: {mockProperty.host.responseRate}%</p>
                  </div>
                </div>
                {mockProperty.host.isSuperhost && (
                  <Badge variant="warning" size="sm" className="mb-3">
                    <Shield className="w-3 h-3 mr-1" />
                    Superhost
                  </Badge>
                )}
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-bnb-cream font-medium">{mockProperty.stats.rating}</span>
                  <span className="text-bnb-silver">({mockProperty.stats.reviews} reviews)</span>
                </div>
              </Card>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Booking Summary</h3>
                
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Image
                      src={mockProperty.images[0]}
                      alt={mockProperty.title}
                      width={96}
                      height={96}
                      className="rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-bnb-cream">{mockProperty.title}</h4>
                      <p className="text-sm text-bnb-silver">{mockProperty.location.city}, {mockProperty.location.country}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm text-bnb-cream">{mockProperty.stats.rating}</span>
                        <span className="text-sm text-bnb-silver">({mockProperty.stats.reviews} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-bnb-silver/20">
                    <div>
                      <p className="text-sm text-bnb-silver">Check-in</p>
                      <p className="font-medium text-bnb-cream">
                        {new Date(bookingData.checkIn).toLocaleDateString()} at {mockProperty.policies.checkIn}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-bnb-silver">Check-out</p>
                      <p className="font-medium text-bnb-cream">
                        {new Date(bookingData.checkOut).toLocaleDateString()} at {mockProperty.policies.checkOut}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-bnb-silver/20">
                    <p className="text-sm text-bnb-silver mb-2">Guests</p>
                    <p className="font-medium text-bnb-cream">
                      {bookingData.guests.adults + bookingData.guests.children + bookingData.guests.infants} guests
                      {bookingData.guests.pets > 0 && `, ${bookingData.guests.pets} pets`}
                    </p>
                  </div>

                  {bookingData.specialRequests && (
                    <div className="pt-4 border-t border-bnb-silver/20">
                      <p className="text-sm text-bnb-silver mb-2">Special Requests</p>
                      <p className="text-bnb-cream">{bookingData.specialRequests}</p>
                    </div>
                  )}
                </div>
              </Card>

              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">House Rules</h3>
                <ul className="space-y-2">
                  {mockProperty.policies.houseRules.map((rule, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-bnb-cream">{rule}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Cancellation Policy</h3>
                <div className="bg-bnb-accent/10 border border-bnb-accent/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-bnb-accent" />
                    <span className="font-medium text-bnb-cream capitalize">{mockProperty.policies.cancellation}</span>
                  </div>
                  <p className="text-sm text-bnb-silver">
                    Free cancellation for 24 hours after booking. After that, cancel up to 7 days before check-in and get a 50% refund, minus the service fee.
                  </p>
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Price Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">
                      ${bookingData.nightlyRate} x {Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights
                    </span>
                    <span className="text-bnb-cream">
                      ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)))}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Cleaning fee</span>
                    <span className="text-bnb-cream">${bookingData.cleaningFee}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Service fee</span>
                    <span className="text-bnb-cream">
                      ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) * mockProperty.pricing.serviceFeeRate).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Taxes</span>
                    <span className="text-bnb-cream">
                      ${((bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) + bookingData.cleaningFee) * mockProperty.pricing.taxRate).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-bnb-silver/20 pt-3">
                    <div className="flex justify-between font-semibold text-bnb-cream">
                      <span>Total</span>
                      <span>${calculateTotalPrice()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Payment Information</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-bnb-silver mb-2">Payment Method</label>
                    <div className="grid grid-cols-3 gap-3">
                      <Button
                        variant={bookingData.paymentMethod.type === 'card' ? 'primary' : 'outline'}
                        onClick={() => updateBookingData('paymentMethod', { ...bookingData.paymentMethod, type: 'card' })}
                        className="flex-col gap-2 h-20"
                      >
                        <CreditCard className="w-6 h-6" />
                        <span className="text-xs">Credit Card</span>
                      </Button>
                      <Button
                        variant={bookingData.paymentMethod.type === 'paypal' ? 'primary' : 'outline'}
                        onClick={() => updateBookingData('paymentMethod', { ...bookingData.paymentMethod, type: 'paypal' })}
                        className="flex-col gap-2 h-20"
                      >
                        <DollarSign className="w-6 h-6" />
                        <span className="text-xs">PayPal</span>
                      </Button>
                      <Button
                        variant={bookingData.paymentMethod.type === 'mpesa' ? 'primary' : 'outline'}
                        onClick={() => updateBookingData('paymentMethod', { ...bookingData.paymentMethod, type: 'mpesa' })}
                        className="flex-col gap-2 h-20"
                      >
                        <DollarSign className="w-6 h-6" />
                        <span className="text-xs">M-Pesa</span>
                      </Button>
                    </div>
                  </div>

                  {bookingData.paymentMethod.type === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm text-bnb-silver mb-2">Card Number</label>
                        <Input
                          placeholder="1234 5678 9012 3456"
                          value={bookingData.paymentMethod.details}
                          onChange={(e) => updateBookingData('paymentMethod', { ...bookingData.paymentMethod, details: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-bnb-silver mb-2">Expiry Date</label>
                          <Input placeholder="MM/YY" />
                        </div>
                        <div>
                          <label className="block text-sm text-bnb-silver mb-2">CVV</label>
                          <Input placeholder="123" />
                        </div>
                      </div>
                    </div>
                  )}

                  {bookingData.paymentMethod.type === 'paypal' && (
                    <div className="text-center py-8">
                      <p className="text-bnb-silver mb-4">You will be redirected to PayPal to complete your payment</p>
                      <Button variant="outline" size="lg">
                        Continue to PayPal
                      </Button>
                    </div>
                  )}

                  {bookingData.paymentMethod.type === 'mpesa' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm text-bnb-silver mb-2">M-Pesa Phone Number</label>
                        <Input
                          placeholder="+254 XXX XXX XXX"
                          value={bookingData.paymentMethod.details}
                          onChange={(e) => updateBookingData('paymentMethod', { ...bookingData.paymentMethod, details: e.target.value })}
                        />
                      </div>
                      <div className="bg-bnb-accent/10 border border-bnb-accent/20 rounded-lg p-4">
                        <p className="text-sm text-bnb-cream">
                          You will receive a prompt on your M-Pesa number to complete the payment.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Terms & Conditions</h3>
                <div className="space-y-4">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={bookingData.agreeToTerms}
                      onChange={(e) => updateBookingData('agreeToTerms', e.target.checked)}
                      className="w-4 h-4 text-bnb-accent bg-bnb-glass border-bnb-silver/20 rounded focus:ring-bnb-accent mt-1"
                    />
                    <span className="text-sm text-bnb-cream">
                      I agree to the Mira Terms of Service and Privacy Policy
                    </span>
                  </label>
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-bnb-accent bg-bnb-glass border-bnb-silver/20 rounded focus:ring-bnb-accent mt-1"
                    />
                    <span className="text-sm text-bnb-cream">
                      I understand that this booking is subject to the cancellation policy
                    </span>
                  </label>
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-bnb-accent bg-bnb-glass border-bnb-silver/20 rounded focus:ring-bnb-accent mt-1"
                    />
                    <span className="text-sm text-bnb-cream">
                      I agree to receive booking confirmation and updates via email
                    </span>
                  </label>
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card variant="glass" className="p-6">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Order Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Subtotal</span>
                    <span className="text-bnb-cream">
                      ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))) + bookingData.cleaningFee}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Service fee</span>
                    <span className="text-bnb-cream">
                      ${(bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) * mockProperty.pricing.serviceFeeRate).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-bnb-silver">Taxes</span>
                    <span className="text-bnb-cream">
                      ${((bookingData.nightlyRate * Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24)) + bookingData.cleaningFee) * mockProperty.pricing.taxRate).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-bnb-silver/20 pt-3">
                    <div className="flex justify-between font-semibold text-bnb-cream">
                      <span>Total</span>
                      <span>${calculateTotalPrice()}</span>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  <span className="font-medium text-bnb-cream">Secure Payment</span>
                </div>
                <p className="text-sm text-bnb-silver">
                  Your payment information is encrypted and secure. We never store your card details.
                </p>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto"
            >
              <CheckCircle className="w-10 h-10 text-green-400" />
            </motion.div>
            
            <div>
              <h2 className="text-2xl font-bold text-bnb-cream mb-2">Booking Confirmed!</h2>
              <p className="text-bnb-silver">
                Your reservation has been successfully confirmed. You&apos;ll receive a confirmation email shortly.
              </p>
            </div>

            <Card variant="glass" className="p-6 text-left">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Booking Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-bnb-silver">Confirmation Number</span>
                  <span className="text-bnb-cream font-medium">{confirmationNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver">Property</span>
                  <span className="text-bnb-cream font-medium">{mockProperty.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver">Check-in</span>
                  <span className="text-bnb-cream font-medium">
                    {new Date(bookingData.checkIn).toLocaleDateString()} at {mockProperty.policies.checkIn}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver">Check-out</span>
                  <span className="text-bnb-cream font-medium">
                    {new Date(bookingData.checkOut).toLocaleDateString()} at {mockProperty.policies.checkOut}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver">Total Paid</span>
                  <span className="text-bnb-cream font-medium">${calculateTotalPrice()}</span>
                </div>
              </div>
            </Card>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => window.print()}>
                Print Confirmation
              </Button>
              <Button variant="primary" onClick={() => window.location.href = '/my-bookings'}>
                View My Bookings
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-7xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex items-center">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-colors
                    ${currentStep >= step.id ? 'bg-bnb-accent text-bnb-cream' : 'bg-bnb-glass text-bnb-silver'}
                  `}>
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className={`ml-2 text-sm ${
                    currentStep >= step.id ? 'text-bnb-cream' : 'text-bnb-silver'
                  }`}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.id ? 'bg-bnb-accent' : 'bg-bnb-silver/20'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderStepContent()}
        </motion.div>

        {/* Navigation */}
        {currentStep < 4 && (
          <div className="flex items-center justify-between mt-8">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            <Button
              variant="primary"
              onClick={nextStep}
              disabled={!isStepValid()}
            >
              {currentStep === 3 ? 'Complete Booking' : 'Next'}
              {currentStep < 3 && <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
