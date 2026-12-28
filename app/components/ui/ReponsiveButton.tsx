import { Button } from "@/untitledui/base/buttons/button";
import { responsiveButtonColors } from "./buttonVariants";

export default function ResponsiveButton ({icon, label, onClick}: {
    label: string,
    icon: React.ReactNode,
    onClick: ()=> void,
}) {
    return <>
        <div className="@xl:block hidden">
            <Button iconLeading={icon} onClick={onClick} className={responsiveButtonColors.primary}>
                {label}
            </Button>
        </div>
        <div className="@xl:hidden block">
            <Button iconLeading={icon} onClick={onClick} className={responsiveButtonColors.primary}>
            </Button>
        </div>
    </>;
};
