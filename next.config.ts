import type { NextConfig } from "next";

const imageBase = process.env.R2_PUBLIC_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    remotePatterns: imageBase ? [new URL(imageBase.replace(/\/+$/, "") + "/imoveis/**")] : [],
  },
  partialPrefetching: true,
  experimental: {
    proxyClientMaxBodySize: "11mb",
  },
};

export default nextConfig;
