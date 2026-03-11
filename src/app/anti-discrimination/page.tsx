'use client';

import Link from 'next/link';
import { ArrowLeft, Heart, Shield, Users, AlertTriangle, Check } from 'lucide-react';

export default function AntiDiscriminationPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <Link href="/support" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to support
        </Link>

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Heart className="w-6 h-6 text-rose-400" />
            <span className="text-rose-400 text-sm font-bold uppercase tracking-widest">Non-Discrimination Policy</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-bnb-cream tracking-tighter mb-4">
            Belonging is core to everything we do
          </h1>
          <p className="text-bnb-silver/60 text-lg leading-relaxed">
            AIRBnb is committed to building a world where anyone can belong anywhere.
            Discrimination has no place in our community.
          </p>
        </div>

        <div className="space-y-8">
          {/* The commitment */}
          <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-bnb-cream mb-4">Our community commitment</h2>
            <p className="text-bnb-silver/70 leading-relaxed mb-4">
              Everyone — regardless of race, color, ethnicity, national origin, religion, gender, gender identity, sexual orientation, disability, or age — deserves to feel safe, respected, and welcome on AIRBnb. Both as guests and as hosts.
            </p>
            <div className="space-y-3 mt-4">
              {[
                'Hosts must not decline guests based on protected characteristics',
                'Guests must treat hosts and their properties with respect',
                'No discriminatory language is allowed in listings or messages',
                'Pricing and availability must be consistent and non-discriminatory',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-bnb-silver/70 text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* What's not allowed */}
          <div className="glass-panel border border-red-500/20 rounded-2xl p-6 bg-red-500/[0.02]">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h2 className="text-xl font-bold text-bnb-cream">What&apos;s not allowed</h2>
            </div>
            <ul className="space-y-3">
              {[
                'Refusing a guest based on race, religion, gender, disability, or sexual orientation',
                'Imposing different terms or conditions based on protected characteristics',
                'Using discriminatory language in your listing, reviews, or communications',
                'Making guests feel unwelcome due to their identity or background',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-400 text-xs font-bold">×</span>
                  </div>
                  <p className="text-bnb-silver/70 text-sm">{item}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Reporting */}
          <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-bnb-accent" />
              <h2 className="text-xl font-bold text-bnb-cream">Report discrimination</h2>
            </div>
            <p className="text-bnb-silver/70 mb-6 text-sm leading-relaxed">
              If you experience or witness discrimination on AIRBnb, please report it immediately. We investigate every report and take swift action to protect our community members.
            </p>
            <Link
              href="/support"
              className="inline-flex items-center gap-2 px-6 py-3 bg-bnb-accent text-white rounded-xl text-sm font-semibold hover:bg-bnb-accent/90 transition-colors"
            >
              Report an incident
            </Link>
          </div>

          {/* Resources */}
          <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-bnb-cream">Resources & education</h2>
            </div>
            <div className="space-y-3">
              {[
                { title: 'Inclusive hosting guide', href: '/become-owner', desc: 'Learn how to create a welcoming space for all guests' },
                { title: 'Understanding your rights', href: '/support', desc: 'Know your rights and protections as a guest' },
                { title: 'Community guidelines', href: '/legal/terms', desc: 'Review our complete community standards' },
              ].map((item, i) => (
                <Link key={i} href={item.href} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                  <div>
                    <p className="font-semibold text-bnb-cream text-sm group-hover:text-bnb-accent transition-colors">{item.title}</p>
                    <p className="text-bnb-silver/50 text-xs mt-0.5">{item.desc}</p>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-bnb-silver/30 rotate-180 group-hover:text-bnb-accent transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
