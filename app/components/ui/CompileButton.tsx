"use client";

import { CheckIcon, ChevronDownIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import {
    Button as AriaButton,
    Menu,
    MenuItem,
    MenuTrigger,
    Popover,
} from "react-aria-components";
import { templateIdList, templateIdType } from "@/app/types/templates";
import { LoadingIcon } from "../icons";
import { buttonVariantCls, ResponsiveButtonVariant } from "./ReponsiveButton";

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
    const dialogRef= useRef<HTMLDialogElement>(null);
    const triggerRef= useRef<HTMLButtonElement>(null);
    const titleId= useId();

    useEffect(()=> {
        const dialog= dialogRef.current;
        if (!dialog) return;
        if (modalOpen && !dialog.open)
            dialog.showModal();
    }, [modalOpen]);

    const closeModal= ()=> {
        dialogRef.current?.close();
    };

    const onDialogClose= ()=> {
        setModalOpen(false);
        triggerRef.current?.focus();
    };

    const onDialogClick= (event: MouseEvent<HTMLDialogElement>)=> {
        // A click on the backdrop targets the dialog element itself.
        if (event.target=== dialogRef.current)
            closeModal();
    };

    const selectTemplate= (id: templateIdType)=> {
        closeModal();
        onTemplateSelect(id);
    };

    const colorCls= buttonVariantCls[variant];
    const contentCls= `flex items-center gap-1 transition-opacity duration-300 ${loading ? "opacity-0" : "opacity-100"}`;
    const loaderCls= `pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`;
    const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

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
                    ref={triggerRef}
                    isDisabled={loading}
                    aria-label="Template options"
                    className={`flex cursor-pointer items-center rounded-r-lg px-2 disabled:cursor-not-allowed ${focusCls}`}
                >
                    <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                </AriaButton>
                <Popover
                    placement="bottom end"
                    offset={6}
                    className="z-[1000] rounded-md border border-app-text-10 bg-app-surface p-1 shadow-md outline-none"
                >
                    <Menu className="outline-none">
                        <MenuItem
                            onAction={()=> setModalOpen(true)}
                            className={({ isFocused })=> `cursor-pointer rounded px-3 py-2 text-sm font-semibold outline-none ${isFocused ? "bg-app-text-10" : ""}`}
                        >
                            Change Template
                        </MenuItem>
                    </Menu>
                </Popover>
            </MenuTrigger>
        </div>

        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={onDialogClose}
            onClick={onDialogClick}
            className="m-auto w-[90%] max-w-[30rem] rounded-md bg-app-surface p-4 text-app-text backdrop:bg-app-overlay-50 backdrop:backdrop-blur-xl"
        >
            <div className="flex items-center justify-between pb-2">
                <h2 id={titleId} className="text-lg font-semibold">Change Template</h2>
                <button
                    type="button"
                    aria-label="Close"
                    onClick={closeModal}
                    className="cursor-pointer rounded opacity-50 transition-opacity duration-300 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
                >
                    <XCircleIcon className="h-8 w-8" aria-hidden="true" />
                </button>
            </div>
            <p className="pb-3 text-sm text-app-text-80">Pick a template. Your resume compiles right away.</p>
            <div className="flex flex-col gap-2">
                {
                    templateIdList.map((id)=> (
                        <button
                            key={id}
                            type="button"
                            autoFocus={id=== templateId}
                            aria-pressed={id=== templateId}
                            onClick={()=> selectTemplate(id)}
                            className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-sm font-semibold ring-1 ring-inset transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text ${id=== templateId ? "bg-app-text-10 ring-app-text hover:bg-app-text-10" : "ring-app-text-20 hover:bg-app-text-10"}`}
                        >
                            <span className="capitalize">{id}</span>
                            {id=== templateId && <CheckIcon className="h-5 w-5" aria-hidden="true" />}
                        </button>
                    ))
                }
            </div>
        </dialog>
    </>;
};
