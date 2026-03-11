'use client';

import { useState, useEffect } from 'react';
import { Gift, Users, Send, Percent, Calendar, Plus, Trash2, CheckCircle2, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import axios from 'axios';

export default function MarketingManagementPage() {
  const [offers, setOffers] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newOffer, setNewOffer] = useState({
    type: 'signup',
    discount_percent: '',
    valid_until: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('bnb_token');
        const [offersRes, candidatesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/v1/marketing/offers', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5000/api/v1/marketing/reminders/candidates', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setOffers(offersRes.data);
        setCandidates(candidatesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('bnb_token');
      const res = await axios.post('http://localhost:5000/api/v1/marketing/offers', {
        ...newOffer,
        discount_percent: parseInt(newOffer.discount_percent as string)
      }, { headers: { Authorization: `Bearer ${token}` } });

      setOffers([res.data, ...offers]);
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Growth & Marketing</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage discounts, referrals, and re-engagement campaigns.</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="btn-primary h-12 gap-2 px-8">
          <Plus className="w-4 h-4" /> Create New Offer
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* Active Offers */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-8 rounded-[40px] border-white/5">
            <h2 className="text-xl font-bold text-bnb-cream mb-8 flex items-center gap-3">
              <Gift className="w-5 h-5 text-bnb-accent" />
              Active Campaigns
            </h2>
            <div className="space-y-4">
              {offers.map((offer: any) => (
                <div key={offer.id} className="p-6 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-between group hover:border-bnb-accent/30 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-bnb-accent/10 rounded-2xl flex items-center justify-center text-bnb-accent text-xl font-black">
                      {offer.discount_percent}%
                    </div>
                    <div>
                      <p className="font-bold text-bnb-cream uppercase tracking-widest text-xs">{offer.type} Discount</p>
                      <p className="text-bnb-silver/40 text-[10px] font-bold mt-1 uppercase tracking-tighter">
                        Valid until: {offer.valid_until ? new Date(offer.valid_until).toLocaleDateString() : 'Never expires'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                       {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-bnb-dark bg-bnb-silver/20" />)}
                    </div>
                    <button className="text-red-400/40 hover:text-red-400 p-2"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Re-engagement Candidates */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-8 rounded-[40px] border-white/5 sticky top-32">
            <h3 className="text-lg font-bold text-bnb-cream mb-6 flex items-center gap-3">
              <Users className="w-5 h-5 text-bnb-accent" />
              Dormant Users
            </h3>
            <p className="text-xs text-bnb-silver/40 mb-8 leading-relaxed">
              These {candidates.length} users haven&apos;t booked in over 30 days. Send a reactivation offer to boost growth.
            </p>
            <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {candidates.map((user: any) => (
                <div key={user.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <span className="text-xs font-bold text-bnb-silver">{user.name}</span>
                  <button className="text-bnb-accent p-1 hover:scale-110 transition-transform"><Send className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
            <Button className="w-full h-14 btn-glass gap-2 uppercase text-[10px] tracking-widest">
              Blast Signup Offer
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add Offer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-lg rounded-[40px] border-white/10 p-10">
            <h2 className="text-2xl font-bold text-bnb-cream mb-8">Create New Campaign</h2>
            <form onSubmit={handleAddOffer} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Offer Type</label>
                <select
                  className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-bnb-cream outline-none focus:border-bnb-accent transition-all"
                  value={newOffer.type}
                  onChange={e => setNewOffer({...newOffer, type: e.target.value})}
                >
                  <option value="signup">Sign-up Welcome</option>
                  <option value="referral">Referral Reward</option>
                  <option value="subscription">Subscription Perk</option>
                </select>
              </div>
              <Input label="Discount Percentage" type="number" required placeholder="e.g. 15" value={newOffer.discount_percent} onChange={e => setNewOffer({...newOffer, discount_percent: e.target.value})} />
              <Input label="Expiry Date" type="date" value={newOffer.valid_until} onChange={e => setNewOffer({...newOffer, valid_until: e.target.value})} />

              <div className="flex gap-4 pt-6">
                <Button variant="ghost" onClick={() => setShowAddModal(false)} className="flex-1 text-bnb-silver">Cancel</Button>
                <Button type="submit" className="flex-1 btn-primary">Launch Offer</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
