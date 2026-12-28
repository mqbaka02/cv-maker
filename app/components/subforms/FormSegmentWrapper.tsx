import { cx } from "@/utils/cx";
import { formStyles } from "../ui/formStyles";

export default function FormSegmentWrapper({children, additionalClsName}: {
    children: React.ReactNode,
    additionalClsName?: string
}) {
    return <div className={cx(formStyles.card, additionalClsName)}>
        {children}
    </div>;
};
