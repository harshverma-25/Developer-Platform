'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';

const navItems = [
  { href: '/feed', label: 'Feed', icon: '📰' },
  { href: '/upload', label: 'Upload Resume', icon: '📤' },
  { href: '/interviews', label: 'Interviews', icon: '🎙️' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, clearAuth } = useAuthStore();

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out successfully');
    router.push('/');
  };

  return (
    <nav
      className="glass sticky top-0 z-50 border-b"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="container-main flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            }}
          >
            DP
          </div>
          <span className="font-bold text-lg hidden sm:block" style={{ color: 'var(--text-primary)' }}>
            DevPlatform
          </span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              className="btn-ghost text-sm"
              style={{
                color: pathname === item.href ? 'var(--accent-primary)' : 'var(--text-secondary)',
                background: pathname === item.href ? 'var(--accent-glow)' : 'transparent',
              }}
            >
              <span className="hidden sm:inline">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {user.name.split(' ')[0]}
                  </span>
                </Link>
              </div>
              <button
                id="logout-btn"
                onClick={handleLogout}
                className="btn-secondary text-sm px-3 py-2"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost text-sm">Sign In</Link>
              <Link href="/register" className="btn-primary text-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
