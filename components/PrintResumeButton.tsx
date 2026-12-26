"use client";

import React from "react";

export function PrintResumeButton() {
    function handlePrint() {
        if (typeof window !== "undefined") {
            window.print();
        }
    }

    return (
        <button
            type="button"
            onClick={handlePrint}
            className="no-print min-h-[42px] w-full cursor-pointer rounded-md border border-[var(--border)] bg-[var(--card)] px-4 py-2 font-serif text-xs tracking-[0.14em] uppercase text-[var(--foreground)] transition-colors duration-200 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] active:scale-[0.99] sm:pointer-fine:min-h-0 sm:w-auto sm:py-1.5"
        >
            Print / Save as PDF
        </button>
    );
}
