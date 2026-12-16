/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['ui-avatars.com', 'sedconsultas.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async redirects() {
    return [
      // rota antiga do diploma
      { source: '/resultado', destination: '/validar', permanent: false },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/portal.html' },
        { source: '/selecao', destination: '/selecao.html' },
        { source: '/validar', destination: '/diploma.html' },
        { source: '/validar/:codigo', destination: '/diploma.html?documentacao=:codigo' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
}

module.exports = nextConfig
