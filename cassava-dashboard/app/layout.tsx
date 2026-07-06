import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cassava Health Diagnostic',
  description: 'Minimalist cassava disease dashboard for FastAPI inference.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
