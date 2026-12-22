"use client";

import useTheme from "@/app/context/useThemeContext";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";

export default function ThemeToggle() {
    const { theme, toggleTheme }= useTheme();
    const isDark= theme=== "dark";

    return <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
        className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-app-text-20 bg-app-surface p-0.5 transition-colors duration-300"
    >
        <span className="flex h-6 w-6 translate-x-0 items-center justify-center rounded-full bg-app-text text-app-surface transition-transform duration-300 dark:translate-x-5">
            <SunIcon className="h-4 w-4 dark:hidden" />
            <MoonIcon className="hidden h-4 w-4 dark:block" />
        </span>
    </button>;
};
