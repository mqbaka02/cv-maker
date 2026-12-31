"use client";

import { Bars3Icon } from "@heroicons/react/24/outline";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Key } from "react-aria-components";
import {
    Button as AriaButton,
    Menu,
    MenuItem,
    MenuTrigger,
    Popover,
} from "react-aria-components";
import { LoadingIcon } from "../icons";
import { buttonVariantCls, ResponsiveButtonVariant } from "./ReponsiveButton";

export type HeaderMenuItem= {
    id: string;
    label: string;
    icon: ReactNode;
    variant?: ResponsiveButtonVariant;
    onSelect: ()=> void;
};

export default function HeaderMenu ({label= "Actions", items, loading= false, triggerCls, children}: {
    /** Accessible name of the menu button. */
    label?: string,
    items: HeaderMenuItem[],
    loading?: boolean,
    /** Responsive visibility classes of the menu button, for example "inline-flex @3xl:hidden". */
    triggerCls: string,
    /** Extra content rendered inside the popover, below the menu items. */
    children?: ReactNode,
}) {
    const colorCls= buttonVariantCls.tertiary;
    const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";
    const contentCls= `flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`;
    const loaderCls= `pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`;

    const triggerRef= useRef<HTMLButtonElement>(null);
    const [open, setOpen]= useState(false);

    const isTriggerHidden= useCallback(()=> {
        const trigger= triggerRef.current;
        if (!trigger)
            return false;
        return trigger.getClientRects().length=== 0;
    }, []);

    const handleOpenChange= (nextOpen: boolean)=> {
        if (nextOpen && isTriggerHidden())
            return;
        setOpen(nextOpen);
        if (!nextOpen && !isTriggerHidden())
            triggerRef.current?.focus();
    };

    // The popover renders in a portal, so CSS classes cannot hide it with the trigger.
    // Close the popover when a responsive breakpoint hides the trigger.
    useEffect(()=> {
        const trigger= triggerRef.current;
        if (!trigger)
            return;

        const closeIfHidden= ()=> {
            if (isTriggerHidden())
                setOpen(false);
        };

        const observer= new ResizeObserver(closeIfHidden);
        observer.observe(trigger);
        window.addEventListener("resize", closeIfHidden);
        return ()=> {
            observer.disconnect();
            window.removeEventListener("resize", closeIfHidden);
        };
    }, [isTriggerHidden]);

    const onAction= (key: Key)=> {
        items.find((item)=> item.id=== String(key))?.onSelect();
    };

    return <MenuTrigger isOpen={open} onOpenChange={handleOpenChange}>
        <AriaButton
            ref={triggerRef}
            aria-label={label}
            isDisabled={loading}
            aria-busy={loading || undefined}
            className={`relative cursor-pointer items-center justify-center rounded-lg p-2 transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-100! ${colorCls} ${focusCls} ${triggerCls}`}
        >
            <span className={contentCls}>
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className={loaderCls} aria-hidden="true">
                <LoadingIcon addCLSname="h-5 w-5 animate-spin" />
            </span>
        </AriaButton>
        <Popover
            placement="bottom end"
            offset={6}
            isNonModal={false}
            className="z-[1000] w-64 rounded-md border border-app-text-10 bg-app-surface p-1 shadow-md outline-none"
        >
            <Menu className="flex flex-col gap-1 outline-none" onAction={onAction}>
                {
                    items.map((item)=> (
                        <MenuItem
                            key={item.id}
                            id={item.id}
                            textValue={item.label}
                            className={({ isFocused })=> `flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold outline-none transition-colors duration-300 ${buttonVariantCls[item.variant ?? "tertiary"]} ${isFocused ? "ring-2 ring-inset ring-app-text" : ""}`}
                        >
                            <span className="flex shrink-0 items-center" aria-hidden="true">{item.icon}</span>
                            <span>{item.label}</span>
                        </MenuItem>
                    ))
                }
            </Menu>
            {children && <div className="flex flex-col gap-2 border-t border-app-text-10 pt-2 mt-1">{children}</div>}
        </Popover>
    </MenuTrigger>;
};
