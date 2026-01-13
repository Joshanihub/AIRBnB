'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Menu, X, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';

export const Navbar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isAdmin = pathname.startsWith('/admin');
  const isHome = pathname === '/';

  const navLinks = isAdmin 
    ? [
        { name: 'Dashboard', href: '/admin' },
        { name: 'Bookings', href: '/admin/bookings' },
        { name: 'Payments', href: '/admin/payments' },
      ]
    : [
        { name: 'Home', href: '/' },
        { name: 'Rooms', href: '/rooms' },
        { name: 'Reviews', href: '/reviews' },
      ];

  return (
    <nav className={clsx(
      'fixed top-0 left-0 right-0 z-[100] transition-all duration-500 px-4 sm:px-8 lg:px-12',
      scrolled ? 'py-4' : 'py-8'
    )}>
      <div className={clsx(
        'glass-panel rounded-3xl px-8 h-20 flex items-center justify-between transition-all duration-500 w-full mx-auto',
        scrolled ? 'shadow-2xl border-white/10 scale-[0.98]' : 'border-white/5'
      )}>
        <Link href="/" className="flex items-center gap-4 group">
          <div className="w-10 h-10 bg-bnb-accent rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/20 group-hover:rotate-6 transition-transform">
            <span className="text-bnb-cream text-2xl font-bold italic">A</span>
          </div>
          <span className={clsx(
            "font-bold text-2xl tracking-tighter transition-colors duration-500",
            isHome ? "text-bnb-accent" : "text-bnb-cream"
          )}>
            AIRBnb
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={clsx(
                  'text-sm font-bold tracking-tight transition-all relative py-1 hover:text-bnb-accent group uppercase tracking-widest text-[11px]',
                  isActive ? 'text-bnb-accent' : 'text-bnb-silver/70'
                )}
              >
                {link.name}
                <span className={clsx(
                  'absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 bg-bnb-accent rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(235,94,40,0.5)]',
                  isActive ? 'w-4' : 'w-0 group-hover:w-2'
                )} />
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-6">
          <button className="p-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-bnb-accent rounded-full border-2 border-bnb-dark"></span>
          </button>
          <Link href="/login">
            <Button variant="secondary" size="md" className="btn-glass px-8 text-xs">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-bnb-cream" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-4">
          <div className="glass-panel rounded-[32px] p-8 space-y-6 animate-in slide-in-from-top-4 duration-300 shadow-2xl border-white/10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.href} 
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={clsx(
                    "block text-2xl font-bold transition-all",
                    isActive ? "text-bnb-accent translate-x-2" : "text-bnb-cream hover:text-bnb-accent"
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="pt-8 border-t border-white/5">
              <Link href="/login" onClick={() => setIsOpen(false)}>
                <Button className="btn-primary w-full py-5 text-lg">My Account</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
