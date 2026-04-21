'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App error:', error);
  }, [error]);

  return (
    <div className="min-h-64 flex items-center justify-center p-8">
      <div className="card p-10 max-w-md text-center animate-fade-in">
        <div className="text-5xl mb-4">💥</div>
        <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
          {error.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn-primary">Try Again</button>
          <Link href="/feed" className="btn-secondary">Go to Feed</Link>
        </div>
      </div>
    </div>
  );
}
