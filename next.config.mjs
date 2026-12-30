/** @type {import('next').NextConfig} */
const nextConfig = {
  // the Fridge's first address
  redirects: async () => [{ source: '/fridge', destination: '/social', permanent: true }],
  images: {
    // Firebase says nothing of how long a picture may be kept, and one that is
    // replaced gets a new address there; so its small versions are kept a month
    minimumCacheTTL: 60 * 60 * 24 * 31,
    domains: ['firebasestorage.googleapis.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/v0/b/rain-portfolio.firebasestorage.app/**',
      },
      { protocol: 'https', hostname: 'i.ytimg.com', port: '', pathname: '/vi/**' },
    ],
  },
}

export default nextConfig
