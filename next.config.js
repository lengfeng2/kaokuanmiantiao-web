/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      phaser3spectorjs: false,
    };
    return config;
  },
};

module.exports = nextConfig
