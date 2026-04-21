import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '@livekit/components-styles';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'DevPlatform — Where Developers Grow Together',
  description:
    'Share your resume, get AI-powered ATS scores, receive community feedback, and practice mock interviews with developers worldwide.',
  keywords: 'developer platform, resume review, ATS score, mock interview, tech interview prep',
  authors: [{ name: 'Developer Platform' }],
  openGraph: {
    title: 'DevPlatform — Where Developers Grow Together',
    description: 'Share your resume, get AI-powered ATS scores, and practice mock interviews.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#16161f',
              color: '#f0f0ff',
              border: '1px solid #2a2a3d',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#f0f0ff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#f0f0ff' },
            },
          }}
        />
      </body>
    </html>
  );
}
