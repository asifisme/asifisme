import { execSync } from "node:child_process";
import type { NextConfig } from "next";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

function resolveBuildId(): string {
    const explicit =
        process.env.NEXT_PUBLIC_BUILD_ID || process.env.GITHUB_SHA || "";
    if (explicit.trim()) {
        return explicit.trim().slice(0, 12);
    }
    try {
        const sha = execSync("git rev-parse --short=12 HEAD", {
            stdio: ["ignore", "pipe", "ignore"],
        })
            .toString()
            .trim();
        if (sha) return sha;
    } catch {
        // Fallback when git metadata is unavailable
    }
    return "v1";
}

const nextConfig: NextConfig = {
    // The idle badge sat on top of the Mission button; errors still appear
    devIndicators: false,
    output: "export",
    ...(basePath ? { basePath, assetPrefix: basePath } : {}),
    env: {
        NEXT_PUBLIC_BUILD_ID: resolveBuildId(),
    },
    images: {
        unoptimized: true,
    },
    trailingSlash: true,
};

export default nextConfig;
