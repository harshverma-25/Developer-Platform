'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { IInterview } from '@dev-platform/shared';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';
import Link from 'next/link';

export default function InterviewsPage() {
  const { isAuthenticated } = useAuthStore();
  const [interviews, setInterviews] = useState<IInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    time: '',
    duration: 60,
    maxStudents: 1,
  });
  const [creating, setCreating] = useState(false);

  const fetchInterviews = useCallback(async () => {
    try {
      const { data } = await api.get('/interview?status=upcoming');
      setInterviews(data.data.data);
    } catch {
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Sign in to create an interview'); return; }
    setCreating(true);
    try {
      await api.post('/interview/create', form);
      toast.success('Interview created! 🎉');
      setShowCreate(false);
      setForm({ title: '', description: '', time: '', duration: 60, maxStudents: 1 });
      fetchInterviews();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error?.response?.data?.error || 'Failed to create interview');
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Mock Interviews
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Practice with real developers via live video sessions
          </p>
        </div>
        <button
          id="create-interview-btn"
          onClick={() => setShowCreate(true)}
          className="btn-primary text-sm"
        >
          🎙️ Host Interview
        </button>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="card w-full max-w-lg p-6 animate-slide-up">
            <h2 className="text-lg font-bold mb-5">Create Mock Interview</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Interview Title</label>
                <input className="input" placeholder="e.g. Backend SDE-2 Mock" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="label">Description <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                <textarea className="input resize-none" rows={2} placeholder="Topics covered, experience level..."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Date & Time</label>
                  <input type="datetime-local" className="input" value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Duration (min)</label>
                  <input type="number" className="input" min={15} max={180} value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) })} required />
                </div>
              </div>
              <div>
                <label className="label">Max Students: {form.maxStudents}</label>
                <input type="range" min={1} max={5} value={form.maxStudents}
                  onChange={(e) => setForm({ ...form, maxStudents: parseInt(e.target.value) })}
                  className="w-full accent-purple-600" />
                <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  <span>1 (1-on-1)</span><span>5 (Group)</span>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Interview'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-5">
              <div className="h-5 w-64 skeleton rounded mb-2" />
              <div className="h-4 w-40 skeleton rounded" />
            </div>
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">🎙️</div>
          <h2 className="text-lg font-semibold mb-2">No upcoming interviews</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Be the first to host a mock interview session!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv) => (
            <article key={iv._id} className="card card-glow p-5 animate-fade-in">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{iv.title}</h2>
                    <span className="badge badge-green text-xs">Upcoming</span>
                  </div>
                  {iv.description && (
                    <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{iv.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs flex-wrap" style={{ color: 'var(--text-muted)' }}>
                    <span>🕒 {formatDate(iv.time)}</span>
                    <span>⏱️ {iv.duration} min</span>
                    <span>👥 {iv.applicants?.length || 0}/{iv.maxStudents} spots</span>
                    <span>👤 by {iv.interviewer.name}</span>
                  </div>
                </div>
                <Link href={`/interviews/${iv._id}`} className="btn-primary text-sm flex-shrink-0">
                  Apply
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
