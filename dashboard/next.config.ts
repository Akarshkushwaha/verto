import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/deploys/:path*",
        destination: "/dashboard/history",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
