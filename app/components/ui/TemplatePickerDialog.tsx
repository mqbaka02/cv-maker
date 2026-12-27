"use client";

import { CheckIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useEffect, useId, useRef } from "react";
import type { MouseEvent, RefObject } from "react";
import { templateIdList, templateIdType } from "@/app/types/templates";

export default function TemplatePickerDialog ({open, onClose, templateId, onTemplateSelect, returnFocusRef}: {
    open: boolean,
    onClose: ()=> void,
    templateId: templateIdType,
    /** Called when the user selects a template. The parent updates the template id and starts the compilation. */
    onTemplateSelect: (templateId: templateIdType)=> void,
    /** Element that receives focus after the dialog closes. */
    returnFocusRef?: RefObject<HTMLElement | null>,
}) {
    const dialogRef= useRef<HTMLDialogElement>(null);
    const titleId= useId();

    useEffect(()=> {
        const dialog= dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open)
            dialog.showModal();
        if (!open && dialog.open)
            dialog.close();
    }, [open]);

    const onDialogClose= ()=> {
        if (open)
            onClose();
        returnFocusRef?.current?.focus();
    };

    const onDialogClick= (event: MouseEvent<HTMLDialogElement>)=> {
        // A click on the backdrop targets the dialog element itself.
        if (event.target=== dialogRef.current)
            onClose();
    };

    const selectTemplate= (id: templateIdType)=> {
        onClose();
        onTemplateSelect(id);
    };

    return <dialog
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
                onClick={onClose}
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
    </dialog>;
};
