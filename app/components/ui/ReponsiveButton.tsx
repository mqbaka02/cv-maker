import { Button } from "@/untitledui/base/buttons/button";
import { LoadingIcon } from "../icons";

export default function ResponsiveButton ({icon, label, onClick, loading= false}: {
    label: string,
    icon: React.ReactNode,
    onClick: ()=> void,
    loading?: boolean,
}) {
    const accentButtonCls= "relative bg-app-accent text-app-accent-foreground hover:bg-app-text hover:text-app-surface transition-bg duration-300 disabled:opacity-100!";
    const contentCls= `flex items-center gap-1 transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`;
    const loaderCls= `pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`;

    return <>
        <div className="@xl:block hidden">
            <Button
                onClick={onClick}
                isDisabled={loading}
                className={accentButtonCls}
            >
                <span className={contentCls}>
                    {icon}
                    {label}
                </span>
                <span className={loaderCls} aria-hidden="true">
                    <LoadingIcon addCLSname="h-5 w-5 animate-spin" />
                </span>
            </Button>
        </div>
        <div className="@xl:hidden block">
            <Button
                onClick={onClick}
                isDisabled={loading}
                className={`relative disabled:opacity-100! ${accentButtonCls}`}
            >
                <span className={contentCls}>
                    {icon}
                </span>
                <span className={loaderCls} aria-hidden="true">
                    <LoadingIcon addCLSname="h-5 w-5 animate-spin" />
                </span>
            </Button>
        </div>
    </>;
};
