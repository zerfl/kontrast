/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Allow the v0 preview VM hosts to reach Next.js dev resources (HMR, RSC payloads).
  // Without this, Next.js 16 blocks cross-origin dev requests and the page fails to hydrate,
  // which makes the UI look rendered but completely non-interactive.
  allowedDevOrigins: ["*.vusercontent.net", "*.v0.app", "*.vercel.app"],
}

export default nextConfig
