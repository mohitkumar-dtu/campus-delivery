/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/Places/:path*', destination: 'https://raw.githubusercontent.com/mohitkumar-dtu/campus-delivery/main/Public/Places/:path*' },
      { source: '/images/:path*', destination: 'https://raw.githubusercontent.com/mohitkumar-dtu/campus-delivery/main/Public/images/:path*' },
    ];
  },
};
export default nextConfig;
