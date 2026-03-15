'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { achievementsAPI } from '@/services/platform-api';
import {
  Award, ArrowLeft, Star, Trophy, Medal, Crown, 
  CheckCircle, Lock, Loader2, Target
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toast, ToastType } from '@/components/ui/Toast';

const categoryIcons: Record<string, any> = {
  hosting: Trophy,
  reviews: Star,
  reliability: CheckCircle,
  hospitality: Award,
  business: Crown,
};

const categoryColors: Record<string, string> = {
  hosting: 'text-yellow-400',
  reviews: 'text-blue-400',
  reliability: 'text-green-400',
  hospitality: 'text-purple-400',
  business: 'text-bnb-accent',
};

export default function AchievementsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({
    message: '', type: 'info', visible: false
  });

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/profile/achievements');
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [achievementsData, progressData] = await Promise.all([
        achievementsAPI.getMy(),
        achievementsAPI.getProgress(),
      ]);
      setAchievements(achievementsData);
      setProgress(progressData);
    } catch (error) {
      console.error('Failed to load achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAchievements = async () => {
    try {
      const result = await achievementsAPI.checkAndAward();
      if (result.earned && result.earned.length > 0) {
        setToast({
          message: `New achievements unlocked: ${result.earned.join(', ')}!`,
          type: 'success',
          visible: true,
        });
        loadData();
      } else {
        setToast({
          message: 'No new achievements earned yet. Keep going!',
          type: 'info',
          visible: true,
        });
      }
    } catch (error) {
      setToast({
        message: 'Failed to check achievements',
        type: 'error',
        visible: true,
      });
    }
  };

  const earnedCount = achievements.filter(a => a.earned).length;
  const totalCount = achievements.length || 1;
  const categories = [...new Set(achievements.map(a => a.category))];

  const filteredAchievements = activeCategory
    ? achievements.filter(a => a.category === activeCategory)
    : achievements;

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-bnb-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6">
      <Toast
        id="achievements-toast"
        isVisible={toast.visible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, visible: false })}
      />

      <div className="max-w-5xl mx-auto">
        <Link href="/profile" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to profile
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 rounded-3xl bg-yellow-500/15 flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-yellow-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-bnb-cream tracking-tighter mb-4">
            Achievements
          </h1>
          <p className="text-xl text-bnb-silver/60 max-w-2xl mx-auto leading-relaxed">
            Track your progress and earn badges as you host and travel.
          </p>

          {/* Progress Summary */}
          <div className="mt-8 flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="text-4xl font-black text-bnb-accent">{earnedCount}</p>
              <p className="text-sm text-bnb-silver/60 uppercase tracking-wider">Earned</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-center">
              <p className="text-4xl font-black text-bnb-cream">{totalCount}</p>
              <p className="text-sm text-bnb-silver/60 uppercase tracking-wider">Total</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-center">
              <p className="text-4xl font-black text-yellow-400">{Math.round((earnedCount / totalCount) * 100)}%</p>
              <p className="text-sm text-bnb-silver/60 uppercase tracking-wider">Complete</p>
            </div>
          </div>

          <div className="mt-6">
            <Button
              onClick={handleCheckAchievements}
              className="bg-bnb-accent text-white px-6 py-3 rounded-xl font-bold"
            >
              <Target className="w-4 h-4 mr-2" /> Check for New Achievements
            </Button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeCategory === null
                ? 'bg-bnb-accent text-white'
                : 'glass-panel text-bnb-silver hover:text-bnb-cream'
            }`}
          >
            All
          </button>
          {categories.map((category) => {
            const Icon = categoryIcons[category] || Award;
            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                  activeCategory === category
                    ? 'bg-bnb-accent text-white'
                    : 'glass-panel text-bnb-silver hover:text-bnb-cream'
                }`}
              >
                <Icon className="w-4 h-4" />
                {category}
              </button>
            );
          })}
        </div>

        {/* Achievements Grid */}
        {filteredAchievements.length === 0 ? (
          <div className="text-center py-12">
            <Lock className="w-12 h-12 text-bnb-silver/40 mx-auto mb-4" />
            <p className="text-bnb-silver/60">No achievements available yet</p>
            <p className="text-sm text-bnb-silver/40 mt-1">Start hosting to unlock achievements!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAchievements.map((achievement) => {
              const Icon = categoryIcons[achievement.category] || Award;
              const colorClass = categoryColors[achievement.category] || 'text-bnb-silver';
              const progressItem = progress.find(p => p.code === achievement.code);
              const progressValue = progressItem?.progress || 0;
              const threshold = achievement.criteria?.threshold || 1;
              const progressPercent = Math.min(100, (progressValue / threshold) * 100);

              return (
                <div
                  key={achievement.code}
                  className={`glass-panel rounded-2xl p-6 transition-all ${
                    achievement.earned
                      ? 'border border-yellow-500/30 bg-yellow-500/5'
                      : 'border border-white/5 opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`text-4xl ${achievement.earned ? '' : 'grayscale opacity-50'}`}>
                      {achievement.earned ? (
                        <Medal className={`w-10 h-10 ${colorClass}`} />
                      ) : (
                        <Lock className="w-10 h-10 text-bnb-silver/40" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-bnb-cream">{achievement.name}</h3>
                      <p className="text-xs text-bnb-silver/60 mt-1">{achievement.description}</p>
                      
                      {/* Progress Bar */}
                      {!achievement.earned && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-bnb-silver/60 mb-1">
                            <span>Progress</span>
                            <span>{progressValue}/{threshold}</span>
                          </div>
                          <div className="w-full bg-white/5 rounded-full h-2">
                            <div 
                              className="bg-bnb-accent h-2 rounded-full transition-all"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Earned Badge */}
                      {achievement.earned && (
                        <div className="mt-3 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-xs text-green-400 font-bold">Earned</span>
                        </div>
                      )}

                      {/* Points */}
                      <div className="mt-2">
                        <span className="text-xs text-bnb-accent font-bold">+{achievement.points} pts</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}