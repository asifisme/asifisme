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
            className="no-print group fixed top-[max(0.875rem,env(safe-area-inset-top))] right-[max(0.875rem,env(safe-area-inset-right))] z-30 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[var(--ink)]/80 bg-[#170608]/92 px-3 py-2 font-serif text-[11px] tracking-[0.1em] uppercase text-[#ff7b7b] shadow-[0_0_22px_rgba(245,66,66,0.3)] backdrop-blur-md transition-all duration-200 hover:border-[var(--ink-bright)] hover:bg-[#24090c]/95 hover:text-[#ffd0d0] hover:shadow-[0_0_32px_rgba(255,115,115,0.48)] active:scale-[0.97] sm:top-7 sm:right-8 sm:min-h-[42px] sm:gap-2.5 sm:px-4 sm:text-xs sm:tracking-[0.12em]"
        >
            {isPlaying ? (
                <>
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[#060607]">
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
                            className="audio-invite-pulse absolute inset-0 rounded-full border border-[var(--ink-bright)]"
                        />
                        <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink)] text-[#060607] transition-transform duration-200 group-hover:scale-105">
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
