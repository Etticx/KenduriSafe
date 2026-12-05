import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// self-hosted by next/font, exposed as CSS variables for globals.css
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--font-mono' });

export const metadata = {
  title: 'SecureKenduri',
  description: 'Book verified kenduri caterers with protected, staged payments.',
};

export default function RootLayout({ children }) {
  return (
    // data-scroll-behavior keeps the smooth scroll (globals.css) working through Next.js link clicks
    <html lang="en" className={`${inter.variable} ${mono.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
