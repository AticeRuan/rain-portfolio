/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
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
  // the packages are painted on the server from these pictures
  outputFileTracingIncludes: { '/**': ['./public/assets/projects/**'] },
}

export default nextConfig
