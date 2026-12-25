/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep old links working.
  async redirects() {
    return [
      { source: '/about', destination: '/#about', permanent: false },
      { source: '/projects', destination: '/#projects', permanent: false },
      { source: '/blog', destination: '/blogs', permanent: false },
    ];
  },
};

module.exports = nextConfig;
