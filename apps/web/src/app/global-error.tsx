'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

// ============================================ TYPES ============================================

interface IGlobalErrorProps {
  error: Error & { digest?: string };
}

// ============================================ COMPONENT ============================================

const GlobalError = ({ error }: IGlobalErrorProps) => {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#0F1013',
          color: '#ECECF1',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <main style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>Something went wrong</h1>

          <p style={{ color: '#9B9CA8', marginBottom: 24 }}>
            The error has been reported. Try reloading the page.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              background: '#F2B63C',
              color: '#0B0C0E',
              border: 0,
              borderRadius: 999,
              padding: '10px 20px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
};

export default GlobalError;
