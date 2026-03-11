import React, { useState } from 'react';
import { AlertCircle, Clock, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface CancellationPolicyProps {
  policy: {
    type: 'flexible' | 'moderate' | 'strict' | 'super_strict';
    description: string;
    fullRefundDays: number;
    partialRefundDays: number;
    partialRefundPercent: number;
    noRefundDays: number;
  };
  checkInDate: string;
  totalPrice: number;
}

export const CancellationPolicy: React.FC<CancellationPolicyProps> = ({
  policy,
  checkInDate,
  totalPrice
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'policy' | 'calculator'>('policy');

  const today = new Date();
  const checkIn = new Date(checkInDate);
  const daysUntilCheckIn = Math.ceil((checkIn.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const calculateRefund = () => {
    if (daysUntilCheckIn >= policy.fullRefundDays) {
      return { amount: totalPrice, percent: 100, status: 'full' };
    } else if (daysUntilCheckIn >= policy.partialRefundDays) {
      const amount = (totalPrice * policy.partialRefundPercent) / 100;
      return { amount, percent: policy.partialRefundPercent, status: 'partial' };
    } else {
      return { amount: 0, percent: 0, status: 'none' };
    }
  };

  const refundInfo = calculateRefund();

  const policyDetails = {
    flexible: {
      icon: <CheckCircle className="w-5 h-5 text-green-500" />,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20'
    },
    moderate: {
      icon: <Clock className="w-5 h-5 text-yellow-500" />,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20'
    },
    strict: {
      icon: <AlertCircle className="w-5 h-5 text-orange-500" />,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20'
    },
    super_strict: {
      icon: <XCircle className="w-5 h-5 text-red-500" />,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/20'
    }
  };

  const currentPolicy = policyDetails[policy.type];

  return (
    <div className="glass-panel rounded-2xl border-white/5 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${currentPolicy.bgColor}`}>
              {currentPolicy.icon}
            </div>
            <div>
              <h3 className="text-lg font-bold text-bnb-cream capitalize">
                {policy.type.replace('_', ' ')} Cancellation
              </h3>
              <p className="text-sm text-bnb-silver/60">
                {daysUntilCheckIn} days until check-in
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-bnb-silver hover:text-bnb-cream transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Current Refund Status */}
      <div className={`p-4 ${currentPolicy.bgColor} border-b ${currentPolicy.borderColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-bnb-cream">If you cancel today</p>
            <p className={`text-2xl font-bold ${currentPolicy.color}`}>
              {refundInfo.status === 'full' ? 'Full refund' : 
               refundInfo.status === 'partial' ? `Partial refund (${refundInfo.percent}%)` : 
               'No refund'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-bnb-silver/60">Refund amount</p>
            <p className={`text-xl font-bold ${currentPolicy.color}`}>
              ${refundInfo.amount.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-6">
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab('policy')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'policy'
                  ? 'bg-bnb-accent text-white'
                  : 'bg-white/5 text-bnb-silver hover:bg-white/10'
              }`}
            >
              Policy Details
            </button>
            <button
              onClick={() => setActiveTab('calculator')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'calculator'
                  ? 'bg-bnb-accent text-white'
                  : 'bg-white/5 text-bnb-silver hover:bg-white/10'
              }`}
            >
              Refund Calculator
            </button>
          </div>

          {/* Policy Details Tab */}
          {activeTab === 'policy' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-bnb-cream">Full Refund</p>
                  <p className="text-sm text-bnb-silver/60">
                    Cancel {policy.fullRefundDays} or more days before check-in for a 100% refund
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-bnb-cream">Partial Refund</p>
                  <p className="text-sm text-bnb-silver/60">
                    Cancel between {policy.partialRefundDays} and {policy.fullRefundDays - 1} days before check-in for a {policy.partialRefundPercent}% refund
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <div>
                  <p className="font-medium text-bnb-cream">No Refund</p>
                  <p className="text-sm text-bnb-silver/60">
                    Cancel less than {policy.partialRefundDays} days before check-in for no refund
                  </p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-white/5 rounded-xl">
                <h4 className="font-medium text-bnb-cream mb-2">Additional Information</h4>
                <p className="text-sm text-bnb-silver/60 leading-relaxed">
                  {policy.description}
                </p>
                <ul className="mt-3 space-y-1 text-sm text-bnb-silver/60">
                  <li>• Refunds are processed within 5-7 business days</li>
                  <li>• Service fees are non-refundable</li>
                  <li>• Extenuating circumstances may be considered case by case</li>
                  <li>• All times are based on the property&apos;s local timezone</li>
                </ul>
              </div>
            </div>
          )}

          {/* Calculator Tab */}
          {activeTab === 'calculator' && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-xl">
                <h4 className="font-medium text-bnb-cream mb-3">Refund Timeline</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    <span className="text-sm text-bnb-silver/60">
                      {policy.fullRefundDays}+ days before check-in
                    </span>
                    <span className="font-medium text-green-500">100% refund</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    <span className="text-sm text-bnb-silver/60">
                      {policy.partialRefundDays}-{policy.fullRefundDays - 1} days before
                    </span>
                    <span className="font-medium text-yellow-500">{policy.partialRefundPercent}% refund</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-bnb-silver/60">
                      Less than {policy.partialRefundDays} days before
                    </span>
                    <span className="font-medium text-red-500">No refund</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-bnb-accent/10 rounded-xl border border-bnb-accent/20">
                <h4 className="font-medium text-bnb-cream mb-2">Today&apos;s Cancellation</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-bnb-silver/60">Total price</span>
                    <span className="font-medium text-bnb-cream">${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-bnb-silver/60">Refund amount</span>
                    <span className={`font-bold ${currentPolicy.color}`}>
                      ${refundInfo.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-bnb-accent/20">
                    <span className="text-sm font-medium text-bnb-cream">You receive</span>
                    <span className={`text-xl font-bold ${currentPolicy.color}`}>
                      ${refundInfo.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
