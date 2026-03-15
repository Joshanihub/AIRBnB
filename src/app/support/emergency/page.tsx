'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { emergencyAPI } from '@/services/platform-api';
import {
  AlertTriangle, ArrowLeft, Phone, MapPin, Clock, Plus, Trash2, 
  Shield, AlertCircle, CheckCircle, Loader2, Share2, Contact
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toast, ToastType } from '@/components/ui/Toast';

export default function EmergencySupportPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [helpline, setHelpline] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);

  const [reportForm, setReportForm] = useState({
    type: 'safety',
    urgency: 'medium',
    location: '',
    description: '',
  });

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    relationship: '',
    isPrimary: false,
  });

  const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({
    message: '', type: 'info', visible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    loadHelpline();
    if (user) {
      loadContacts();
    }
  }, [user]);

  const loadHelpline = async () => {
    try {
      const data = await emergencyAPI.getHelpline();
      setHelpline(data);
    } catch (error) {
      console.error('Failed to load helpline:', error);
    }
  };

  const loadContacts = async () => {
    try {
      const data = await emergencyAPI.getContacts();
      setContacts(data);
    } catch (error) {
      console.error('Failed to load contacts:', error);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login?redirect=/support/emergency');
      return;
    }

    setLoading(true);
    try {
      await emergencyAPI.addContact(contactForm);
      showToast('Emergency contact added successfully', 'success');
      setShowContactForm(false);
      setContactForm({ name: '', phone: '', relationship: '', isPrimary: false });
      loadContacts();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to add contact', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContact = async (contactId: number) => {
    try {
      await emergencyAPI.deleteContact(contactId);
      showToast('Contact removed', 'success');
      loadContacts();
    } catch (error: any) {
      showToast('Failed to remove contact', 'error');
    }
  };

  const handleReportEmergency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login?redirect=/support/emergency');
      return;
    }

    setLoading(true);
    try {
      const result = await emergencyAPI.report({
        type: reportForm.type as any,
        urgency: reportForm.urgency as any,
        location: reportForm.location,
        description: reportForm.description,
      });
      
      showToast(result.message || 'Emergency reported. Help is on the way.', 'success');
      setShowReportForm(false);
      setReportForm({ type: 'safety', urgency: 'medium', location: '', description: '' });
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to submit report', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-black';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6">
      <Toast
        id="emergency-toast"
        isVisible={toast.visible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, visible: false })}
      />

      <div className="max-w-4xl mx-auto">
        <Link href="/support" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to support
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 rounded-3xl bg-red-500/15 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-bnb-cream tracking-tighter mb-4">
            Emergency Support
          </h1>
          <p className="text-xl text-bnb-silver/60 max-w-2xl mx-auto leading-relaxed">
            24/7 emergency assistance. We&apos;re here to help whenever you need us.
          </p>
        </div>

        {/* Critical Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          <button
            onClick={() => setShowReportForm(true)}
            className="glass-panel border border-red-500/30 rounded-2xl p-6 text-left hover:border-red-500 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-500/15 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="font-bold text-bnb-cream text-lg">Report Emergency</h3>
                <p className="text-sm text-bnb-silver/60">Submit an emergency report</p>
              </div>
            </div>
          </button>

          <Link
            href="/aircover"
            className="glass-panel border border-blue-500/30 rounded-2xl p-6 text-left hover:border-blue-500 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-bold text-bnb-cream text-lg">AirCover Protection</h3>
                <p className="text-sm text-bnb-silver/60">View your coverage & file claims</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Helpline Information */}
        {helpline && (
          <section className="glass-panel border border-white/10 rounded-3xl p-8 mb-8">
            <h2 className="text-xl font-bold text-bnb-cream mb-6">24/7 Helpline</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-bnb-silver/60">Global Hotline</p>
                  <p className="text-lg font-bold text-bnb-cream">{helpline.global_hotline}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-bnb-accent" />
                </div>
                <div>
                  <p className="text-sm text-bnb-silver/60">Availability</p>
                  <p className="text-lg font-bold text-bnb-cream">{helpline.available}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-white/5">
              <p className="text-sm text-bnb-silver/60 mb-2">Languages supported:</p>
              <div className="flex flex-wrap gap-2">
                {helpline.languages?.map((lang: string) => (
                  <span key={lang} className="px-3 py-1 bg-white/5 rounded-full text-xs text-bnb-silver">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Emergency Contacts */}
        <section className="glass-panel border border-white/10 rounded-3xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-bnb-cream">Your Emergency Contacts</h2>
            {user && (
              <Button
                onClick={() => setShowContactForm(true)}
                className="bg-bnb-accent text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-1" /> Add Contact
              </Button>
            )}
          </div>

          {!user ? (
            <div className="text-center py-8">
              <Contact className="w-12 h-12 text-bnb-silver/40 mx-auto mb-4" />
              <p className="text-bnb-silver/60 mb-4">Sign in to manage your emergency contacts</p>
              <Button
                onClick={() => router.push('/login?redirect=/support/emergency')}
                className="bg-bnb-accent text-white px-6 py-2 rounded-xl"
              >
                Sign In
              </Button>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-bnb-silver/60">No emergency contacts added yet</p>
              <p className="text-sm text-bnb-silver/40 mt-1">Add someone who can be notified in case of emergency</p>
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-bnb-accent/15 flex items-center justify-center">
                      <Contact className="w-5 h-5 text-bnb-accent" />
                    </div>
                    <div>
                      <p className="font-bold text-bnb-cream">{contact.name}</p>
                      <p className="text-sm text-bnb-silver/60">{contact.phone} • {contact.relationship}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {contact.is_primary && (
                      <span className="px-2 py-1 bg-green-500/15 text-green-400 text-xs rounded-full">Primary</span>
                    )}
                    <button
                      onClick={() => handleDeleteContact(contact.id)}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add Contact Form Modal */}
        {showContactForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glass-panel border border-white/10 rounded-3xl p-8 w-full max-w-md">
              <h2 className="text-xl font-bold text-bnb-cream mb-6">Add Emergency Contact</h2>
              <form onSubmit={handleAddContact} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Name</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Phone</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Relationship</label>
                  <select
                    value={contactForm.relationship}
                    onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                    required
                  >
                    <option value="">Select...</option>
                    <option value="spouse">Spouse</option>
                    <option value="parent">Parent</option>
                    <option value="sibling">Sibling</option>
                    <option value="child">Child</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isPrimary"
                    checked={contactForm.isPrimary}
                    onChange={(e) => setContactForm({ ...contactForm, isPrimary: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isPrimary" className="text-sm text-bnb-silver">Set as primary contact</label>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1 py-3 border border-white/10 text-bnb-silver rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-bnb-accent text-white rounded-xl font-bold"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Add Contact'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Report Emergency Form Modal */}
        {showReportForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glass-panel border border-white/10 rounded-3xl p-8 w-full max-w-md">
              <h2 className="text-xl font-bold text-bnb-cream mb-2">Report Emergency</h2>
              <p className="text-sm text-bnb-silver/60 mb-6">Our team will respond immediately to critical situations.</p>
              <form onSubmit={handleReportEmergency} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Type</label>
                  <select
                    value={reportForm.type}
                    onChange={(e) => setReportForm({ ...reportForm, type: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                  >
                    <option value="safety">Safety Concern</option>
                    <option value="medical">Medical Emergency</option>
                    <option value="security">Security Issue</option>
                    <option value="property">Property Damage</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Urgency</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['low', 'medium', 'high', 'critical'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setReportForm({ ...reportForm, urgency: level })}
                        className={`py-2 px-3 rounded-xl text-xs font-bold uppercase transition-all ${
                          reportForm.urgency === level
                            ? getUrgencyColor(level)
                            : 'bg-white/5 text-bnb-silver hover:bg-white/10'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    value={reportForm.location}
                    onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                    placeholder="Current address or area"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">Description</label>
                  <textarea
                    value={reportForm.description}
                    onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none min-h-[100px]"
                    placeholder="Describe the situation..."
                    required
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    onClick={() => setShowReportForm(false)}
                    className="flex-1 py-3 border border-white/10 text-bnb-silver rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Submit Report'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}