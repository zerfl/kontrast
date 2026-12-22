import { describe, expect, it } from "vitest"

import { getSiteName, getSiteUrl } from "./siteConfig"

describe("getSiteUrl", () => {
  it("prefers SITE_URL, also on previews", () => {
    expect(
      getSiteUrl({
        SITE_URL: "https://example.com",
        VERCEL_ENV: "preview",
        VERCEL_URL: "abc.vercel.app",
      }),
    ).toBe("https://example.com")
  })

  it("uses the deployment host on previews", () => {
    expect(
      getSiteUrl({ SITE_URL: "", VERCEL_ENV: "preview", VERCEL_URL: "abc.vercel.app" }),
    ).toBe("https://abc.vercel.app")
  })

  it("throws in production and outside Vercel when SITE_URL is missing", () => {
    expect(() =>
      getSiteUrl({ VERCEL_ENV: "production", VERCEL_URL: "abc.vercel.app" }),
    ).toThrow("SITE_URL")
    expect(() => getSiteUrl({})).toThrow("SITE_URL")
  })
})

describe("getSiteName", () => {
  it("defaults to kontrast", () => {
    expect(getSiteName({ SITE_NAME: "" })).toBe("kontrast")
    expect(getSiteName({ SITE_NAME: "Other" })).toBe("Other")
  })
})
