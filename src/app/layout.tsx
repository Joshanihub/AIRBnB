import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { AuthProvider } from "@/hooks/useAuth";
import Link from 'next/link';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AIRBnb - Premium Coastal Retreats",
  description: "Experience luxury and comfort in our hand-picked coastal retreats. Book your stay today.",
  icons: '/favicon.png',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-bnb-dark text-bnb-cream min-h-screen flex flex-col selection:bg-bnb-accent/30 selection:text-bnb-cream`}>
        <AuthProvider>
          <Navbar />
          <main id="main-content" className="flex-grow pt-0">
            {children}
          </main>
          
          <footer className="bg-black/20 border-t border-white/5 py-20 px-6 sm:px-10 lg:px-16">
            <div className="max-w-[1400px] mx-auto w-full">
              <div className="grid md:grid-cols-4 gap-16 mb-20 text-sm">
                <div className="col-span-1 md:col-span-2">
                  <span className="text-bnb-accent font-bold text-3xl mb-6 block tracking-tighter">AIRBnb</span>
                  <p className="text-bnb-silver/60 max-w-sm leading-relaxed text-base">
                    Experience modern hospitality with our premium booking platform. 
                    Designed for comfort, built for luxury. Your perfect stay is just a click away.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold mb-8 uppercase text-[10px] tracking-[0.2em] text-bnb-silver/40">Navigation</h4>
                  <ul className="space-y-4 text-bnb-silver/80 text-base">
                    <li><Link href="/rooms" className="hover:text-bnb-accent transition-colors">Browse Stays</Link></li>
                    <li><Link href="/experiences" className="hover:text-bnb-accent transition-colors">Discover Adventures</Link></li>
                    <li><Link href="/reviews" className="hover:text-bnb-accent transition-colors">Guest Stories</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-8 uppercase text-[10px] tracking-[0.2em] text-bnb-silver/40">Support</h4>
                  <ul className="space-y-4 text-bnb-silver/80 text-base">
                    <li><Link href="/support" className="hover:text-bnb-accent transition-colors">Help Center</Link></li>
                    <li><Link href="/support" className="hover:text-bnb-accent transition-colors">Privacy Policy</Link></li>
                    <li><Link href="/support" className="hover:text-bnb-accent transition-colors">Terms of Use</Link></li>
                  </ul>
                </div>
              </div>
              <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <p className="text-bnb-silver/30 text-xs font-medium tracking-wide">
                  © 2024 AIRBnb Coastal Retreats. All rights reserved.
                </p>
                <div className="flex gap-8">
                  <a href="#" className="text-bnb-silver/30 hover:text-bnb-accent transition-colors text-xs">Instagram</a>
                  <a href="#" className="text-bnb-silver/30 hover:text-bnb-accent transition-colors text-xs">Twitter</a>
                  <a href="#" className="text-bnb-silver/30 hover:text-bnb-accent transition-colors text-xs">Facebook</a>
                </div>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
