'use client';

import { HelpCircle, Mail, Phone, MessageSquare, ChevronRight, Shield, FileText, LifeBuoy } from 'lucide-react';
import Link from 'next/link';

const faq = [
  { q: "How do I book a stay?", a: "Browse our 'Stays' page, select your preferred retreat, and click 'Reserve Now' to proceed to secure checkout." },
  { q: "What is your cancellation policy?", a: "We offer flexible cancellation up to 48 hours before check-in for most properties." },
  { q: "Are experiences guided?", a: "Yes, all Admin Featured experiences like Safaris and Tours are led by verified expert guides." }
];

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <div className="text-center mb-20">
        <h1 className="text-4xl md:text-6xl font-bold text-bnb-cream tracking-tighter mb-6">How can we help?</h1>
        <p className="text-bnb-silver/40 uppercase tracking-[0.2em] text-[10px] font-bold">AIRBnb Support Center</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-24">
        {[
          { title: 'Contact Us', desc: 'Get in touch with our team', icon: <MessageSquare />, link: 'mailto:support@airbnb.com' },
          { title: 'Privacy Policy', desc: 'How we protect your data', icon: <Shield />, link: '/legal/privacy' },
          { title: 'Terms of Use', desc: 'Our platform guidelines', icon: <FileText />, link: '/legal/terms' },
        ].map((item, i) => (
          <Link href={item.link} key={i} className="glass-panel p-8 rounded-[32px] border-white/5 hover:border-bnb-accent/30 transition-all group">
            <div className="w-12 h-12 bg-bnb-accent/10 rounded-2xl flex items-center justify-center text-bnb-accent mb-6 group-hover:scale-110 transition-transform">
              {item.icon}
            </div>
            <h3 className="text-xl font-bold text-bnb-cream mb-2">{item.title}</h3>
            <p className="text-bnb-silver/60 text-sm">{item.desc}</p>
          </Link>
        ))}
      </div>

      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-bnb-cream mb-10 flex items-center gap-3">
          <LifeBuoy className="text-bnb-accent" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-6">
          {faq.map((item, i) => (
            <div key={i} className="glass-panel p-8 rounded-3xl border-white/5">
              <h4 className="text-bnb-cream font-bold mb-3">{item.q}</h4>
              <p className="text-bnb-silver/60 text-sm leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
