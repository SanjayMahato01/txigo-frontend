import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  webpack(config) {
    config.ignoreWarnings = [/./]; // Ignores all Webpack warnings
    return config;
  },
images: {
  remotePatterns: ([
    new URL('http://localhost:5001/**'),
    process.env.NEXT_PUBLIC_baseURL && new URL(`${process.env.NEXT_PUBLIC_baseURL}/**`)
  ]).filter(Boolean) as URL[],
},
};

export default nextConfig;
