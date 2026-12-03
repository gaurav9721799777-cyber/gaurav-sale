/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    disableStaticImages: true,
  },
};

module.exports = nextConfig;
