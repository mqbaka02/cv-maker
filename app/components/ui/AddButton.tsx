import { PlusIcon } from "@heroicons/react/24/outline";
import { cx } from "@/utils/cx";
import { buttonBase, buttonColors } from "./buttonVariants";
import { formStyles } from "./formStyles";

/** Add button used by form sections (block = new item, inline = nested item). */
export default function AddButton({ onClick, children, variant = "block", className }: {
    onClick: () => void;
    children: React.ReactNode;
    variant?: "block" | "inline";
    className?: string;
}) {
    return <button
        type="button"
        onClick={onClick}
        className={cx(
            buttonBase,
            variant === "block" ? formStyles.addBlockButton : cx(buttonColors.subtle, formStyles.addInlineButton),
            className
        )}
    >
        <PlusIcon className="size-4 shrink-0" />
        <span>{children}</span>
    </button>;
};
