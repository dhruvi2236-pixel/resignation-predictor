import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HR Analytics POC',
  description: 'Human Resource Analytics dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
