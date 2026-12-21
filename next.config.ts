import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // El panel de la fundación vivía en /admin.
  redirects: async () => [{ source: "/admin", destination: "/fundacion", permanent: false }],
  // La landing es una página estática en public/landing.
  rewrites: async () => [{ source: "/landing", destination: "/landing/index.html" }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
