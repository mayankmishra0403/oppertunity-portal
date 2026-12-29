// PostHog analytics configuration (Project ID 756801, US Cloud).
// phc_... is a public write-only project API key designed for client-side analytics.
// Environment variables (NEXT_PUBLIC_POSTHOG_KEY / NEXT_PUBLIC_POSTHOG_HOST) override defaults at build time.

export const POSTHOG_KEY =
  process.env.NEXT_PUBLIC_POSTHOG_KEY || "phc_nzVg8Y5ky8YQxLMsFCGRKex72PVpaeMcivXKzKctRBfB";

export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
