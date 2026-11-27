import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Virtual Study Partner 2.0",
    short_name: "VSP 2.0",
    description: "Plan smarter. Learn faster. Achieve more.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#10131C",
    theme_color: "#7464E9",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
