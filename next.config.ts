/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/**',
      },
    ],
  },
  serverExternalPackages: ['@distube/ytdl-core', 'fluent-ffmpeg', '@ffmpeg-installer/ffmpeg'],
};

module.exports = nextConfig;