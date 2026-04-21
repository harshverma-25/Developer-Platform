'use client';

import { IResumePost } from '@dev-platform/shared';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import Link from 'next/link';

interface ResumeCardProps {
  post: IResumePost;
  onUpdate?: (post: IResumePost) => void;
}

function getAtsColor(score: number) {
  if (score >= 75) return 'ats-score-high';
  if (score >= 50) return 'ats-score-medium';
  return 'ats-score-low';
}

export default function ResumeCard({ post, onUpdate }: ResumeCardProps) {
  const { isAuthenticated, user } = useAuthStore();
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [comment, setComment] = useState('');
  const [localPost, setLocalPost] = useState(post);
  const [submitting, setSubmitting] = useState(false);

  const hasLiked = isAuthenticated && user && localPost.likes.includes(user._id);
  const hasUpvoted = isAuthenticated && user && localPost.upvotes.includes(user._id);

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Sign in to like posts'); return; }
    try {
      const { data } = await api.post(`/resume/${localPost._id}/like`);
      setLocalPost((p) => ({
        ...p,
        likes: data.data.liked
          ? [...p.likes, user!._id]
          : p.likes.filter((id) => id !== user!._id),
      }));
    } catch { toast.error('Failed to like post'); }
  };

  const handleUpvote = async () => {
    if (!isAuthenticated) { toast.error('Sign in to upvote posts'); return; }
    try {
      const { data } = await api.post(`/resume/${localPost._id}/upvote`);
      setLocalPost((p) => ({
        ...p,
        upvotes: data.data.upvoted
          ? [...p.upvotes, user!._id]
          : p.upvotes.filter((id) => id !== user!._id),
      }));
    } catch { toast.error('Failed to upvote post'); }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    if (!isAuthenticated) { toast.error('Sign in to comment'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/resume/${localPost._id}/comment`, { text: comment });
      setLocalPost((p) => ({ ...p, comments: [...p.comments, data.data] }));
      setComment('');
      toast.success('Comment added!');
    } catch { toast.error('Failed to add comment');
    } finally { setSubmitting(false); }
  };

  return (
    <article className="card card-glow animate-fade-in overflow-hidden">
      {/* Header */}
      <div className="p-5 pb-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }}
          >
            {localPost.user.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              {localPost.user.name}
            </div>
            <div className="text-xs capitalize badge badge-purple mt-0.5">
              {localPost.user.role}
            </div>
          </div>
        </div>
        {localPost.atsScore !== undefined && (
          <div className={`ats-score-ring ${getAtsColor(localPost.atsScore)}`}>
            {localPost.atsScore}
          </div>
        )}
      </div>

      {/* Caption */}
      {localPost.caption && (
        <div className="px-5 pt-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {localPost.caption}
        </div>
      )}

      {/* PDF Preview */}
      <div className="mx-5 mt-4 rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ background: 'var(--bg-secondary)' }}
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📄</span>
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Resume.pdf</span>
          </div>
          <a
            href={localPost.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs px-3 py-1.5"
          >
            View PDF
          </a>
        </div>
        {/* AI Keywords */}
        {localPost.aiKeywords && localPost.aiKeywords.length > 0 && (
          <div className="px-4 py-3 border-t flex flex-wrap gap-1.5" style={{ borderColor: 'var(--border)' }}>
            {localPost.aiKeywords.slice(0, 6).map((kw) => (
              <span key={kw} className="badge badge-purple text-xs">{kw}</span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 py-4 flex items-center gap-4 border-t mt-4" style={{ borderColor: 'var(--border)' }}>
        <button
          id={`like-${localPost._id}`}
          onClick={handleLike}
          className="btn-ghost text-sm gap-1.5"
          style={{ color: hasLiked ? '#f43f5e' : 'var(--text-secondary)' }}
        >
          {hasLiked ? '❤️' : '🤍'} {localPost.likes.length}
        </button>
        <button
          id={`upvote-${localPost._id}`}
          onClick={handleUpvote}
          className="btn-ghost text-sm gap-1.5"
          style={{ color: hasUpvoted ? 'var(--warning)' : 'var(--text-secondary)' }}
        >
          {hasUpvoted ? '⬆️' : '↑'} {localPost.upvotes.length}
        </button>
        <button
          id={`comment-${localPost._id}`}
          onClick={() => setShowCommentBox(!showCommentBox)}
          className="btn-ghost text-sm gap-1.5"
        >
          💬 {localPost.comments.length}
        </button>
        <Link
          href={`/resume/${localPost._id}`}
          className="btn-ghost text-xs ml-auto"
          style={{ color: 'var(--accent-primary)' }}
        >
          View Analysis →
        </Link>
      </div>

      {/* Comment Box */}
      {showCommentBox && (
        <div className="px-5 pb-5 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          {localPost.comments.slice(-2).map((c, i) => (
            <div key={i} className="flex gap-2 mb-3">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: 'var(--accent-secondary)' }}>
                {c.user?.name?.charAt(0) || '?'}
              </div>
              <div>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {c.user?.name}
                </span>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{c.text}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <input
              className="input text-sm py-2 flex-1"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleComment()}
            />
            <button
              onClick={handleComment}
              className="btn-primary text-sm px-4 py-2"
              disabled={submitting}
            >
              Post
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
