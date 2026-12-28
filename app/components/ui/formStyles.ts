/**
 * Shared design system for the resume forms.
 * Change these classes in one place to restyle every form section.
 * Colors use the theme CSS variables, so they follow the current theme.
 */
export const formStyles = {
    /** Outer wrapper of a form section. */
    section: "flex flex-col gap-6 px-2 py-4 sm:px-4",
    /** Card that wraps one item of a repeatable section. */
    card: "rounded-xl border border-[var(--color-border-secondary)] bg-[var(--color-bg-primary)] p-4 shadow-xs transition-shadow duration-200 hover:shadow-sm sm:p-5",
    /** Stack of fields inside one card. */
    itemBody: "flex flex-col gap-4",
    /** Row of fields that aligns to the top, so labels stay on one line. */
    fieldRow: "flex flex-col gap-4 @2xl:flex-row @2xl:items-start",
    /** Row of fields followed by a delete button, aligned to the inputs. */
    actionRow: "flex flex-col gap-3 @2xl:flex-row @2xl:items-end",
    /** One field followed by a delete button. */
    fieldWithAction: "flex items-end gap-3",
    /** Optional section checkbox surface. */
    optionRow: "flex items-center rounded-lg border border-[var(--color-border-secondary)] bg-[var(--color-bg-secondary)] px-3.5 py-3",
    /** Info callout for section helper text. */
    infoCallout: "flex items-start gap-2.5 rounded-lg border border-[var(--color-border-secondary)] bg-[var(--color-bg-secondary)] p-3.5 text-[var(--color-text-tertiary)]",
    /** Icon-only action button sizing (color comes from buttonColors). */
    iconButton: "inline-flex size-10 shrink-0 items-center justify-center rounded-lg",
    /** Full width dashed button to add a new item. */
    addBlockButton: "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] px-4 py-3 text-sm font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-brand)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)] active:scale-[0.99]",
    /** Small secondary button to add a nested item. */
    addInlineButton: "inline-flex w-max items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium shadow-xs",
    /** Nested list of repeatable inner fields (for example missions). */
    nestedList: "flex flex-col gap-3",
} as const;
