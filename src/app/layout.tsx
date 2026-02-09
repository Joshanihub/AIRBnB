import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/hooks/useAuth";
import { Providers } from "./providers";
import { LanguageDetectionPrompt } from "@/components/common/LanguageDetectionPrompt";
import { AdminLoginWrapper } from "@/components/admin/AdminLoginWrapper";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BNB Global SaaS — Future of Hospitality",
  description: "Experience-driven, trust-first hospitality platform for the global market.",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
      </head>
      <body className={`${inter.className} bg-bnb-dark text-bnb-cream selection:bg-bnb-accent selection:text-white`}>
        <AuthProvider>
          <Providers>
            <AdminLoginWrapper />
            <Header />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
