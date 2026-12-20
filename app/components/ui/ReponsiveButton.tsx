import { Button } from "@/untitledui/base/buttons/button";

export default function ResponsiveButton ({icon, label, onClick}: {
    label: string,
    icon: React.ReactNode,
    onClick: ()=> void,
}) {
    return <>
        <div className="@xl:block hidden">
            <Button iconLeading={icon} onClick={onClick} className="bg-app-accent text-app-accent-foreground hover:bg-app-text hover:text-app-surface transition-bg duration-300">
                {label}
            </Button>
        </div>
        <div className="@xl:hidden block">
            <Button iconLeading={icon} onClick={onClick}>
            </Button>
        </div>
    </>;
};