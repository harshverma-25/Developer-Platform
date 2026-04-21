'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import ResumeCard from '@/components/ResumeCard';
import { IResumePost } from '@dev-platform/shared';
import Link from 'next/link';

export default function FeedPage() {
  const [posts, setPosts] = useState<IResumePost[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPosts = useCallback(async (pageNum: number, append = false) => {
    try {
      const { data } = await api.get(`/resume/feed?page=${pageNum}&limit=10`);
      const newPosts = data.data.data as IResumePost[];
      setPosts((prev) => (append ? [...prev, ...newPosts] : newPosts));
      setHasMore(data.data.hasMore);
    } catch {
      // silent fail - could show error toast
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    setLoadingMore(true);
    fetchPosts(nextPage, true);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Resume Feed
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Discover and support developers in the community
          </p>
        </div>
        <Link href="/upload" className="btn-primary text-sm">
          📤 Post Resume
        </Link>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full skeleton" />
                <div className="flex-1">
                  <div className="h-4 w-32 skeleton mb-2 rounded" />
                  <div className="h-3 w-20 skeleton rounded" />
                </div>
              </div>
              <div className="h-20 skeleton rounded-xl mb-4" />
              <div className="h-10 skeleton rounded" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="text-lg font-semibold mb-2">No resumes yet</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Be the first to share your resume with the community!
          </p>
          <Link href="/upload" className="btn-primary">Upload Your Resume</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <ResumeCard key={post._id} post={post} />
          ))}

          {hasMore && (
            <div className="text-center pt-4">
              <button
                id="load-more-btn"
                onClick={loadMore}
                className="btn-secondary"
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
