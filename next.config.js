/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@turbopuffer/turbopuffer'],
  },
}

module.exports = nextConfig
