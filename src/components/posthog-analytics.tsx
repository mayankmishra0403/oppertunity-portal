"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { POSTHOG_HOST, POSTHOG_KEY } from "@/lib/posthog";

// Module-level guard: posthog.init() initializes asynchronously (remote config), so
// `posthog.__loaded` stays false for a short window and must not be used as the init guard.
let initStarted = false;

/**
 * Initializes PostHog once on the client and captures `$pageview` on initial load
 * and on every App Router client-side navigation (pathname or query change).
 * Rendered inside <Suspense> so `useSearchParams` works with static export.
 */
export function PostHogAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!POSTHOG_KEY) return;

    const captureCurrentPage = () => {
      const qs = window.location.search;
      const currentUrl = window.location.origin + window.location.pathname + (qs ? `?${qs}` : "");
      if (lastTrackedUrl.current === currentUrl) return;
      lastTrackedUrl.current = currentUrl;
      posthog.capture("$pageview");
    };

    if (!initStarted) {
      initStarted = true;
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        defaults: "2025-05-24",
        capture_pageview: false, // captured manually below for App Router navigations
        capture_pageleave: true,
        autocapture: true,
        person_profiles: "identified_only",
        loaded: (ph) => {
          // Expose instance for debugging via browser DevTools (window.posthog).
          (window as Window & { posthog?: typeof ph }).posthog = ph;
          // Capture landing pageview only after PostHog async init finishes.
          captureCurrentPage();
        },
      });
      return;
    }

    if (posthog.__loaded) {
      captureCurrentPage();
    }
  }, [pathname, searchParams]);

  return null;
}
