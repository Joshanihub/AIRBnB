import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AIRBnb - Book Your Stay",
  description: "Modern BnB booking platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-primary text-text-main min-h-screen flex flex-col`}>
        <Navbar />
        {/* main container removed padding to allow Hero to be edge-to-edge */}
        <main className="flex-grow pt-0">
          {children}
        </main>
        
        <footer className="bg-secondary/10 border-t border-secondary/20 py-16 px-6 sm:px-10 lg:px-16">
          <div className="max-w-[1600px] mx-auto w-full">
            <div className="grid md:grid-cols-4 gap-12 mb-16 text-sm">
              <div className="col-span-1 md:col-span-2">
                <span className="text-accent font-bold text-2xl mb-4 block">AIRBnb</span>
                <p className="text-text-main/70 max-w-sm leading-relaxed">
                  Experience modern hospitality with our premium booking platform. 
                  Designed for comfort, built for luxury. Your perfect stay is just a click away.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-secondary">Company</h4>
                <ul className="space-y-3 text-text-main/80">
                  <li><a href="#" className="hover:text-accent transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Contact</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-secondary">Legal</h4>
                <ul className="space-y-3 text-text-main/80">
                  <li><a href="#" className="hover:text-accent transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Terms of Service</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Refund Policy</a></li>
                </ul>
              </div>
            </div>
            <div className="pt-10 border-t border-secondary/20 text-center text-secondary text-xs font-medium">
              © 2024 AIRBnb Clone. Designed with premium glassmorphism.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
