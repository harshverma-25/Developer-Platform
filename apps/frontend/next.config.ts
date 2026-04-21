import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow cross-origin images from Cloudinary & Google avatars
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  // Transpile LiveKit packages so they work with Next.js
  transpilePackages: [
    'livekit-client',
    '@livekit/components-react',
    '@livekit/components-core',
  ],
  // Required for LiveKit WebRTC in Next.js
  webpack: (config) => {
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      bufferutil: 'commonjs bufferutil',
    });
    return config;
  },
};

export default nextConfig;
