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
            className="no-print min-h-[42px] w-full cursor-pointer rounded-none border border-[var(--ink)] px-4 py-2 font-serif text-xs tracking-[0.14em] uppercase text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--ink)] hover:text-[var(--bg)] active:scale-[0.99] sm:min-h-0 sm:w-auto sm:py-1.5"
        >
            Print / Save as PDF
        </button>
    );
}
