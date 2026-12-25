import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "भनक · Bhanak",
    short_name: "Bhanak",
    description: "Scam call warning for elders and their families.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "hi",
    background_color: "#fbf7ef",
    theme_color: "#211b52",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
