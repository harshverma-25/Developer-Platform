'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { IInterview } from '@dev-platform/shared';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';

export default function InterviewDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [interview, setInterview] = useState<IInterview | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/interview/${id}`);
        setInterview(data.data);
      } catch {
        toast.error('Interview not found');
        router.push('/interviews');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetch();
  }, [id, router]);

  const handleApply = async () => {
    if (!isAuthenticated) { toast.error('Sign in to apply'); router.push('/login'); return; }
    if (!resumeUrl.trim()) { toast.error('Resume URL is required'); return; }
    setApplying(true);
    try {
      await api.post('/interview/apply', { interviewId: id, resumeUrl });
      toast.success('Application submitted! 🎉');
      setShowApplyModal(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error?.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!isAuthenticated) { toast.error('Sign in to join'); return; }
    setJoining(true);
    try {
      await api.post(`/interview/${id}/token`);
      router.push(`/interviews/${id}/room`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error?.response?.data?.error || 'Cannot join this interview');
    } finally {
      setJoining(false);
    }
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const isInterviewer = interview && user && interview.interviewer._id === user._id;
  const hasApplied = interview && user && interview.applicants?.some(
    (a) => a.user._id === user._id
  );
  const isAccepted = interview && user && interview.applicants?.some(
    (a) => a.user._id === user._id && a.status === 'accepted'
  );
  const spotsLeft = interview
    ? interview.maxStudents - (interview.applicants?.length || 0)
    : 0;

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-8 w-48 skeleton rounded" />
        <div className="card p-8"><div className="h-48 skeleton rounded" /></div>
      </div>
    );
  }

  if (!interview) return null;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-4">
      {/* Back */}
      <button onClick={() => router.back()} className="btn-ghost text-sm">← Back to Interviews</button>

      {/* Main Card */}
      <div className="card p-6">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="badge badge-green">Upcoming</span>
              <span className="badge badge-purple">{interview.duration} min</span>
              {interview.maxStudents === 1 && <span className="badge badge-yellow">1-on-1</span>}
            </div>
            <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
              {interview.title}
            </h1>
            {interview.description && (
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                {interview.description}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { icon: '🕒', label: 'Date & Time', value: formatDate(interview.time) },
                { icon: '⏱️', label: 'Duration', value: `${interview.duration} minutes` },
                { icon: '👥', label: 'Spots', value: `${spotsLeft} of ${interview.maxStudents} available` },
                { icon: '👤', label: 'Host', value: interview.interviewer.name },
              ].map((item) => (
                <div key={item.label} className="rounded-lg p-3" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>{item.icon} {item.label}</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interviewer Avatar */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-2"
              style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }}>
              {interview.interviewer.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {interview.interviewer.name}
            </div>
            <div className="text-xs badge badge-purple mt-1">Interviewer</div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="card p-5 flex flex-wrap gap-3 items-center">
        {isInterviewer ? (
          <button
            id="join-room-btn"
            onClick={handleJoinRoom}
            className="btn-primary flex-1"
            disabled={joining}
          >
            {joining ? '⏳ Joining...' : '🎙️ Start Interview Room'}
          </button>
        ) : isAccepted ? (
          <button
            id="join-room-btn"
            onClick={handleJoinRoom}
            className="btn-primary flex-1"
            disabled={joining}
          >
            {joining ? '⏳ Joining...' : '🎙️ Join Interview Room'}
          </button>
        ) : hasApplied ? (
          <div className="flex-1 text-center">
            <span className="badge badge-yellow text-sm px-4 py-2">⏳ Application Pending</span>
            <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              Waiting for interviewer to accept your application
            </p>
          </div>
        ) : spotsLeft > 0 ? (
          <button
            id="apply-btn"
            onClick={() => setShowApplyModal(true)}
            className="btn-primary flex-1"
          >
            ✋ Apply to Interview
          </button>
        ) : (
          <div className="flex-1 text-center">
            <span className="badge badge-red text-sm px-4 py-2">🔒 Interview Full</span>
          </div>
        )}
      </div>

      {/* Applicants (visible to interviewer) */}
      {isInterviewer && interview.applicants && interview.applicants.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Applicants ({interview.applicants.length})</h2>
          <div className="space-y-3">
            {interview.applicants.map((applicant, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: 'var(--accent-secondary)' }}>
                  {applicant.user.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    {applicant.user.name}
                  </div>
                  <a href={applicant.resumeUrl} target="_blank" rel="noopener noreferrer"
                    className="text-xs truncate block" style={{ color: 'var(--accent-primary)' }}>
                    View Resume →
                  </a>
                </div>
                <span className={`badge text-xs ${
                  applicant.status === 'accepted' ? 'badge-green' :
                  applicant.status === 'rejected' ? 'badge-red' : 'badge-yellow'
                }`}>
                  {applicant.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowApplyModal(false); }}>
          <div className="card w-full max-w-md p-6 animate-slide-up">
            <h2 className="text-lg font-bold mb-1">Apply to Interview</h2>
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
              Paste the URL of your resume from the platform
            </p>
            <div className="space-y-4">
              <div>
                <label className="label">Resume URL</label>
                <input
                  id="apply-resume-url"
                  type="url"
                  className="input"
                  placeholder="https://..."
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                />
                <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                  Upload your resume on the platform first, then paste the PDF URL here
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button
                  id="submit-apply-btn"
                  onClick={handleApply}
                  className="btn-primary flex-1"
                  disabled={applying}
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
