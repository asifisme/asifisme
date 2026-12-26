"use client";

import React, { useEffect, useRef, useState } from "react";

interface CopyEmailButtonProps {
    email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    async function handleCopy() {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(email);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = email;
                textarea.setAttribute("readonly", "");
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }

            setCopied(true);
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
            timerRef.current = setTimeout(() => {
                setCopied(false);
            }, 2200);
        } catch {
            setCopied(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={
                copied
                    ? "Email address copied to clipboard"
                    : `Copy ${email} to clipboard`
            }
            className="ml-2 inline-flex min-h-[34px] cursor-pointer items-center px-1 font-serif text-xs tracking-[0.06em] text-[var(--ink-muted)] transition-colors duration-200 hover:text-[var(--ink-bright)] sm:pointer-fine:min-h-0 sm:px-0"
        >
            <span aria-live="polite">{copied ? "[copied]" : "[copy]"}</span>
        </button>
    );
}
