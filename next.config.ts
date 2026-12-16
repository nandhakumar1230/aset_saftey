import type { NextConfig } from "next";
import optimizedImageRedirects from "./lib/optimized-image-redirects.json";

const isStaticExport = process.env.STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  // Two root layouts (public site and admin): unmatched addresses use app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  ...(isStaticExport
    ? {
        output: "export" as const,
        images: { unoptimized: true },
      }
    : {
        async redirects() {
          return [
            ...optimizedImageRedirects.map(({ source, destination }) => ({
              source,
              destination,
              permanent: true as const,
            })),
            {
              source: "/aviation/dgca-exam-preparation",
              destination: "/aviation/dgca-ground-classes",
              permanent: true,
            },
            { source: "/blogs", destination: "/blog", permanent: true },
            { source: "/blogs/:slug", destination: "/blog/:slug", permanent: true },
            {
              source: "/:page(home2|home3|old-home)",
              destination: "/",
              permanent: true,
            },
          ];
        },
      }),
};

export default nextConfig;
