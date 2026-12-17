/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  experimental: {
    // Only matters on your own computer, where videos are sent through the
    // app. On Vercel they go straight to the Blob store.
    proxyClientMaxBodySize: "210mb",
  },
};

export default nextConfig;
