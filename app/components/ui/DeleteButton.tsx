import { TrashIcon } from "@heroicons/react/24/outline";
import { cx } from "@/utils/cx";
import { buttonBase, buttonColors } from "./buttonVariants";
import { formStyles } from "./formStyles";

/** Icon-only delete button used in every form section. */
export default function DeleteButton({ onClick, className, label = "Delete this item" }: {
    onClick: () => void;
    className?: string;
    label?: string;
}) {
    return <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={cx(buttonBase, buttonColors.danger, formStyles.iconButton, className)}
    >
        <TrashIcon className="size-5" />
    </button>;
};
