import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/store/provider';
import { Navbar } from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'VisionCare Pro',
  description: 'Eye Care Hospital with E-commerce Integration',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Navbar />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
