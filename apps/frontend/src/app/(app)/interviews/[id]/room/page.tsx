'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';

// Dynamically import LiveKit to avoid SSR issues
const LiveKitRoom = dynamic(
  () => import('@livekit/components-react').then((m) => m.LiveKitRoom),
  { ssr: false }
);
const VideoConference = dynamic(
  () => import('@livekit/components-react').then((m) => m.VideoConference),
  { ssr: false }
);

export default function InterviewRoomPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [token, setToken] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  const fetchToken = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error('Sign in to join the interview');
      router.push('/login');
      return;
    }
    try {
      const { data } = await api.post(`/interview/${id}/token`);
      setToken(data.data.token);
      setRoomName(data.data.room);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      const msg = e?.response?.data?.error || 'Failed to get room access';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated, router]);

  useEffect(() => {
    fetchToken();
  }, [fetchToken]);

  const handleDisconnect = () => {
    toast.success('Left the interview room');
    router.push(`/interviews/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center animate-fade-in">
          <div className="text-5xl mb-4 animate-pulse">🎙️</div>
          <h2 className="text-xl font-bold mb-2">Connecting to interview room...</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Setting up your secure video connection
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
        <div className="card p-8 max-w-md text-center animate-fade-in">
          <div className="text-5xl mb-4">🚫</div>
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button onClick={() => router.push(`/interviews/${id}`)} className="btn-primary">
            Back to Interview
          </button>
        </div>
      </div>
    );
  }

  if (!token || !livekitUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
        <div className="card p-8 max-w-md text-center">
          <div className="text-5xl mb-4">⚙️</div>
          <h2 className="text-xl font-bold mb-2">LiveKit Not Configured</h2>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            Add <code className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-secondary)', color: 'var(--accent-primary)' }}>
              NEXT_PUBLIC_LIVEKIT_URL
            </code> to your environment variables.
          </p>
          <button onClick={() => router.push('/interviews')} className="btn-secondary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col" style={{ background: '#0a0a0a' }}>
      {/* Room Header */}
      <div
        className="glass flex items-center justify-between px-6 py-3 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}
          />
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            {connected ? 'Live Interview' : 'Connecting...'} — {roomName}
          </span>
          {user && (
            <span className="badge badge-purple text-xs">
              {user.name}
            </span>
          )}
        </div>
        <button
          id="leave-room-btn"
          onClick={() => {
            if (confirm('Leave the interview room?')) handleDisconnect();
          }}
          className="btn-secondary text-sm px-4 py-1.5"
          style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
        >
          🚪 Leave Room
        </button>
      </div>

      {/* LiveKit Room */}
      <div className="flex-1 overflow-hidden">
        <LiveKitRoom
          token={token}
          serverUrl={livekitUrl}
          connect={true}
          video={true}
          audio={true}
          onDisconnected={handleDisconnect}
          onConnected={() => setConnected(true)}
          style={{ height: '100%' }}
          data-lk-theme="default"
        >
          <VideoConference />

          {/* @livekit/components-styles is imported globally */}
          <style>{`
            :root {
              --lk-bg: #0a0a0f;
              --lk-bg2: #111118;
              --lk-bg3: #16161f;
              --lk-border-color: #2a2a3d;
              --lk-control-bg: #16161f;
              --lk-accent: #7c3aed;
            }
          `}</style>
        </LiveKitRoom>
      </div>
    </div>
  );
}
