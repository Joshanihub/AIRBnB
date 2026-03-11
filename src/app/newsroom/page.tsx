'use client';

import Link from 'next/link';
import { ArrowLeft, Newspaper, ExternalLink, Calendar } from 'lucide-react';

const PRESS_RELEASES = [
  {
    date: 'February 2026',
    tag: 'Product',
    title: '2026 Summer Release: Introducing Smart Stay Intelligence™ 2.0',
    excerpt: 'Our biggest product update yet — AI-powered stay predictions, enhanced host tools, and a reimagined search experience with real-time map pricing.',
    link: '/press'
  },
  {
    date: 'January 2026',
    tag: 'Community',
    title: 'AIRBnb reaches 1 million hosts across Africa',
    excerpt: 'We celebrate a major milestone as hosts across Kenya, Uganda, Tanzania, Nigeria, and South Africa join our growing community.',
    link: '/press'
  },
  {
    date: 'December 2025',
    tag: 'Safety',
    title: 'Introducing AirCover Plus: Enhanced protection for every stay',
    excerpt: 'Our expanded AirCover program now includes 24/7 safety monitoring, emergency support, and automatic refund guarantees for all guests.',
    link: '/press'
  },
  {
    date: 'November 2025',
    tag: 'Sustainability',
    title: 'AIRBnb commits to carbon-neutral operations by 2027',
    excerpt: 'We partner with reforestation projects across East Africa and launch our Eco-Friendly Homes certification program.',
    link: '/eco'
  },
  {
    date: 'October 2025',
    tag: 'Company',
    title: 'AIRBnb raises Series B funding to expand across emerging markets',
    excerpt: 'With new investment, we are accelerating growth in Southeast Asia, Latin America, and Sub-Saharan Africa.',
    link: '/press'
  },
];

const TAG_COLORS: Record<string, string> = {
  Product: 'bg-blue-500/20 text-blue-300',
  Community: 'bg-green-500/20 text-green-300',
  Safety: 'bg-red-500/20 text-red-300',
  Sustainability: 'bg-emerald-500/20 text-emerald-300',
  Company: 'bg-purple-500/20 text-purple-300',
};

export default function NewsroomPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Newspaper className="w-6 h-6 text-bnb-accent" />
            <span className="text-bnb-accent text-sm font-bold uppercase tracking-widest">Newsroom</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-bnb-cream tracking-tighter mb-4">Latest news from AIRBnb</h1>
          <p className="text-bnb-silver/60 text-lg max-w-2xl">
            Stay up to date with product announcements, company milestones, community stories, and press releases.
          </p>
        </div>

        {/* Featured article */}
        <div className="glass-panel border border-bnb-accent/20 rounded-3xl p-8 mb-8 bg-bnb-accent/[0.02]">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-bnb-accent text-white">Featured</span>
            <span className="text-bnb-silver/40 text-sm flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> February 2026
            </span>
          </div>
          <h2 className="text-2xl font-bold text-bnb-cream mb-3 tracking-tight">
            2026 Summer Release: Introducing Smart Stay Intelligence™ 2.0
          </h2>
          <p className="text-bnb-silver/60 leading-relaxed mb-6">
            Our biggest product update yet — AI-powered stay predictions, enhanced host tools, and a reimagined search experience with real-time map pricing.
            Just like knowing you need your right hand for the cup and your left for the burger, our AI anticipates every need of your perfect stay before you even ask.
          </p>
          <Link href="/press" className="inline-flex items-center gap-2 text-bnb-accent hover:text-bnb-cream font-semibold text-sm transition-colors">
            Read more <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Press releases list */}
        <div className="space-y-4">
          {PRESS_RELEASES.map((item, i) => (
            <Link
              key={i}
              href={item.link}
              className="glass-panel border border-bnb-silver/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center gap-4 hover:border-bnb-accent/30 transition-all group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${TAG_COLORS[item.tag] || 'bg-bnb-silver/10 text-bnb-silver'}`}>
                    {item.tag}
                  </span>
                  <span className="text-bnb-silver/40 text-xs">{item.date}</span>
                </div>
                <h3 className="text-bnb-cream font-semibold text-base mb-1 group-hover:text-bnb-accent transition-colors">{item.title}</h3>
                <p className="text-bnb-silver/50 text-sm leading-relaxed line-clamp-2">{item.excerpt}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-bnb-silver/30 group-hover:text-bnb-accent transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>

        {/* Press contact */}
        <div className="mt-16 glass-panel border border-bnb-silver/10 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-bnb-cream mb-2">Media enquiries</h3>
          <p className="text-bnb-silver/60 mb-4 text-sm">
            Are you a journalist or media professional? We&apos;d love to connect with you.
          </p>
          <a
            href="mailto:press@airbnb.app"
            className="inline-flex items-center gap-2 px-6 py-3 bg-bnb-accent text-white rounded-xl text-sm font-semibold hover:bg-bnb-accent/90 transition-colors"
          >
            Contact press team
          </a>
        </div>
      </div>
    </div>
  );
}
