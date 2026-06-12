'use client';

import Link from 'next/link';
import { Shield, AlertCircle, Lock, Eye, Trash2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function SafetySecurityPage() {
  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Safety & Security</h1>
        <p className="text-lg text-bnb-silver/80">
          How we protect you and your information
        </p>
      </div>

      {/* Key Features */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              icon: Shield,
              title: 'Verified Users',
              description: 'All guests and hosts are verified through identity checks and background screening where required.'
            },
            {
              icon: Lock,
              title: 'Secure Payments',
              description: 'Payments are encrypted and never shared directly between users. We hold funds securely in escrow.'
            },
            {
              icon: Eye,
              title: 'Review System',
              description: 'Transparent reviews from both guests and hosts help maintain community safety and trust.'
            },
            {
              icon: AlertCircle,
              title: 'Quick Response',
              description: 'Our safety team is available 24/7 to respond to concerns and resolve disputes quickly.'
            }
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="glass-panel rounded-2xl p-6 border border-white/10">
                <Icon className="w-8 h-8 text-bnb-accent mb-3" />
                <h3 className="text-xl font-bold text-bnb-cream mb-2">{feature.title}</h3>
                <p className="text-bnb-silver/70">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safety Guidelines */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Safety Guidelines</h2>
          <div className="space-y-4">
            {[
              {
                title: 'Before Your Stay',
                items: [
                  'Meet the host in person for key handover',
                  'Verify the property matches the listing',
                  'Check that all amenities are as described',
                  'Take photos of the property\'s condition'
                ]
              },
              {
                title: 'During Your Stay',
                items: [
                  'Lock doors and windows when away',
                  'Keep valuables in a safe place',
                  'Follow house rules set by the host',
                  'Report any safety concerns immediately'
                ]
              },
              {
                title: 'Communication',
                items: [
                  'Use our platform for all messages',
                  'Never share personal contact information',
                  'Report suspicious behavior to support',
                  'Be respectful and clear in conversations'
                ]
              }
            ].map((section, idx) => (
              <div key={idx}>
                <h3 className="font-bold text-bnb-cream mb-3">{section.title}</h3>
                <ul className="space-y-2 ml-4">
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex gap-3 text-bnb-silver/70">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-red-500/20 bg-red-500/[0.02]">
          <h2 className="text-2xl font-bold text-bnb-cream mb-4">Emergency Situations</h2>
          <p className="text-bnb-silver/80 mb-6">
            If you\'re in immediate danger, contact local emergency services first (911 in the US). Then contact us:
          </p>
          <Link href="/support/emergency">
            <Button className="btn-primary">Report an Emergency</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
