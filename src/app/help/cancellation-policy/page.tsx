'use client';

import Link from 'next/link';
import { DollarSign, TrendingUp, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function CancellationPolicyPage() {
  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Cancellation Policy</h1>
        <p className="text-lg text-bnb-silver/80">
          Understanding refunds and cancellations
        </p>
      </div>

      {/* Policy Types */}
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-bnb-cream mb-6">Cancellation Policy Types</h2>
        <div className="grid grid-cols-1 gap-6">
          {[
            {
              name: 'Flexible',
              refund: 'Full refund',
              timing: 'Up to 1 day before check-in',
              description: 'Most forgiving option - best for flexible travelers'
            },
            {
              name: 'Moderate',
              refund: 'Full refund minus 10%',
              timing: 'Up to 3 days before check-in',
              description: 'Balanced option - good for most bookings'
            },
            {
              name: 'Strict',
              refund: 'Full refund minus 50%',
              timing: 'Up to 7 days before check-in',
              description: 'Limited refund - available for premium properties'
            },
            {
              name: 'Non-Refundable',
              refund: 'No refund',
              timing: 'No cancellations allowed',
              description: 'Non-refundable rate - lowest price option'
            }
          ].map((policy, idx) => (
            <div key={idx} className="glass-panel rounded-2xl p-6 border border-white/10">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-bnb-cream mb-2">{policy.name}</h3>
                  <p className="text-bnb-silver/70 text-sm mb-4">{policy.description}</p>
                  <div className="space-y-1 text-sm">
                    <p className="text-bnb-cream font-semibold">Refund: {policy.refund}</p>
                    <p className="text-bnb-silver/60">Within: {policy.timing}</p>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-lg bg-bnb-accent/20 flex items-center justify-center flex-shrink-0 ml-4">
                  <DollarSign className="w-6 h-6 text-bnb-accent" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Important Information */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Important Information</h2>
          <div className="space-y-6">
            <div>
              <h3 className="flex gap-2 font-bold text-bnb-cream mb-3">
                <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                Refund Timing
              </h3>
              <p className="text-bnb-silver/70 ml-7">
                Refunds are processed within 5-10 business days to your original payment method.
              </p>
            </div>

            <div>
              <h3 className="flex gap-2 font-bold text-bnb-cream mb-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                Host Flexibility
              </h3>
              <p className="text-bnb-silver/70 ml-7">
                Hosts may offer additional flexibility beyond their stated policy. Check your confirmation email for host policies.
              </p>
            </div>

            <div>
              <h3 className="flex gap-2 font-bold text-bnb-cream mb-3">
                <TrendingUp className="w-5 h-5 text-blue-400 flex-shrink-0" />
                Special Circumstances
              </h3>
              <p className="text-bnb-silver/70 ml-7">
                If you experience unexpected circumstances, contact support. We may be able to help with special requests.
              </p>
            </div>

            <div>
              <h3 className="flex gap-2 font-bold text-bnb-cream mb-3">
                <HelpCircle className="w-5 h-5 text-purple-400 flex-shrink-0" />
                Service Fees
              </h3>
              <p className="text-bnb-silver/70 ml-7">
                Service fees are not refundable, but cleaning and other host fees may be refunded based on the policy.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Need Help?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Our support team can help you understand a specific booking\'s policy
          </p>
          <Link href="/support">
            <Button className="btn-primary">Contact Support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
