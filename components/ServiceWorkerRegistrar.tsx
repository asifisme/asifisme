"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { detectRuntimeBasePath, withRuntimeBasePath } from "@/lib/utils";

const CURRENT_BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || "v1";

/**
 * Registers the smart versioned Service Worker in production so repeat visits
 * and refreshes load instantly from local cache when nothing changed, while
 * silently detecting new deployments and offering a one-tap update refresh.
 */
export function ServiceWorkerRegistrar() {
    const [updateReady, setUpdateReady] = useState(false);
    const waitingWorkerRef = useRef<ServiceWorker | null>(null);
    const refreshingRef = useRef(false);

    useEffect(() => {
        if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
            return;
        }

        // Keep local `next dev` completely uncached so HMR is always instant
        const isLocalDev =
            process.env.NODE_ENV !== "production" &&
            (window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1");

        if (isLocalDev) {
            void navigator.serviceWorker
                .getRegistrations()
                .then((regs) => Promise.all(regs.map((r) => r.unregister())))
                .catch(() => {});
            return;
        }

        let registration: ServiceWorkerRegistration | null = null;
        let cancelled = false;
        // Only reload on controllerchange when upgrading an existing SW, never on first install
        const hadController = Boolean(navigator.serviceWorker.controller);

        const basePath = detectRuntimeBasePath();
        const scope = basePath ? `${basePath}/` : "/";
        const swUrl = withRuntimeBasePath("/sw.js");
        const versionUrl = withRuntimeBasePath("/version.json");

        const markWaiting = (worker: ServiceWorker | null) => {
            if (!worker || cancelled) return;
            waitingWorkerRef.current = worker;
            setUpdateReady(true);
        };

        const checkForNewDeployment = async () => {
            try {
                const res = await fetch(versionUrl, { cache: "no-store" });
                if (!res.ok) return;
                const data = (await res.json()) as { buildId?: string };
                if (
                    data.buildId &&
                    data.buildId !== CURRENT_BUILD_ID &&
                    registration
                ) {
                    await registration.update();
                }
            } catch {
                // Offline or transient network error — keep serving from cache cleanly
            }
        };

        const handleControllerChange = () => {
            if (!hadController || refreshingRef.current) return;
            refreshingRef.current = true;
            window.location.reload();
        };

        navigator.serviceWorker.addEventListener(
            "controllerchange",
            handleControllerChange,
        );

        void navigator.serviceWorker
            .register(swUrl, { scope, updateViaCache: "none" })
            .then((reg) => {
                if (cancelled) return;
                registration = reg;

                if (reg.waiting && navigator.serviceWorker.controller) {
                    markWaiting(reg.waiting);
                }

                reg.addEventListener("updatefound", () => {
                    const installing = reg.installing;
                    if (!installing) return;
                    installing.addEventListener("statechange", () => {
                        if (
                            installing.state === "installed" &&
                            navigator.serviceWorker.controller
                        ) {
                            markWaiting(installing);
                        }
                    });
                });

                void checkForNewDeployment();
            })
            .catch(() => {
                // Gracefully ignore SW registration failures in restricted contexts
            });

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                void checkForNewDeployment();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            cancelled = true;
            navigator.serviceWorker.removeEventListener(
                "controllerchange",
                handleControllerChange,
            );
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };
    }, []);

    const handleApplyUpdate = useCallback(() => {
        const waiting = waitingWorkerRef.current;
        if (waiting) {
            waiting.postMessage({ type: "SKIP_WAITING" });
        } else {
            window.location.reload();
        }
    }, []);

    if (!updateReady) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4.25rem))] left-1/2 z-40 -translate-x-1/2"
        >
            <button
                type="button"
                onClick={handleApplyUpdate}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[#4a4236] bg-[var(--card)]/95 px-4 py-1.5 font-serif text-xs tracking-[0.1em] uppercase text-[var(--foreground)] shadow-[0_10px_28px_rgba(0,0,0,0.82)] backdrop-blur-md transition-all duration-200 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] active:scale-[0.97]"
            >
                <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#7fa99b]"
                />
                <span>New Edition Ready · Refresh</span>
            </button>
        </div>
    );
}
