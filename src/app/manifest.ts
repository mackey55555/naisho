import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "naisho — 回答は、幹事だけが開ける。",
    short_name: "naisho",
    description: "誰が来られないかは、誰にも見えない日程調整。",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F6F9",
    theme_color: "#F5F6F9",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
