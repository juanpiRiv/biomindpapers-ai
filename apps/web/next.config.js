/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@biomind/ui", "@biomind/supabase", "@biomind/ai"],
  serverExternalPackages: ["pdf-parse"],
};

module.exports = nextConfig;
