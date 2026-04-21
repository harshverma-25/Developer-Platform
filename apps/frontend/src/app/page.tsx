import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen" style={{ background: 'var(--gradient-hero)' }}>
      {/* Navigation */}
      <nav className="glass sticky top-0 z-50 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="container-main flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }}>
              DP
            </div>
            <span className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>DevPlatform</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost">Sign In</Link>
            <Link href="/register" className="btn-primary">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container-main pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 badge badge-purple mb-6">
          <span>✨</span>
          <span>AI-Powered Resume Analysis</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          Where Developers{' '}
          <span className="gradient-text">Grow Together</span>
        </h1>
        <p className="text-xl max-w-2xl mx-auto mb-10" style={{ color: 'var(--text-secondary)' }}>
          Share your resume, get instant AI-powered ATS scores, receive community feedback,
          and practice mock interviews with experienced developers.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link href="/register" className="btn-primary text-base px-8 py-3 animate-pulse-glow">
            Start for Free
          </Link>
          <Link href="/feed" className="btn-secondary text-base px-8 py-3">
            Browse Feed
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16">
          {[
            { value: '10K+', label: 'Resumes Analyzed' },
            { value: '500+', label: 'Mock Interviews' },
            { value: '98%', label: 'Satisfaction Rate' },
          ].map((stat) => (
            <div key={stat.label} className="card p-4">
              <div className="text-2xl font-bold gradient-text">{stat.value}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container-main py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything you need to <span className="gradient-text">land your dream job</span>
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: '📄',
              title: 'Resume Feed',
              desc: 'Post your resume to the community and get real-world feedback from developers.',
            },
            {
              icon: '🤖',
              title: 'AI ATS Score',
              desc: 'Get instant ATS analysis powered by Google Gemini with actionable improvements.',
            },
            {
              icon: '❤️',
              title: 'Community',
              desc: 'Like, comment, and upvote resumes. Engage with a developer community.',
            },
            {
              icon: '🎙️',
              title: 'Mock Interviews',
              desc: 'Join live video mock interviews hosted by experienced developers via LiveKit.',
            },
          ].map((feature) => (
            <div key={feature.title} className="card card-glow p-6 animate-fade-in">
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-main py-20 text-center">
        <div className="card card-glow p-12 max-w-2xl mx-auto" style={{ background: 'rgba(124, 58, 237, 0.05)', borderColor: 'rgba(124, 58, 237, 0.3)' }}>
          <h2 className="text-3xl font-bold mb-4">Ready to stand out?</h2>
          <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>
            Join thousands of developers sharing resumes and preparing for interviews.
          </p>
          <Link href="/register" className="btn-primary text-base px-10 py-3">
            Create Your Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8" style={{ borderColor: 'var(--border)' }}>
        <div className="container-main text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          © 2026 DevPlatform. Built for developers, by developers.
        </div>
      </footer>
    </main>
  );
}
