'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { IResumePost } from '@dev-platform/shared';
import ResumeCard from '@/components/ResumeCard';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface ProfileStats {
  totalPosts: number;
  totalLikes: number;
  totalUpvotes: number;
  avgAtsScore: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const [posts, setPosts] = useState<IResumePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ProfileStats>({
    totalPosts: 0,
    totalLikes: 0,
    totalUpvotes: 0,
    avgAtsScore: 0,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/resume/feed?limit=50`);
        const myPosts = (data.data.data as IResumePost[]).filter(
          (p) => p.user._id === user?._id
        );
        setPosts(myPosts);

        const totalLikes = myPosts.reduce((sum, p) => sum + p.likes.length, 0);
        const totalUpvotes = myPosts.reduce((sum, p) => sum + p.upvotes.length, 0);
        const atsScores = myPosts
          .filter((p) => p.atsScore !== undefined)
          .map((p) => p.atsScore as number);
        const avgAts = atsScores.length
          ? Math.round(atsScores.reduce((a, b) => a + b, 0) / atsScores.length)
          : 0;

        setStats({
          totalPosts: myPosts.length,
          totalLikes,
          totalUpvotes,
          avgAtsScore: avgAts,
        });
      } catch {
        toast.error('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAuthenticated, user, router]);

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out');
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-start gap-5 flex-wrap">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {user.name}
              </h1>
              <span className="badge badge-purple capitalize">{user.role}</span>
            </div>
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
              {user.email}
            </p>
            <div className="flex gap-2 flex-wrap">
              <Link href="/upload" className="btn-primary text-sm">
                📤 Upload Resume
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm">
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mt-6 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
          {[
            { label: 'Resumes', value: stats.totalPosts, icon: '📄' },
            { label: 'Avg ATS', value: stats.avgAtsScore ? `${stats.avgAtsScore}` : '—', icon: '🤖' },
            { label: 'Likes', value: stats.totalLikes, icon: '❤️' },
            { label: 'Upvotes', value: stats.totalUpvotes, icon: '⬆️' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-xl mb-0.5">{s.icon}</div>
              <div className="text-lg font-bold gradient-text">{s.value}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Posts */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          My Resumes
        </h2>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {stats.totalPosts} {stats.totalPosts === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="card p-5">
              <div className="h-24 skeleton rounded" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="font-semibold mb-2">No resumes posted yet</h3>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Upload your first resume to get AI feedback and community reactions!
          </p>
          <Link href="/upload" className="btn-primary">Upload Resume</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <ResumeCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
