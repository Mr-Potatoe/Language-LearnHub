import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Language LearnHub",
    short_name: "LearnHub",
    description: "Learn Arabic, Urdu and Hindi in short interactive lessons.",
    id: "/",
    start_url: "/learn",
    scope: "/",
    display: "standalone",
    background_color: "#eef4f3",
    theme_color: "#0b6b70",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Continue learning", url: "/learn" },
      { name: "Practice", url: "/practice" },
    ],
    categories: ["education"],
    lang: "en",
    dir: "ltr",
  };
}
