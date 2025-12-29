import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DJ.LIVE - Generative Radio Station',
  description: 'An AI-powered generative radio station with intuitive vibe controls. Experience endless, evolving electronic music tailored to your mood.',
  keywords: ['generative music', 'AI radio', 'electronic music', 'ambient', 'techno', 'lo-fi', 'DJ'],
  authors: [{ name: 'DJ.LIVE' }],
  openGraph: {
    title: 'DJ.LIVE - Generative Radio Station',
    description: 'Experience endless, evolving electronic music tailored to your mood.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DJ.LIVE - Generative Radio Station',
    description: 'Experience endless, evolving electronic music tailored to your mood.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#030303',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased noise-overlay">
        {children}
      </body>
    </html>
  );
}
