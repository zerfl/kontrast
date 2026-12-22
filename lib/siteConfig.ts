type Env = Record<string, string | undefined>

export function getSiteUrl(env: Env): string {
  if (env.SITE_URL) return env.SITE_URL

  // Each Vercel preview has its own host, given without a protocol.
  if (env.VERCEL_ENV === "preview" && env.VERCEL_URL) {
    return `https://${env.VERCEL_URL}`
  }

  throw new Error("Missing required environment variable: SITE_URL")
}

export function getSiteName(env: Env): string {
  return env.SITE_NAME || "kontrast"
}
