/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/.well-known/appspecific/:path*",
        headers: [
          { key: "Content-Type", value: "application/x-pem-file" },
          { key: "Cache-Control", value: "public, max-age=300" },
        ],
      },
    ];
  },
};
module.exports = nextConfig;
