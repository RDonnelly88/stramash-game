import type { MetadataRoute } from "next";

/** What a phone needs to put the site on its home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stramash",
    short_name: "Stramash",
    description: "Four Scottish football games a day.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#5b2a9d",
    theme_color: "#5b2a9d",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
