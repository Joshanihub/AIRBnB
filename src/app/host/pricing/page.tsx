'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/services/api';
import Link from 'next/link';
import {
  DollarSign, TrendingUp, Zap, Save, RefreshCw, CheckCircle,
  AlertCircle, Loader2, Info, ChevronDown, BarChart3, Calendar, Sparkles
} from 'lucide-react';

interface Property {
  id: number;
  name: string;
  price_per_night: number;
  cleaning_fee: number;
  currency: string;
  smart_pricing_enabled: boolean;
  base_price?: number | null;
  min_price?: number | null;
  max_price?: number | null;
}

interface PricingStats {
  avg_booking_value: number;
  total_bookings: number;
  occupancy_rate: number;
  avg_daily_rate: number;
}

function HostPricingContent() {
  const searchParams = useSearchParams();
  const preselectedPropertyId = searchParams?.get('property');

  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [stats, setStats] = useState<PricingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  // AI Smart Pricing States
  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    suggestedPrice: number;
    confidenceScore: number;
    reasoning: string;
    marketDemandLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'PEAK';
  } | null>(null);

  const [form, setForm] = useState({
    price_per_night: 0,
    cleaning_fee: 0,
    currency: 'USD',
    smart_pricing_enabled: false,
    base_price: 0,
    min_price: 0,
    max_price: 0,
  });

  const showToast = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadProperties = useCallback(async () => {
    try {
      const res = await api.get('/host/properties');
      const props = Array.isArray(res.data) ? res.data : [];
      setProperties(props);

      const targetId = preselectedPropertyId ? parseInt(preselectedPropertyId) : props[0]?.id;
      if (targetId) setSelectedPropertyId(targetId);
    } catch {
      showToast('Failed to load properties', false);
    } finally {
      setLoading(false);
    }
  }, [preselectedPropertyId, showToast]);

  const loadPropertyPricing = useCallback(async (propId: number) => {
    setLoading(true);
    try {
      // Get property details
      const propsRes = await api.get('/host/properties');
      const props = Array.isArray(propsRes.data) ? propsRes.data : [];
      const prop = props.find((p: Property) => p.id === propId);

      if (prop) {
        setProperty(prop);
        setForm({
          price_per_night: prop.price_per_night || 0,
          cleaning_fee: prop.cleaning_fee || 0,
          currency: prop.currency || 'USD',
          smart_pricing_enabled: prop.smart_pricing_enabled || false,
          base_price: prop.base_price || prop.price_per_night || 0,
          min_price: prop.min_price || Math.round((prop.price_per_night || 0) * 0.7),
          max_price: prop.max_price || Math.round((prop.price_per_night || 0) * 1.5),
        });
      }

      // Load booking stats for this property
      try {
        const bookingsRes = await api.get(`/host/properties/${propId}/bookings`);
        const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];
        const paidBookings = bookings.filter((b: any) => b.Payment?.status === 'paid' || b.status === 'confirmed' || b.status === 'checked_out');
        const totalRevenue = paidBookings.reduce((s: number, b: any) => s + (b.total_amount || 0), 0);

        setStats({
          avg_booking_value: paidBookings.length > 0 ? Math.round(totalRevenue / paidBookings.length / 100) : 0,
          total_bookings: bookings.length,
          occupancy_rate: bookings.length > 0 ? Math.min(100, Math.round(bookings.length * 5)) : 0,
          avg_daily_rate: prop?.price_per_night || 0,
        });
      } catch {
        setStats(null);
      }
    } catch {
      showToast('Failed to load pricing data', false);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  useEffect(() => {
    if (!selectedPropertyId) return;
    loadPropertyPricing(selectedPropertyId);
  }, [selectedPropertyId, loadPropertyPricing]);

  const handleSave = async () => {
    if (!selectedPropertyId) return;
    setSaving(true);
    try {
      await api.put(`/host/properties/${selectedPropertyId}`, {
        price_per_night: form.price_per_night,
        cleaning_fee: form.cleaning_fee,
        currency: form.currency,
        smart_pricing_enabled: form.smart_pricing_enabled,
        base_price: form.base_price || form.price_per_night,
        min_price: form.min_price,
        max_price: form.max_price,
      });
      showToast('Pricing updated successfully! ✓');
      // Update local property
      setProperties(prev => prev.map(p =>
        p.id === selectedPropertyId
          ? { ...p, price_per_night: form.price_per_night, cleaning_fee: form.cleaning_fee }
          : p
      ));
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save pricing', false);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSuggestion = async () => {
    if (!selectedPropertyId) return;
    setIsGeneratingSuggestion(true);
    setAiSuggestion(null);
    try {
      const res = await api.get(`/host/properties/${selectedPropertyId}/smart-pricing`);
      if (res.data && res.data.data) {
        setAiSuggestion(res.data.data);
      } else {
        showToast('Failed to generate pricing suggestion', false);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error || 'Failed to generate pricing suggestion', false);
    } finally {
      setIsGeneratingSuggestion(false);
    }
  };

  const handleApplySuggestion = () => {
    if (!aiSuggestion) return;
    const suggested = aiSuggestion.suggestedPrice;
    setForm(f => ({
      ...f,
      price_per_night: suggested,
      base_price: suggested,
      min_price: Math.round(suggested * 0.7),
      max_price: Math.round(suggested * 1.5),
    }));
    setAiSuggestion(null);
    showToast('AI suggestion applied! Save changes to persist. ✓');
  };

  const estimatedGuestTotal = form.price_per_night + form.cleaning_fee + 25; // +$25 service fee
  const hostEarning = Math.round(form.price_per_night * 0.97); // ~3% platform fee

  const inputClass = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream outline-none focus:border-bnb-accent/50 transition-colors text-sm";

  if (loading && properties.length === 0) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-bnb-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 md:pt-44 pb-16 px-4 sm:px-6">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-2xl ${toast.ok ? 'bg-success' : 'bg-error'}`}>
          {toast.ok ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-bnb-cream">Pricing Strategy</h1>
            <p className="text-bnb-silver/50 text-sm mt-1">Set rates, fees, and smart pricing for your properties</p>
          </div>
          <div className="flex gap-3">
            <Link href="/host/earnings">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream text-sm font-semibold transition-all">
                <BarChart3 className="w-4 h-4" />
                Earnings
              </button>
            </Link>
            <button
              onClick={handleSave}
              disabled={saving || !selectedPropertyId}
              className="flex items-center gap-2 px-5 py-2.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Property Selector */}
        {properties.length > 1 && (
          <div className="mb-6">
            <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Select Property</label>
            <select
              value={selectedPropertyId || ''}
              onChange={e => setSelectedPropertyId(parseInt(e.target.value))}
              className={inputClass}
            >
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Avg Booking', value: `$${stats.avg_booking_value}`, icon: DollarSign, color: 'text-success' },
              { label: 'Total Bookings', value: stats.total_bookings, icon: Calendar, color: 'text-info' },
              { label: 'Occupancy', value: `${stats.occupancy_rate}%`, icon: BarChart3, color: 'text-bnb-accent' },
              { label: 'Daily Rate', value: `$${stats.avg_daily_rate}`, icon: TrendingUp, color: 'text-bnb-accent' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="glass-panel rounded-2xl p-4 border border-white/5">
                  <div className={`w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center ${s.color} mb-3`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-bnb-silver/50 font-semibold uppercase tracking-widest">{s.label}</p>
                  <p className="text-xl font-bold text-bnb-cream mt-1">{s.value}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Pricing Form */}
          <div className="lg:col-span-2 space-y-5">
            {/* Base Pricing */}
            <div className="glass-panel rounded-2xl p-6 border border-white/5">
              <h2 className="font-bold text-bnb-cream mb-5 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-bnb-accent" />
                Base Pricing
              </h2>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Currency</label>
                  <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className={inputClass}>
                    <option value="USD">USD – US Dollar</option>
                    <option value="KES">KES – Kenyan Shilling</option>
                    <option value="EUR">EUR – Euro</option>
                    <option value="GBP">GBP – British Pound</option>
                    <option value="NGN">NGN – Nigerian Naira</option>
                    <option value="ZAR">ZAR – South African Rand</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Price per Night *</label>
                  <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden focus-within:border-bnb-accent/50 transition-colors">
                    <span className="px-3 text-bnb-silver/50 text-sm font-bold">{form.currency}</span>
                    <input
                      type="number"
                      min="0"
                      value={form.price_per_night || ''}
                      onChange={e => setForm(f => ({ ...f, price_per_night: parseInt(e.target.value) || 0 }))}
                      className="flex-1 py-3 pr-3 bg-transparent text-bnb-cream text-sm outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Cleaning Fee (optional)</label>
                  <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden focus-within:border-bnb-accent/50 transition-colors">
                    <span className="px-3 text-bnb-silver/50 text-sm font-bold">{form.currency}</span>
                    <input
                      type="number"
                      min="0"
                      value={form.cleaning_fee || ''}
                      onChange={e => setForm(f => ({ ...f, cleaning_fee: parseInt(e.target.value) || 0 }))}
                      className="flex-1 py-3 pr-3 bg-transparent text-bnb-cream text-sm outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Smart Pricing */}
            <div className="glass-panel rounded-2xl p-6 border border-white/5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-bnb-cream text-sm">Smart Pricing</h2>
                    <p className="text-bnb-silver/40 text-xs">AI-powered demand-based pricing</p>
                  </div>
                </div>
                <button
                  onClick={() => setForm(f => ({ ...f, smart_pricing_enabled: !f.smart_pricing_enabled }))}
                  className={`relative w-12 h-6 rounded-full transition-colors ${form.smart_pricing_enabled ? 'bg-bnb-accent' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.smart_pricing_enabled ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>

              {form.smart_pricing_enabled && (
                <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div>
                    <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Minimum Price</label>
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden focus-within:border-bnb-accent/50">
                      <span className="px-3 text-bnb-silver/50 text-sm font-bold">{form.currency}</span>
                      <input type="number" min="0" value={form.min_price || ''} onChange={e => setForm(f => ({ ...f, min_price: parseInt(e.target.value) || 0 }))} className="flex-1 py-2.5 pr-3 bg-transparent text-bnb-cream text-sm outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Maximum Price</label>
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden focus-within:border-bnb-accent/50">
                      <span className="px-3 text-bnb-silver/50 text-sm font-bold">{form.currency}</span>
                      <input type="number" min="0" value={form.max_price || ''} onChange={e => setForm(f => ({ ...f, max_price: parseInt(e.target.value) || 0 }))} className="flex-1 py-2.5 pr-3 bg-transparent text-bnb-cream text-sm outline-none" />
                    </div>
                  </div>
                </div>
              )}

              {form.smart_pricing_enabled && (
                <div className="mt-4 p-3 rounded-xl bg-bnb-accent/5 border border-bnb-accent/10">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-bnb-accent flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-bnb-silver/60 leading-relaxed">
                      Smart pricing adjusts your nightly rate based on local demand, seasonality, events, and competitor pricing.
                      Your rate will stay within your set min/max range.
                    </p>
                  </div>
                </div>
              )}

              {/* AI Pricing Assistant Section */}
              <div className="mt-6 pt-6 border-t border-white/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-bnb-cream text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-bnb-accent" />
                      AI Pricing Assistant
                    </h3>
                    <p className="text-xs text-bnb-silver/50 mt-1">
                      Let our AI analyze the market and suggest optimal pricing
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateSuggestion}
                    disabled={isGeneratingSuggestion || !selectedPropertyId}
                    className="px-4 py-2 bg-bnb-accent/10 border border-bnb-accent/20 hover:bg-bnb-accent/20 text-bnb-accent rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isGeneratingSuggestion ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {isGeneratingSuggestion ? 'Analyzing Market...' : 'Generate Suggestion'}
                  </button>
                </div>

                {aiSuggestion && (
                  <div className="mt-5 p-5 rounded-2xl border border-bnb-accent/30 bg-bnb-accent/5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-bnb-silver/50 font-bold uppercase tracking-widest block mb-1">Suggested Base Price</span>
                        <span className="text-2xl font-black text-bnb-accent">{form.currency} {aiSuggestion.suggestedPrice}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-bnb-silver/50 font-bold uppercase tracking-widest block mb-1">Demand Level</span>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider
                          ${aiSuggestion.marketDemandLevel === 'PEAK' ? 'bg-error/20 text-error' :
                            aiSuggestion.marketDemandLevel === 'HIGH' ? 'bg-warning/20 text-warning' :
                            aiSuggestion.marketDemandLevel === 'MEDIUM' ? 'bg-success/20 text-success' :
                            'bg-info/20 text-info'
                          }`}
                        >
                          {aiSuggestion.marketDemandLevel}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-[10px] text-bnb-silver/50 font-bold uppercase tracking-widest block mb-1">AI Reasoning</span>
                      <p className="text-sm text-bnb-cream/80 leading-relaxed italic">"{aiSuggestion.reasoning}"</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-bnb-accent transition-all duration-1000" 
                            style={{ width: `${aiSuggestion.confidenceScore}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-bnb-silver/50 font-bold">{aiSuggestion.confidenceScore}% Confidence</span>
                      </div>
                      <button
                        onClick={handleApplySuggestion}
                        className="px-4 py-1.5 bg-bnb-accent text-white rounded-lg text-xs font-bold hover:bg-bnb-accent/90 transition-colors flex items-center gap-2"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Price Preview */}
          <div className="space-y-5">
            <div className="glass-panel rounded-2xl p-5 border border-white/5">
              <h3 className="font-bold text-bnb-cream text-sm mb-4">Guest Sees (1 night)</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-bnb-silver/60">
                  <span>{form.currency} {form.price_per_night} × 1 night</span>
                  <span className="text-bnb-cream">{form.currency} {form.price_per_night}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Cleaning fee</span>
                  <span className="text-bnb-cream">{form.currency} {form.cleaning_fee}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Service fee</span>
                  <span className="text-bnb-cream">{form.currency} 25</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-3 border-t border-white/5 text-bnb-cream">
                  <span>Total</span>
                  <span className="text-bnb-accent">{form.currency} {estimatedGuestTotal}</span>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-success/20 bg-success/[0.03]">
              <h3 className="font-bold text-bnb-cream text-sm mb-3">You Earn</h3>
              <p className="text-3xl font-bold text-success">{form.currency} {hostEarning}</p>
              <p className="text-xs text-bnb-silver/40 mt-1">Per night after 3% platform fee</p>
            </div>

            {form.price_per_night > 0 && (
              <div className="glass-panel rounded-2xl p-5 border border-white/5">
                <h3 className="font-bold text-bnb-cream text-sm mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-bnb-accent" />
                  Monthly Projection
                </h3>
                <div className="space-y-2 text-xs">
                  {[50, 70, 90].map(occ => (
                    <div key={occ} className="flex justify-between text-bnb-silver/60">
                      <span>{occ}% occupancy</span>
                      <span className="text-bnb-cream font-semibold">
                        {form.currency} {Math.round(hostEarning * 30 * occ / 100).toLocaleString()}/mo
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={saving || !selectedPropertyId}
              className="w-full py-3.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-bnb-accent/90 transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Pricing'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HostPricingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bnb-dark flex items-center justify-center"><Loader2 className="w-8 h-8 text-bnb-accent animate-spin" /></div>}>
      <HostPricingContent />
    </Suspense>
  );
}
