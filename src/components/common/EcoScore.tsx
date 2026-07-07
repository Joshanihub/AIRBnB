'use client';

import React from 'react';
import { Leaf, Star, CheckCircle, Info } from 'lucide-react';

interface EcoScoreProps {
  score: number;
  isVerified?: boolean;
  showDetails?: boolean;
  compact?: boolean;
  className?: string;
}

interface EcoScoreCategory {
  name: string;
  score: number;
  maxScore: number;
  icon: string;
}

const EcoScore: React.FC<EcoScoreProps> = ({
  score,
  isVerified = false,
  showDetails = false,
  compact = false,
  className = ''
}) => {
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number): string => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    if (score >= 40) return 'bg-orange-100';
    return 'bg-red-100';
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 90) return 'Outstanding';
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Very Good';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreDescription = (score: number): string => {
    if (score >= 80) {
      return 'This property demonstrates exceptional environmental sustainability practices.';
    } else if (score >= 60) {
      return 'This property shows strong commitment to environmental sustainability.';
    } else if (score >= 40) {
      return 'This property has implemented some sustainable practices.';
    } else {
      return 'This property is beginning its sustainability journey.';
    }
  };

  const mockCategories: EcoScoreCategory[] = [
    { name: 'Energy Efficiency', score: Math.min(25, score * 0.25), maxScore: 25, icon: '⚡' },
    { name: 'Water Conservation', score: Math.min(20, score * 0.20), maxScore: 20, icon: '💧' },
    { name: 'Waste Reduction', score: Math.min(20, score * 0.20), maxScore: 20, icon: '♻️' },
    { name: 'Sustainable Materials', score: Math.min(15, score * 0.15), maxScore: 15, icon: '🌿' },
    { name: 'Local Impact', score: Math.min(10, score * 0.10), maxScore: 10, icon: '🏘️' },
    { name: 'Carbon Footprint', score: Math.min(10, score * 0.10), maxScore: 10, icon: '🌍' }
  ];

  if (compact) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full ${getScoreBgColor(score)}`}>
          <Leaf className={`w-4 h-4 ${getScoreColor(score)}`} />
          <span className={`text-sm font-semibold ${getScoreColor(score)}`}>
            {score}/100
          </span>
        </div>
        {isVerified && (
          <CheckCircle className="w-4 h-4 text-info-dark" />
        )}
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-full ${getScoreBgColor(score)}`}>
            <Leaf className={`w-6 h-6 ${getScoreColor(score)}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Eco-Score</h3>
            <p className="text-sm text-gray-500">Environmental Sustainability Rating</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className="text-sm text-gray-500">out of 100</div>
          {isVerified && (
            <div className="flex items-center space-x-1 text-info-dark text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Verified</span>
            </div>
          )}
        </div>
      </div>

      <div className={`mb-4 p-3 rounded-lg ${getScoreBgColor(score)}`}>
        <div className="flex items-center justify-between">
          <span className={`font-medium ${getScoreColor(score)}`}>
            {getScoreLabel(score)}
          </span>
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.ceil(score / 20)
                    ? 'text-brand-accent fill-current'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {getScoreDescription(score)}
        </p>
      </div>

      {showDetails && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Score Breakdown</h4>
          {mockCategories.map((category, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{category.icon}</span>
                  <span className="text-gray-700">{category.name}</span>
                </div>
                <span className="text-gray-900 font-medium">
                  {category.score.toFixed(1)}/{category.maxScore}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-success h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(category.score / category.maxScore) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-start space-x-2 text-xs text-gray-500">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <p>
          Eco-Score is calculated based on energy efficiency, water conservation, waste reduction, 
          sustainable materials, local impact, and carbon footprint. Verified scores are confirmed by 
          certified sustainability experts.
        </p>
      </div>
    </div>
  );
};

export default EcoScore;
