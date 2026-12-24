"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { withRuntimeBasePath } from "@/lib/utils";

interface AmbientAudioContextValue {
    isPlaying: boolean;
    trackTitle: string;
    toggle: () => void;
}

const TARGET_VOLUME = 0.36;
const FADE_IN_MS = 550;
const FADE_OUT_MS = 500;
const LOOP_WRAP_EPSILON_SEC = 0.14;
const AUDIO_PATHS = [
    "/audio/calm-nocturne.mp3?v=4",
    "/audio/calm-nocturne.ogg?v=4",
] as const;

interface SynthPadHandle {
    ctx: AudioContext;
    master: GainNode;
    oscillators: OscillatorNode[];
}

const AmbientAudioContext = createContext<AmbientAudioContextValue | null>(
    null,
);

/**
 * Graceful zero-dependency Web Audio API warm ambient fallback pad
 * (low-passed Cmaj9 nocturnal drone) that runs infinitely until stopped,
 * used only if all local audio file sources fail to load or decode.
 */
function createFallbackSynthPad(): SynthPadHandle | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    filter.connect(master);
    master.connect(ctx.destination);

    // Warm Cmaj9 intervals (C3, G3, B3, D4, E4)
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    const oscillators = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        voiceGain.gain.value = idx === 0 ? 0.24 : 0.11;
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start();
        return osc;
    });

    return { ctx, master, oscillators };
}

