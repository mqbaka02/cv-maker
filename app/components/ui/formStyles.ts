/**
 * Shared design system for the resume forms.
 * Change these classes in one place to restyle every form section.
 * Colors use the app theme variables, so they follow light and dark themes.
 */
export const formStyles = {
    /** Outer wrapper of a form section. */
    section: "flex flex-col gap-6 px-2 py-4 sm:px-4",
    /** Card that wraps one item of a repeatable section. */
    card: "rounded-xl border border-app-text-10 bg-app-surface p-4 shadow-xs transition-shadow duration-200 hover:shadow-sm sm:p-5",
    /** Stack of fields inside one card. */
    itemBody: "flex flex-col gap-4",
    /** Row of fields that aligns to the top, so labels stay on one line. */
    fieldRow: "flex flex-col gap-4 @2xl:flex-row @2xl:items-start",
    /** Row of fields followed by a delete button, aligned to the inputs. */
    actionRow: "flex flex-col gap-3 @2xl:flex-row @2xl:items-end",
    /** Top row of an item card: fields grow on the left, delete button stays at the top right. */
    itemHeader: "flex items-start gap-3",
    /** Fields next to the card delete button; they take the remaining width. */
    itemHeaderRow: "min-w-0 flex-1",
    /** One field followed by a delete button (nested rows inside a card). */
    fieldWithAction: "flex items-end gap-3",
    /** Optional section checkbox surface. */
    optionRow: "flex items-center rounded-lg border border-app-text-10 bg-app-background px-3.5 py-3",
    /** Info callout for section helper text. */
    infoCallout: "flex items-start gap-2.5 rounded-lg border border-app-text-10 bg-app-background p-3.5 text-app-text-60",
    /** Icon-only action button sizing (color comes from buttonColors). */
    iconButton: "inline-flex size-10 shrink-0 items-center justify-center rounded-lg",
    /** Full width dashed button to add a new item. */
    addBlockButton: "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-app-text-20 bg-app-surface px-4 py-3 text-sm font-medium text-app-text-80 hover:border-app-text-40 hover:bg-app-text-10 hover:text-app-text active:scale-[0.99]",
    /** Small secondary button to add a nested item. */
    addInlineButton: "inline-flex w-max items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium shadow-xs",
    /** Nested list of repeatable inner fields (for example missions). */
    nestedList: "flex flex-col gap-3",
} as const;
