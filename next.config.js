/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { typedRoutes: true, optimizePackageImports: ['@supabase/supabase-js'] }
};
module.exports = nextConfig;
