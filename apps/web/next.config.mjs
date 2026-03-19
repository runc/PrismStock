/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@prismstock/ui", "@prismstock/types", "@prismstock/api-client"],
};

export default nextConfig;
