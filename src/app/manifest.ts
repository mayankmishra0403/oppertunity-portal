import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Opportunity — सरकारी नौकरी, रिजल्ट और योजनाएं",
    short_name: "Opportunity",
    description:
      "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और सरकारी योजनाओं की नवीनतम सूचनाएं — सीधे आधिकारिक सरकारी स्रोतों से, हिन्दी और English में।",
    start_url: "/hi",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0c1f4a",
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
        src: "/logo-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