export function AmbientAudioProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioCleanupRef = useRef<(() => void) | null>(null);
    const sourceIndexRef = useRef(0);
    const synthRef = useRef<SynthPadHandle | null>(null);
    const fadeRafRef = useRef<number | null>(null);
    const synthSuspendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );
    const playAttemptRef = useRef(0);
    const isStartingRef = useRef(false);
    // True continuously until the user explicitly stops/pauses playback
    const userWantsPlayRef = useRef(false);
    const modeRef = useRef<"file" | "synth">("file");

    const cancelFade = useCallback(() => {
        if (fadeRafRef.current !== null) {
            window.cancelAnimationFrame(fadeRafRef.current);
            fadeRafRef.current = null;
        }
    }, []);

    const clearSynthSuspendTimer = useCallback(() => {
        if (synthSuspendTimerRef.current !== null) {
            clearTimeout(synthSuspendTimerRef.current);
            synthSuspendTimerRef.current = null;
        }
    }, []);

    const rampHtmlVolume = useCallback(
        (
            audio: HTMLAudioElement,
            from: number,
            to: number,
            durationMs: number,
            onComplete?: () => void,
        ) => {
            cancelFade();
            const start = performance.now();
            try {
                audio.volume = from;
            } catch {
                // Ignore read-only volume on mobile Safari
            }

            const step = (now: number) => {
                const progress = Math.min(1, (now - start) / durationMs);
                const eased =
                    progress < 0.5
                        ? 2 * progress * progress
                        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                try {
                    audio.volume = Math.max(
                        0,
                        Math.min(1, from + (to - from) * eased),
                    );
                } catch {
                    // Ignore read-only volume on mobile Safari
                }
                if (progress < 1) {
                    fadeRafRef.current = window.requestAnimationFrame(step);
                } else {
                    fadeRafRef.current = null;
                    onComplete?.();
                }
            };

            fadeRafRef.current = window.requestAnimationFrame(step);
        },
        [cancelFade],
    );

    const startSynthFallback = useCallback(async () => {
        clearSynthSuspendTimer();
        modeRef.current = "synth";
        if (!synthRef.current) {
            synthRef.current = createFallbackSynthPad();
        }
        const synth = synthRef.current;
        if (!synth) return;

        if (synth.ctx.state === "suspended") {
            await synth.ctx.resume();
        }
        const now = synth.ctx.currentTime;
        synth.master.gain.cancelScheduledValues(now);
        synth.master.gain.setValueAtTime(
            Math.max(synth.master.gain.value, 0.0001),
            now,
        );
        synth.master.gain.exponentialRampToValueAtTime(0.14, now + 1.4);
        setIsPlaying(true);
    }, [clearSynthSuspendTimer]);

    const pauseSynth = useCallback(() => {
        clearSynthSuspendTimer();
        const synth = synthRef.current;
        if (!synth) return;
        const now = synth.ctx.currentTime;
        synth.master.gain.cancelScheduledValues(now);
        synth.master.gain.setValueAtTime(
            Math.max(synth.master.gain.value, 0.0001),
            now,
        );
        synth.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        synthSuspendTimerRef.current = setTimeout(() => {
            synthSuspendTimerRef.current = null;
            if (synth.ctx.state === "running") {
                void synth.ctx.suspend();
            }
        }, 600);
    }, [clearSynthSuspendTimer]);

    const getOrderedAudioUrls = useCallback((audio: HTMLAudioElement) => {
        const canPlayMp3 = audio.canPlayType("audio/mpeg") !== "";
        const paths = canPlayMp3
            ? [AUDIO_PATHS[0], AUDIO_PATHS[1]]
            : [AUDIO_PATHS[1], AUDIO_PATHS[0]];
        return paths.map((p) => withRuntimeBasePath(p));
    }, []);

    const ensureAudioElement = useCallback((): HTMLAudioElement => {
        if (audioRef.current) return audioRef.current;

        const audio = new Audio();
        audio.loop = true;
        audio.preload = "auto";
        audio.volume = 0;

        const urls = getOrderedAudioUrls(audio);
        sourceIndexRef.current = 0;
        audio.src = urls[0];

        // Seamless circular loop: wrap proactively right before MP3 padding tail
        const handleTimeUpdate = () => {
            if (!userWantsPlayRef.current || modeRef.current !== "file") return;
            if (
                Number.isFinite(audio.duration) &&
                audio.duration > 2 &&
                audio.currentTime >= audio.duration - LOOP_WRAP_EPSILON_SEC
            ) {
                audio.currentTime = 0;
                if (audio.paused) {
                    void audio.play().catch(() => {});
                }
            }
        };

        // Belt-and-suspenders restart if any browser still fires "ended"
        const handleEnded = () => {
            if (!userWantsPlayRef.current || modeRef.current !== "file") return;
            audio.currentTime = 0;
            audio.volume = TARGET_VOLUME;
            void audio.play().catch(() => {
                if (userWantsPlayRef.current) {
                    void startSynthFallback().catch(() => {});
                }
            });
        };

        // Recover from mid-playback errors (startup errors are handled in toggle)
        const handleError = () => {
            if (
                isStartingRef.current ||
                !userWantsPlayRef.current ||
                modeRef.current !== "file"
            ) {
                return;
            }
            const liveUrls = getOrderedAudioUrls(audio);
            if (sourceIndexRef.current + 1 < liveUrls.length) {
                sourceIndexRef.current += 1;
                audio.src = liveUrls[sourceIndexRef.current];
                audio.load();
                void audio
                    .play()
                    .then(() => {
                        if (userWantsPlayRef.current) {
                            setIsPlaying(true);
                            rampHtmlVolume(audio, 0, TARGET_VOLUME, FADE_IN_MS);
                        }
                    })
                    .catch(() => {
                        if (userWantsPlayRef.current) {
                            void startSynthFallback().catch(() => {
                                userWantsPlayRef.current = false;
                                setIsPlaying(false);
                            });
                        }
                    });
                return;
            }
            void startSynthFallback().catch(() => {
                userWantsPlayRef.current = false;
                setIsPlaying(false);
            });
        };

        audio.addEventListener("timeupdate", handleTimeUpdate);
        audio.addEventListener("ended", handleEnded);
        audio.addEventListener("error", handleError);

        audioCleanupRef.current = () => {
            audio.removeEventListener("timeupdate", handleTimeUpdate);
            audio.removeEventListener("ended", handleEnded);
            audio.removeEventListener("error", handleError);
        };

        audioRef.current = audio;
        return audio;
    }, [getOrderedAudioUrls, rampHtmlVolume, startSynthFallback]);

    // Auto-resume circular playback if a browser briefly paused it while backgrounded
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden || !userWantsPlayRef.current) return;
            if (modeRef.current === "file") {
                const audio = audioRef.current;
                if (audio && audio.paused) {
                    audio.volume = TARGET_VOLUME;
                    void audio.play().catch(() => {});
                }
            } else if (
                modeRef.current === "synth" &&
                synthRef.current &&
                synthRef.current.ctx.state === "suspended"
            ) {
                void synthRef.current.ctx.resume().catch(() => {});
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };
    }, []);

    const toggle = useCallback(() => {
        const attemptId = ++playAttemptRef.current;

        if (isPlaying) {
            userWantsPlayRef.current = false;
            setIsPlaying(false);
            if (modeRef.current === "synth") {
                pauseSynth();
                return;
            }
            const audio = audioRef.current;
            if (audio) {
                rampHtmlVolume(audio, audio.volume, 0, FADE_OUT_MS, () => {
                    if (!userWantsPlayRef.current) {
                        audio.pause();
                    }
                });
            }
            return;
        }

        userWantsPlayRef.current = true;
        const audio = ensureAudioElement();
        modeRef.current = "file";
        audio.loop = true;

        // If a previous load errored, reset to primary runtime-resolved source
        if (audio.error || !audio.src) {
            const urls = getOrderedAudioUrls(audio);
            sourceIndexRef.current = 0;
            audio.src = urls[0];
            audio.load();
        }

        audio.volume = 0;

        const playWithFallback = (urlIndex: number) => {
            isStartingRef.current = true;
            void audio
                .play()
                .then(() => {
                    isStartingRef.current = false;
                    if (
                        playAttemptRef.current !== attemptId ||
                        !userWantsPlayRef.current
                    ) {
                        audio.pause();
                        return;
                    }
                    setIsPlaying(true);
                    rampHtmlVolume(audio, 0, TARGET_VOLUME, FADE_IN_MS);
                })
                .catch(() => {
                    if (
                        playAttemptRef.current !== attemptId ||
                        !userWantsPlayRef.current
                    ) {
                        isStartingRef.current = false;
                        return;
                    }
                    const urls = getOrderedAudioUrls(audio);
                    if (urlIndex + 1 < urls.length) {
                        sourceIndexRef.current = urlIndex + 1;
                        audio.src = urls[urlIndex + 1];
                        audio.load();
                        playWithFallback(urlIndex + 1);
                        return;
                    }
                    isStartingRef.current = false;
                    void startSynthFallback().catch(() => {
                        if (playAttemptRef.current === attemptId) {
                            userWantsPlayRef.current = false;
                            setIsPlaying(false);
                        }
                    });
                });
        };

        playWithFallback(sourceIndexRef.current);
    }, [
        ensureAudioElement,
        getOrderedAudioUrls,
        isPlaying,
        pauseSynth,
        rampHtmlVolume,
        startSynthFallback,
    ]);

    useEffect(() => {
        return () => {
            userWantsPlayRef.current = false;
            cancelFade();
            clearSynthSuspendTimer();
            audioCleanupRef.current?.();
            audioCleanupRef.current = null;
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = "";
                audioRef.current = null;
            }
            if (synthRef.current) {
                for (const osc of synthRef.current.oscillators) {
                    try {
                        osc.stop();
                    } catch {
                        // Ignore already-stopped oscillators
                    }
                }
                void synthRef.current.ctx.close();
                synthRef.current = null;
            }
        };
    }, [cancelFade, clearSynthSuspendTimer]);

    const value = useMemo(
        () => ({
            isPlaying,
            trackTitle: "Gymnopédie No. 1 — Erik Satie (CC0)",
            toggle,
        }),
        [isPlaying, toggle],
    );

    return (
        <AmbientAudioContext.Provider value={value}>
            {children}
        </AmbientAudioContext.Provider>
    );
}

export function useAmbientAudio(): AmbientAudioContextValue {
    const context = useContext(AmbientAudioContext);
    if (!context) {
        throw new Error(
            "useAmbientAudio must be used within an AmbientAudioProvider",
        );
    }
    return context;
}
