"use client";

import { ChevronDownIcon, SwatchIcon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
    Button as AriaButton,
    Menu,
    MenuItem,
    MenuTrigger,
    Popover,
} from "react-aria-components";
import { templateIdType } from "@/app/types/templates";
import { LoadingIcon } from "../icons";
import { buttonVariantCls, ResponsiveButtonVariant } from "./ReponsiveButton";
import TemplatePickerDialog from "./TemplatePickerDialog";

export default function CompileButton ({icon, label, onClick, loading= false, variant= "primary", templateId, onTemplateSelect}: {
    label: string,
    icon: ReactNode,
    onClick: ()=> void,
    loading?: boolean,
    variant?: ResponsiveButtonVariant,
    templateId: templateIdType,
    /** Called when the user selects a template. The parent updates the template id and starts the compilation. */
    onTemplateSelect: (templateId: templateIdType)=> void,
}) {
    const [modalOpen, setModalOpen]= useState(false);
    const dropdownTriggerRef= useRef<HTMLButtonElement>(null);

    const colorCls= buttonVariantCls[variant];
    const contentCls= `flex items-center gap-1 transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`;
    const loaderCls= `pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`;
    const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

    const handleDropdownOpenChange= (open: boolean)=> {
        if (!open)
            dropdownTriggerRef.current?.focus();
    };

    return <>
        <div className={`inline-flex items-stretch rounded-lg transition-colors duration-300 ${colorCls}`}>
            <AriaButton
                onPress={onClick}
                isDisabled={loading}
                aria-label={label}
                className={`relative flex cursor-pointer items-center gap-1 rounded-l-lg px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-100! ${focusCls}`}
            >
                <span className={contentCls}>
                    {icon}
                    <span className="@xl:inline hidden">{label}</span>
                </span>
                <span className={loaderCls} aria-hidden="true">
                    <LoadingIcon addCLSname="h-5 w-5 animate-spin" />
                </span>
            </AriaButton>

            <span aria-hidden="true" className="my-1.5 w-px bg-current opacity-30" />

            <MenuTrigger>
                <AriaButton
                    ref={dropdownTriggerRef}
                    isDisabled={loading}
                    aria-label="Template options"
                    className={`flex cursor-pointer items-center rounded-r-lg px-2 disabled:cursor-not-allowed ${focusCls}`}
                >
                    <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                </AriaButton>
                <Popover
                    placement="bottom end"
                    offset={6}
                    isNonModal={false}
                    onOpenChange={handleDropdownOpenChange}
                    className="z-[1000] rounded-md border border-app-text-10 bg-app-surface p-1 shadow-md outline-none"
                >
                    <Menu className="outline-none">
                        <MenuItem
                            onAction={()=> setModalOpen(true)}
                            className={({ isFocused })=> `flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm font-semibold outline-none ${isFocused ? "bg-app-text-10" : ""}`}
                        >
                            <SwatchIcon className="h-5 w-5" aria-hidden="true" />
                            Change Template
                        </MenuItem>
                    </Menu>
                </Popover>
            </MenuTrigger>
        </div>

        <TemplatePickerDialog
            open={modalOpen}
            onClose={()=> setModalOpen(false)}
            templateId={templateId}
            onTemplateSelect={onTemplateSelect}
            returnFocusRef={dropdownTriggerRef}
        />
    </>;
};
