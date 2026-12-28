/**
 * Central palette for every button in the app.
 * Change a color here once and all buttons that use the variant update.
 */

/** Shared base classes for native <button> elements. */
export const buttonBase = "cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]";

/** Color variants for native <button> elements and form action buttons. */
export const buttonColors = {
    primary: "bg-black text-white active:bg-red-500",
    danger: "border border-red-200 bg-red-50 text-red-600 hover:border-red-300 hover:bg-red-100 active:bg-red-200 dark:border-red-900 dark:bg-red-950/60 dark:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950",
    subtle: "border border-[var(--color-border-secondary)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]",
} as const;

export type ButtonColor = keyof typeof buttonColors;

/** Color variants for the Untitled UI Button (header actions). */
export const responsiveButtonColors = {
    primary: "bg-green-400 hover:bg-black transition-colors duration-300",
} as const;
