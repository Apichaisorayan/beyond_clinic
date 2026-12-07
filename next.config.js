/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // สำหรับ Cloudflare Pages
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
}

module.exports = nextConfig
