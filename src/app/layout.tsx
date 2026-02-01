import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/hooks/useAuth";
import { ShareModalProvider } from "@/hooks/useShareModal";
import { GlobalShareModal } from "@/components/GlobalShareModal";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BNB Global SaaS — Future of Hospitality",
  description: "Experience-driven, trust-first hospitality platform for the global market.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} bg-bnb-dark text-bnb-cream selection:bg-bnb-accent selection:text-white`}>
        <AuthProvider>
          <ShareModalProvider>
            <Providers>
              <Header />
              <main className="min-h-screen">
                {children}
              </main>
              <Footer />
              <GlobalShareModal />
            </Providers>
          </ShareModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
