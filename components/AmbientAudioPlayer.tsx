"use client";

import React from "react";
import { useAmbientAudio } from "@/components/AmbientAudioProvider";

/**
 * Mobile-first, eye-catching persistent top-right calm music control.
 * Respects mobile safe-area insets and scales cleanly from 320px phones to
 * ultrawide desktops while keeping continuous playback across chapters.
 */
export function AmbientAudioPlayer() {
    const { isPlaying, trackTitle, toggle } = useAmbientAudio();

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={isPlaying}
            aria-label={
                isPlaying
                    ? `Stop calm looping music (${trackTitle})`
                    : `Play calm looping music (${trackTitle})`
            }
            title={
                isPlaying
                    ? `Looping continuously: ${trackTitle} — click to stop`
                    : `Play on continuous loop: ${trackTitle}`
            }
            className="no-print group fixed top-[max(0.875rem,env(safe-area-inset-top))] right-[max(0.875rem,env(safe-area-inset-right))] z-30 inline-flex min-h-[40px] pointer-coarse:min-h-[44px] short:top-3 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/92 px-3 py-2 font-serif text-xs tracking-[0.1em] uppercase text-[var(--foreground)] shadow-[0_8px_24px_rgba(0,0,0,0.68)] backdrop-blur-md transition-all duration-200 hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--ink-bright)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.82)] active:scale-[0.97] sm:top-7 sm:right-8 sm:min-h-[42px] sm:gap-2.5 sm:px-4 sm:tracking-[0.12em]"
        >
            {isPlaying ? (
                <>
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)]">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            className="h-2.5 w-2.5 shrink-0"
                        >
                            <rect
                                x="3.5"
                                y="2.5"
                                width="2.8"
                                height="11"
                                rx="0.5"
                            />
                            <rect
                                x="9.7"
                                y="2.5"
                                width="2.8"
                                height="11"
                                rx="0.5"
                            />
                        </svg>
                    </span>
                    <span
                        aria-hidden="true"
                        className="flex h-3.5 items-end gap-[2.5px]"
                    >
                        <span className="eq-bar eq-bar-1 w-[2px] bg-current" />
                        <span className="eq-bar eq-bar-2 w-[2px] bg-current" />
                        <span className="eq-bar eq-bar-3 w-[2px] bg-current" />
                    </span>
                    <span className="font-medium">Playing</span>
                </>
            ) : (
                <>
                    <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
                        <span
                            aria-hidden="true"
                            className="audio-invite-pulse absolute inset-0 rounded-full border border-[var(--primary)]/70"
                        />
                        <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] transition-transform duration-200 group-hover:scale-105">
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 16 16"
                                fill="currentColor"
                                className="ml-0.5 h-2.5 w-2.5 shrink-0"
                            >
                                <path d="M4.2 2.6a.6.6 0 0 1 .9-.52l8.1 5.4a.6.6 0 0 1 0 1.04l-8.1 5.4a.6.6 0 0 1-.9-.52V2.6Z" />
                            </svg>
                        </span>
                    </span>
                    <span className="font-medium">
                        Play
                        <span className="hidden min-[380px]:inline">
                            {" "}
                            Music
                        </span>
                    </span>
                </>
            )}
        </button>
    );
}
