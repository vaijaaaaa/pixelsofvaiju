/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Resized images are kept for a month instead of being made again.
  images: { minimumCacheTTL: 60 * 60 * 24 * 30 },
};

export default nextConfig;
