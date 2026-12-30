import { Button } from "@/untitledui/base/buttons/button";
import type { CSSProperties, ReactNode } from "react";
import { LoadingIcon } from "../icons";
import { responsiveButtonColors, ResponsiveButtonVariant } from "./buttonVariants";

export { responsiveButtonColors as buttonVariantCls };
export type { ResponsiveButtonVariant };

// Pick a readable text color when the caller gives a custom background color.
const getReadableTextColor= (color: string): string=> {
    const value= color.trim();
    let r: number, g: number, b: number;

    const hexMatch= value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hexMatch) {
        const hex= hexMatch[1].length=== 3
            ? hexMatch[1].split("").map((c)=> c + c).join("")
            : hexMatch[1];
        r= parseInt(hex.slice(0, 2), 16);
        g= parseInt(hex.slice(2, 4), 16);
        b= parseInt(hex.slice(4, 6), 16);
    } else {
        const rgbMatch= value.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
        if (!rgbMatch) return "#ffffff";
        r= Number(rgbMatch[1]);
        g= Number(rgbMatch[2]);
        b= Number(rgbMatch[3]);
    }

    const luminance= (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? "#16181d" : "#ffffff";
};

export default function ResponsiveButton ({icon, label, onClick, loading= false, variant= "primary", color, textColor, hoverColor, responsive= true,}: {
    label: string,
    icon: ReactNode,
    onClick: ()=> void,
    loading?: boolean,
    variant?: ResponsiveButtonVariant,
    /** Custom background color. Overrides `variant`. */
    color?: string,
    /** Custom text and icon color. Used with `color`. */
    textColor?: string,
    /** Custom hover background color. Used with `color`. Defaults to `color`. */
    hoverColor?: string,
    responsive?: boolean,
}) {
    const colorCls= color
        ? "bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:bg-[var(--btn-hover-bg)]"
        : responsiveButtonColors[variant];
    const customStyle= color
        ? {
            "--btn-bg": color,
            "--btn-fg": textColor ?? getReadableTextColor(color),
            "--btn-hover-bg": hoverColor ?? color,
        } as CSSProperties
        : undefined;
    const accentButtonCls= `relative transition-colors duration-300 disabled:opacity-100! ${colorCls}`;
    const contentCls= `flex items-center gap-1 transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`;
    const loaderCls= `pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`;

    if (!responsive){
        return <div className="block">
            <Button
                onClick={onClick}
                isDisabled={loading}
                className={accentButtonCls}
                style={customStyle}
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
    }

    return <>
        <div className="@xl:block hidden">
            <Button
                onClick={onClick}
                isDisabled={loading}
                className={accentButtonCls}
                style={customStyle}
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
                className={accentButtonCls}
                style={customStyle}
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
