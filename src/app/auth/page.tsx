'use client';

import { useRouter } from 'next/navigation';
import { Home, Building2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { motion, Variants } from 'framer-motion';

export default function AuthGatewayPage() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bnb-dark via-bnb-dark to-bnb-primary-900 flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-4xl"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center mb-16" variants={itemVariants}>
          <h1 className="text-5xl md:text-6xl font-bold text-bnb-cream mb-4">
            Welcome to AIRBnB
          </h1>
          <p className="text-xl text-bnb-silver/70">
            Choose how you'd like to proceed
          </p>
        </motion.div>

        {/* Auth Options Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Guest Option */}
          <motion.div variants={itemVariants}>
            <button
              onClick={() => router.push('/login')}
              className="group w-full h-full bg-gradient-to-br from-bnb-silver/10 to-bnb-silver/5 hover:from-bnb-accent/20 hover:to-bnb-accent/10 border border-bnb-silver/20 hover:border-bnb-accent/40 rounded-3xl p-8 transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center gap-6 relative overflow-hidden group"
            >
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-bnb-accent/0 to-bnb-accent/0 group-hover:from-bnb-accent/10 group-hover:to-bnb-accent/5 transition-all duration-300" />

              <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-2xl flex items-center justify-center group-hover:shadow-xl group-hover:shadow-bnb-accent/30 transition-all duration-300">
                  <Home className="w-8 h-8 text-bnb-cream" />
                </div>

                <div className="text-center">
                  <h2 className="text-2xl font-bold text-bnb-cream mb-2">
                    Guest
                  </h2>
                  <p className="text-bnb-silver/60 text-sm">
                    Find and book unique properties
                  </p>
                </div>

                <div className="pt-4 flex items-center gap-2 text-bnb-accent group-hover:gap-3 transition-all duration-300">
                  <span className="font-semibold">Continue</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </button>
          </motion.div>

          {/* Property Manager Option */}
          <motion.div variants={itemVariants}>
            <button
              onClick={() => router.push('/admin/login')}
              className="group w-full h-full bg-gradient-to-br from-bnb-silver/10 to-bnb-silver/5 hover:from-bnb-accent/20 hover:to-bnb-accent/10 border border-bnb-silver/20 hover:border-bnb-accent/40 rounded-3xl p-8 transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center gap-6 relative overflow-hidden group"
            >
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-bnb-accent/0 to-bnb-accent/0 group-hover:from-bnb-accent/10 group-hover:to-bnb-accent/5 transition-all duration-300" />

              <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-2xl flex items-center justify-center group-hover:shadow-xl group-hover:shadow-bnb-accent/30 transition-all duration-300">
                  <Building2 className="w-8 h-8 text-bnb-cream" />
                </div>

                <div className="text-center">
                  <h2 className="text-2xl font-bold text-bnb-cream mb-2">
                    Property Manager
                  </h2>
                  <p className="text-bnb-silver/60 text-sm">
                    Manage properties and bookings
                  </p>
                </div>

                <div className="pt-4 flex items-center gap-2 text-bnb-accent group-hover:gap-3 transition-all duration-300">
                  <span className="font-semibold">Continue</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          className="mt-16 pt-8 border-t border-bnb-silver/10 text-center"
          variants={itemVariants}
        >
          <p className="text-bnb-silver/50 text-sm">
            AIRBnB © 2026 • Professional Property Management Platform
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
