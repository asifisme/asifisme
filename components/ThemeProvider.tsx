"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";

export type Theme = "dark";

interface ThemeContextValue {
    theme: Theme;
    setTheme: (next: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const noop = useCallback(() => {}, []);

    const value = useMemo<ThemeContextValue>(
        () => ({ theme: "dark", setTheme: noop, toggleTheme: noop }),
        [noop],
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
