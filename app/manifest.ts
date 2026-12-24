import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { withBasePath } from "@/lib/utils";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: `${siteConfig.name} — ${siteConfig.subtitle}`,
        short_name: siteConfig.name,
        description: siteConfig.description,
        start_url: withBasePath("/"),
        display: "standalone",
        background_color: "#010102",
        theme_color: "#010102",
        icons: [
            {
                src: withBasePath("/favicon.ico"),
                sizes: "any",
                type: "image/x-icon",
            },
        ],
    };
}
