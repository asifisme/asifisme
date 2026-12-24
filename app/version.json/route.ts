import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

export function GET(): Response {
    const payload = {
        buildId: process.env.NEXT_PUBLIC_BUILD_ID || "v1",
        edition: siteConfig.edition,
    };

    return new Response(JSON.stringify(payload), {
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
        },
    });
}
