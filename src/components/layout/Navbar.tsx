'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Menu, X, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';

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
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 px-4 sm:px-8 lg:px-12 ${
      scrolled ? 'py-3' : 'py-6'
    }`}>
      <div className={`glass rounded-[24px] px-8 h-20 flex items-center justify-between transition-all duration-500 w-full mx-auto ${
        scrolled ? 'shadow-2xl border-secondary/40' : 'border-secondary/20'
      }`}>
        <Link href="/" className="flex items-center gap-4 group">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20 group-hover:rotate-6 transition-transform">
            <span className="text-primary text-2xl font-bold italic">A</span>
          </div>
          <span className="text-text-main font-bold text-2xl tracking-tighter">AIRBnb</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-12">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={`text-sm font-bold tracking-tight transition-all relative py-1 hover:text-accent group ${
                pathname === link.href ? 'text-accent' : 'text-text-main/70'
              }`}
            >
              {link.name}
              <span className={`absolute bottom-0 left-0 h-0.5 bg-accent transition-all duration-300 ${
                pathname === link.href ? 'w-full' : 'w-0 group-hover:w-full'
              }`} />
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-6">
          <button className="p-2 text-text-main/50 hover:text-accent transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-primary"></span>
          </button>
          <Link href="/login">
            <Button variant="secondary" size="md" className="rounded-full px-8 font-bold shadow-xl shadow-dark/10">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-text-main" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-4">
          <div className="glass rounded-[32px] p-8 space-y-8 animate-in slide-in-from-top-4 duration-300 shadow-2xl border-secondary/30">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block text-2xl font-bold text-text-main hover:text-accent transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-8 border-t border-secondary/20">
              <Link href="/login" onClick={() => setIsOpen(false)}>
                <Button className="w-full rounded-[20px] py-5 text-lg">My Account</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
