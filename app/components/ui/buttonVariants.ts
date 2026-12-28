/**
 * Central palette for every button in the app.
 * Change a color here once and all buttons that use the variant update.
 */

/** Shared base classes for native <button> elements. */
export const buttonBase = "cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

/** Color variants for native <button> elements and form action buttons. */
export const buttonColors = {
    primary: "bg-app-button text-app-button-text active:bg-app-danger",
    danger: "bg-app-danger text-app-danger-foreground active:bg-app-surface active:text-app-text",
    subtle: "border border-app-text-20 bg-app-surface text-app-text hover:bg-app-text-10",
} as const;

export type ButtonColor = keyof typeof buttonColors;

export type ResponsiveButtonVariant = "primary" | "secondary" | "tertiary";

/** Color variants for the Untitled UI Button (header actions and Compile button). */
export const responsiveButtonColors: Record<ResponsiveButtonVariant, string> = {
    primary: "bg-app-button-primary text-app-button-primary-foreground hover:bg-app-button-primary-hover hover:text-app-button-primary-hover-foreground",
    secondary: "bg-app-button-secondary text-app-button-secondary-foreground hover:bg-app-button-secondary-hover hover:text-app-button-secondary-hover-foreground",
    tertiary: "bg-app-button-tertiary text-app-button-tertiary-foreground ring-1 ring-inset ring-app-button-tertiary-border hover:bg-app-button-tertiary-hover hover:text-app-button-tertiary-hover-foreground",
};
