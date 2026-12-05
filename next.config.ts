import type { NextConfig } from "next";

/** The Express API (PromptToInvoice-Backend). Browsers only talk to this app; /api/* is proxied there. */
if (process.env.VERCEL && !process.env.BACKEND_URL) {
  // Without it the /api rewrite would point at localhost and every API call would 404 in production.
  throw new Error(
    "BACKEND_URL is not set. Add it in Vercel → Settings → Environment Variables (e.g. https://your-api.vercel.app) for Production and Preview, then redeploy.",
  );
}
const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4000").trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
