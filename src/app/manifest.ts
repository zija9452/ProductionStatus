import type { MetadataRoute } from "next";

/**
 * Makes the app installable (owner 2026-11-26): each production department's tablet runs it as its own full-screen app,
 * pinned so staff cannot leave it. It opens at /app: a signed-in staff user goes to their role's default page, a
 * customer to the portal, anyone else to the staff login.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "J&S Sportswear Portal",
    short_name: "J&S Portal",
    description: "Mockups, orders and production status for J&S Sportswear.",
    id: "/app",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    // No theme_color (owner 2026-11-26): the phone's status bar and bottom bar keep the device's own default.
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
