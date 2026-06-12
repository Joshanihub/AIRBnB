'use client';

import { useAuth } from '@/hooks/useUnifiedAuth';
import Link from 'next/link';
import { Shield, HeadsetIcon, CheckCircle, AlertTriangle, Lock, HelpCircle, FileText, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function YourServicePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Your Service</h1>
        <p className="text-lg text-bnb-silver/80">
          Support, safety, and services available to you
        </p>
      </div>

      {/* Quick Actions Grid */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Support & Help */}
          <Link href="/support" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <HeadsetIcon size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">24/7 Support</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Get help from our support team anytime
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Contact Support
              </span>
            </div>
          </Link>

          {/* Identity Verification */}
          <Link href="/profile/verify" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <CheckCircle size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Verification</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Complete identity verification for trust
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Verify Identity
              </span>
            </div>
          </Link>

          {/* Safety Resources */}
          <Link href="/security" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Shield size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Safety</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Learn about safety features and best practices
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Safety Tips
              </span>
            </div>
          </Link>

          {/* Account Settings */}
          <Link href="/profile" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Lock size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Account Settings</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Manage your profile and privacy preferences
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Update Settings
              </span>
            </div>
          </Link>

          {/* Notifications */}
          <Link href="/notifications" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <AlertTriangle size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Notifications</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Manage notification preferences
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Manage Alerts
              </span>
            </div>
          </Link>

          {/* Help Center */}
          <div className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <HelpCircle size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Help Center</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Browse FAQs and knowledge articles
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Browse Help
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Safety Section */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Trust & Safety</h2>
          <div className="space-y-4">
            {[
              {
                title: 'Secure Payments',
                description: 'All transactions are encrypted and processed securely through trusted payment providers'
              },
              {
                title: 'Host Verification',
                description: 'All hosts are verified and reviewed by our community before accepting bookings'
              },
              {
                title: 'Guest Protection',
                description: 'Your personal information is protected by our privacy policy and industry standards'
              },
              {
                title: 'Damage Protection',
                description: 'Protection against damages up to $3,000 for eligible bookings'
              },
              {
                title: 'Cancellation Policy',
                description: 'Clear and fair cancellation policies to protect both guests and hosts'
              },
              {
                title: 'Anti-Discrimination',
                description: 'We are committed to equality and fair treatment for all users'
              }
            ].map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-bnb-cream">{item.title}</h3>
                  <p className="text-sm text-bnb-silver/70 mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Methods */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel rounded-2xl p-6 border border-white/10 text-center">
            <Phone className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
            <h3 className="font-bold text-bnb-cream mb-2">Call Us</h3>
            <p className="text-sm text-bnb-silver/70 mb-4">
              Available 24/7 for urgent support
            </p>
            <p className="text-bnb-cream font-semibold">1-800-AIRBNB-1</p>
          </div>

          <div className="glass-panel rounded-2xl p-6 border border-white/10 text-center">
            <Mail className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
            <h3 className="font-bold text-bnb-cream mb-2">Email Support</h3>
            <p className="text-sm text-bnb-silver/70 mb-4">
              Response within 24 hours
            </p>
            <p className="text-bnb-cream font-semibold">support@airbnb.com</p>
          </div>

          <Link href="/support" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all text-center h-full group-hover:scale-105">
              <HeadsetIcon className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
              <h3 className="font-bold text-bnb-cream mb-2">Chat Support</h3>
              <p className="text-sm text-bnb-silver/70 mb-4">
                Live chat with our support team
              </p>
              <p className="text-bnb-accent font-semibold">Open Chat</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Legal & Policies */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Legal & Policies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: 'Terms of Service', icon: FileText },
              { title: 'Privacy Policy', icon: Lock },
              { title: 'Accessibility Statement', icon: CheckCircle },
              { title: 'Anti-Discrimination Policy', icon: Shield }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link key={idx} href="/legal/terms" className="group">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-bnb-accent/30 transition-all flex items-center gap-3 group-hover:bg-white/10">
                    <Icon className="w-5 h-5 text-bnb-accent flex-shrink-0" />
                    <span className="font-semibold text-bnb-cream group-hover:text-bnb-accent transition-colors">{item.title}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Have a Question?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Our support team is here to help. Contact us anytime.
          </p>
          <Link href="/support">
            <Button className="btn-primary gap-2">
              <HeadsetIcon size={16} />
              Contact Our Support Team
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
