'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { IResumePost } from '@dev-platform/shared';
import toast from 'react-hot-toast';

function ATSMeter({ score }: { score: number }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 75 ? 'Excellent' : score >= 50 ? 'Average' : 'Needs Work';
  return (
    <div className="card p-6">
      <h2 className="font-semibold mb-4 text-lg">ATS Score</h2>
      <div className="flex items-center gap-4 mb-4">
        <div className="text-5xl font-bold" style={{ color }}>{score}</div>
        <div>
          <div className="font-semibold" style={{ color }}>{label}</div>
          <div className="text-sm" style={{ color: 'var(--text-muted)' }}>out of 100</div>
        </div>
      </div>
      <div className="w-full rounded-full h-3" style={{ background: 'var(--bg-secondary)' }}>
        <div
          className="h-3 rounded-full transition-all duration-1000"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default function ResumeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [post, setPost] = useState<IResumePost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/resume/${id}`);
        setPost(data.data);
      } catch {
        toast.error('Resume not found');
        router.push('/feed');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetch();
  }, [id, router]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-8 w-48 skeleton rounded" />
        <div className="card p-6"><div className="h-32 skeleton rounded" /></div>
        <div className="card p-6"><div className="h-40 skeleton rounded" /></div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 flex-wrap">
        <button onClick={() => router.back()} className="btn-ghost text-sm">← Back</button>
        <div>
          <h1 className="text-xl font-bold">{post.user.name}&apos;s Resume</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {new Date(post.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
          </p>
        </div>
      </div>

      {/* ATS Score */}
      {post.atsScore !== undefined && <ATSMeter score={post.atsScore} />}

      {/* AI Feedback */}
      {post.aiFeedback && (
        <div className="card p-6">
          <h2 className="font-semibold mb-3 text-lg">🤖 AI Feedback</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {post.aiFeedback}
          </p>
        </div>
      )}

      {/* Keywords & Issues */}
      <div className="grid md:grid-cols-2 gap-4">
        {post.aiKeywords && post.aiKeywords.length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold mb-3">✅ Detected Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {post.aiKeywords.map((kw) => (
                <span key={kw} className="badge badge-green text-xs">{kw}</span>
              ))}
            </div>
          </div>
        )}
        {post.aiIssues && post.aiIssues.length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold mb-3">⚠️ Issues Found</h3>
            <ul className="space-y-2">
              {post.aiIssues.map((issue, i) => (
                <li key={i} className="flex gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--warning)' }}>•</span> {issue}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* PDF Link */}
      <div className="card p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📄</span>
          <div>
            <div className="font-medium text-sm">Resume PDF</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>View or download the original file</div>
          </div>
        </div>
        <a href={post.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
          Open PDF
        </a>
      </div>
    </div>
  );
}
