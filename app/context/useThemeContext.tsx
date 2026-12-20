"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useLayoutEffect, useState } from "react";

type Theme= "light" | "dark";

type ThemeContextType= {
    theme: Theme;
    toggleTheme: ()=> void;
};

const ThemeContext= createContext<ThemeContextType|null>(null);
const STORAGE_KEY= "theme";
const useIsomorphicLayoutEffect= typeof window!== "undefined" ? useLayoutEffect : useEffect;

function getSystemTheme(): Theme {
    if (typeof window=== "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
    const root= document.documentElement;
    const isDark= theme=== "dark";
    root.classList.toggle("dark", isDark);
    root.classList.toggle("dark-mode", isDark);
    root.style.colorScheme= theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme]= useState<Theme>("light");

    useIsomorphicLayoutEffect(()=> {
        const stored= window.localStorage.getItem(STORAGE_KEY);
        const initial= stored=== "dark" || stored=== "light" ? stored : getSystemTheme();
        setTheme(initial);
        applyTheme(initial);

        const media= window.matchMedia("(prefers-color-scheme: dark)");
        const onChange= (event: MediaQueryListEvent)=> {
            if (window.localStorage.getItem(STORAGE_KEY)) return;
            const next: Theme= event.matches ? "dark" : "light";
            setTheme(next);
            applyTheme(next);
        };
        media.addEventListener("change", onChange);
        return ()=> media.removeEventListener("change", onChange);
    }, []);

    const toggleTheme= useCallback(()=> {
        setTheme((current)=> {
            const next: Theme= current=== "dark" ? "light" : "dark";
            window.localStorage.setItem(STORAGE_KEY, next);
            applyTheme(next);
            return next;
        });
    }, []);

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>
        {children}
    </ThemeContext.Provider>;
}

export default function useTheme() {
    const context= useContext(ThemeContext);
    if (!context) throw new Error("Theme context used outside provider!");
    return context;
}
