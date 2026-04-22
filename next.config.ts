import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://157.180.29.248:8090/api/:path*",
      },
      {
        source: "/uploads/:path*",
        destination: "http://157.180.29.248:8090/uploads/:path*",
      },
    ];
  },
};

export default withNextIntl(nextConfig);