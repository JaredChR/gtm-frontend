import type { MetadataRoute } from "next";

function siteUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/tareas",
        "/calendario",
        "/etiquetas",
        "/perfil",
        "/admin",
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
