import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/hi",
    name: "Opportunity — Sarkari Naukri, Result aur Yojana",
    short_name: "Opportunity",
    description:
      "सरकारी नौकरी, रिजल्ट, एडमिट कार्ड और योजनाओं की जानकारी — सीधे आधिकारिक सरकारी स्रोतों से, हिन्दी और English में। Independent info portal, govt website nahi hai.",
    start_url: "/hi",
    scope: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#12315b",
    lang: "hi",
    dir: "ltr",
    categories: ["education", "news", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "Naukri Bharti",
        short_name: "Jobs",
        description: "Latest sarkari naukri aur bharti updates",
        url: "/hi/jobs",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Sarkari Result",
        short_name: "Results",
        description: "Latest sarkari results aur merit lists",
        url: "/hi/results",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Admit Card",
        short_name: "Admit Card",
        description: "Admit card aur exam city updates",
        url: "/hi/admit-cards",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Kanya Sumangala Yojana",
        short_name: "Kanya Yojana",
        description: "UP Kanya Sumangala guide — official sources",
        url: "/hi/schemes/mukhyamantri-kanya-sumangala-yojana-guide",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
