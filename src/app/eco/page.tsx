'use client';

import Image from 'next/image';
import { Leaf, Wind, Sun, Droplets, Globe, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function EcoPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Header */}
        <section className="max-w-4xl mb-32 space-y-8 animate-in fade-in duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-black uppercase tracking-widest">
            <Leaf size={14} className="fill-green-400" /> Sustainability First
          </div>
          <h1 className="text-5xl md:text-8xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Travel that leaves <br /> <span className="text-green-400/40 text-4xl md:text-7xl">zero footprint.</span>
          </h1>
          <p className="text-bnb-silver/60 text-xl font-medium leading-relaxed max-w-2xl">
            We are committed to making global hospitality carbon-neutral. Our Eco-Verified properties use renewable energy, reduce waste, and support local ecosystems.
          </p>
        </section>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mb-32">
          {[
            { icon: <Sun />, title: "Solar Powered", desc: "Properties generating 100% of their energy through renewable sources." },
            { icon: <Droplets />, title: "Water Neutral", desc: "Advanced filtration and greywater systems to minimize consumption." },
            { icon: <Wind />, title: "Natural Air", desc: "Designed for airflow, removing the need for high-energy HVAC systems." },
            { icon: <Globe />, title: "Locally Sourced", desc: "Interiors and amenities crafted by local artisans to reduce logistics." }
          ].map((item, i) => (
            <div key={i} className="glass-panel p-8 rounded-[40px] border-white/5 space-y-4 hover:border-green-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-bnb-cream">{item.title}</h3>
              <p className="text-xs text-bnb-silver/40 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Commitment */}
        <section className="p-12 md:p-24 rounded-[64px] bg-green-500/[0.02] border border-green-500/10 relative overflow-hidden mb-32">
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-green-500/5 rounded-full blur-[120px] pointer-events-none" />
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-6xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
                The AIRBnb <span className="text-green-400">Eco-Score.</span>
              </h2>
              <p className="text-bnb-silver/60 text-lg leading-relaxed font-medium">
                Our proprietary algorithm analyzes utility consumption, construction materials, and waste management to assign every listing an Eco-Score from 1 to 100. Look for the leaf icon to support the planet.
              </p>
              <Link href="/rooms?category=eco">
                <Button className="bg-green-500 hover:bg-green-600 text-white h-14 px-10 rounded-2xl">Browse Eco-Homes</Button>
              </Link>
            </div>
            <div className="relative aspect-square rounded-[48px] overflow-hidden glass-panel border-white/5">
                <Image
                  src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=800&fit=crop"
                  alt="Eco friendly property"
                  width={800}
                  height={800}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-8 border-green-500/20 flex items-center justify-center bg-bnb-dark shadow-2xl">
                        <span className="text-4xl font-black text-green-400">94</span>
                    </div>
                </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
