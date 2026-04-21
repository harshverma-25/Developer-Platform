'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

export default function UploadPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<'idle' | 'uploading' | 'analyzing' | 'done'>('idle');

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) {
      setFile(accepted[0]);
      toast.success('PDF selected! ✅');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: (files) => {
      const err = files[0]?.errors[0];
      if (err?.code === 'file-too-large') toast.error('File too large. Max size is 5MB.');
      else toast.error('Only PDF files are accepted.');
    },
  });

  const handleUpload = async () => {
    if (!file) { toast.error('Please select a PDF file'); return; }
    if (!isAuthenticated) { toast.error('Please sign in to upload'); router.push('/login'); return; }

    setUploading(true);
    setProgress('uploading');

    const formData = new FormData();
    formData.append('resume', file);
    if (caption) formData.append('caption', caption);

    try {
      setTimeout(() => setProgress('analyzing'), 2000);

      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setProgress('done');
      toast.success('Resume uploaded and analyzed! 🎉');
      setTimeout(() => router.push(`/resume/${data.data._id}`), 800);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error?.response?.data?.error || 'Upload failed');
      setProgress('idle');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Upload Resume
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Share your resume with the community and get AI-powered ATS analysis
        </p>
      </div>

      <div className="card p-6 space-y-6">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          id="pdf-dropzone"
          className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
          style={{
            borderColor: isDragActive ? 'var(--accent-primary)' : file ? 'var(--success)' : 'var(--border)',
            background: isDragActive
              ? 'var(--accent-glow)'
              : file
              ? 'rgba(16, 185, 129, 0.05)'
              : 'var(--bg-secondary)',
          }}
        >
          <input {...getInputProps()} id="pdf-input" />
          {file ? (
            <>
              <div className="text-4xl mb-3">📄</div>
              <p className="font-semibold" style={{ color: 'var(--success)' }}>{file.name}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                {(file.size / 1024).toFixed(0)} KB — Click to change
              </p>
            </>
          ) : isDragActive ? (
            <>
              <div className="text-4xl mb-3">📥</div>
              <p className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                Drop your PDF here!
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-3">📤</div>
              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Drag & drop your resume PDF
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                or click to browse — Max 5MB
              </p>
            </>
          )}
        </div>

        {/* Caption */}
        <div>
          <label className="label" htmlFor="caption">
            Caption <span style={{ color: 'var(--text-muted)' }}>(optional)</span>
          </label>
          <textarea
            id="caption"
            className="input resize-none"
            rows={3}
            placeholder="Tell the community about your experience level, role target, or anything you'd like feedback on..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={500}
          />
          <div className="text-right text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {caption.length}/500
          </div>
        </div>

        {/* Progress */}
        {uploading && (
          <div className="card p-4 space-y-3">
            {[
              { key: 'uploading', label: '📤 Uploading to Cloudinary...', done: progress !== 'uploading' },
              { key: 'analyzing', label: '🤖 Analyzing with Gemini AI...', done: progress === 'done' },
              { key: 'done', label: '✅ Analysis complete!', done: false },
            ].map((step) => (
              <div key={step.key} className="flex items-center gap-3 text-sm">
                <div
                  className={`w-2 h-2 rounded-full ${
                    progress === step.key ? 'animate-pulse' : step.done ? '' : 'opacity-30'
                  }`}
                  style={{
                    background:
                      step.done || progress === step.key
                        ? 'var(--success)'
                        : 'var(--border-light)',
                  }}
                />
                <span style={{ color: step.done || progress === step.key ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <button
          id="upload-submit"
          onClick={handleUpload}
          className="btn-primary w-full py-3 text-base"
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading & Analyzing...' : '🚀 Upload & Analyze Resume'}
        </button>

        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          Your resume will be visible to the community. AI analysis is powered by Google Gemini.
        </p>
      </div>
    </div>
  );
}
