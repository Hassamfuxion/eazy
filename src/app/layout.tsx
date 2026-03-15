
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { AppHeader } from '@/components/common/Header';
import { AppFooter } from '@/components/common/Footer';
import { Toaster } from "@/components/ui/toaster"
import { cn } from '@/lib/utils';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'EzInstall - Electronics on Installments',
  description: 'Pakistan’s Electronics Installment Hub',
};

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
  weight: ['400', '500', '600', '700'],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} dark`}>
      <body className={cn("animated-gradient")}>
        <div className="flex flex-col min-h-screen">
          <AppHeader />
          <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <AppFooter />
        </div>
        <Toaster />
        <Script src="https://cdn.lordicon.com/lordicon.js" />
      </body>
    </html>
  );
}
