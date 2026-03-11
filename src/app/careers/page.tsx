'use client';

import React from 'react';
import { Briefcase, MapPin, Globe, Rocket, Users, Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function CareersPage() {
  const jobs = [
    { title: "Senior AI Engineer", location: "Remote / Madrid", type: "Full-time", category: "Engineering" },
    { title: "Product Designer", location: "Remote / New York", type: "Full-time", category: "Design" },
    { title: "Global Operations Lead", location: "Remote / Nairobi", type: "Full-time", category: "Operations" },
    { title: "Trust & Safety Specialist", location: "Remote / Tokyo", type: "Full-time", category: "Legal" },
  ];

  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Hero */}
        <section className="max-w-4xl mb-32 space-y-8 animate-in fade-in duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-black uppercase tracking-widest">
            <Rocket size={14} className="fill-bnb-accent" /> We are hiring
          </div>
          <h1 className="text-5xl md:text-8xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Build the future of <br /> <span className="text-bnb-silver/40 text-4xl md:text-7xl">Global Hospitality.</span>
          </h1>
          <p className="text-bnb-silver/60 text-xl font-medium leading-relaxed">
            Join a remote-first team of thinkers, designers, and engineers obsessed with building the world&apos;s most trusted hospitality OS.
          </p>
        </section>

        {/* Culture */}
        <div className="grid md:grid-cols-3 gap-8 mb-32">
          {[
            { icon: <Globe />, title: "Remote First", desc: "Work from anywhere in the world. We believe talent has no borders." },
            { icon: <Users />, title: "Ownership", desc: "We give you the autonomy to build, fail, and succeed. No micromanagement." },
            { icon: <Heart />, title: "Well-being", desc: "Competitive pay, equity, and unlimited PTO. We care about your outcome too." }
          ].map((item, i) => (
            <div key={i} className="glass-panel p-10 rounded-[48px] border-white/5 space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-silver/40">
                {item.icon}
              </div>
              <h3 className="text-2xl font-bold text-bnb-cream tracking-tight">{item.title}</h3>
              <p className="text-bnb-silver/60 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Job Board */}
        <section className="space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-12">
            <div>
              <h2 className="text-4xl font-black text-bnb-cream tracking-tight">Open Roles</h2>
              <p className="text-bnb-silver/40 font-medium uppercase tracking-widest text-xs mt-2">Find your next challenge</p>
            </div>
            <div className="flex gap-4">
              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-bnb-silver/60 uppercase">All Departments</span>
              <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-bnb-silver/60 uppercase">All Locations</span>
            </div>
          </div>

          <div className="grid gap-4">
            {jobs.map((job, idx) => (
              <div key={idx} className="glass-panel p-8 rounded-[32px] border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-bnb-accent/30 transition-all cursor-pointer">
                <div>
                  <h4 className="text-xl font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{job.title}</h4>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1.5 text-xs text-bnb-silver/40 font-medium">
                      <MapPin size={14} /> {job.location}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/10" />
                    <span className="text-xs text-bnb-silver/40 font-medium">{job.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-[10px] font-black text-bnb-silver/20 uppercase tracking-widest">{job.type}</span>
                  <Button variant="glass" className="h-12 px-8 border-white/5 group-hover:bg-bnb-accent group-hover:text-white transition-all">Apply Now</Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
