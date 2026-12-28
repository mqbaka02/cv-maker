import useClickToClose from "@/app/hooks/useClickToClose";
import { Button } from "@/untitledui/base/buttons/button";
import { useState } from "react";
import { LoadingIcon } from "../icons";
import { createPortal } from "react-dom";
import useContainerBreakpoint from "@/app/hooks/useContainerBreakpoint";

export default function PopUpConfirm ({command, children, portalContainerId, identifier}: {
    children: React.ReactNode,
    command: ()=> Promise<void>,
    portalContainerId?: string,
    identifier: string,
}) {

    const [loading, setLoading]= useState<boolean>(false);
    const belowBreakpoint= useContainerBreakpoint(36, portalContainerId);

    const {thisRef, open: shown, setOpen: setShown}= useClickToClose([identifier]);
    const open= ()=> {
        setShown(true);
    };
    const close= ()=> {
        setShown(false);
    };
    const confirm= async ()=> {
        setLoading(true);
        try{
            await command();
        } finally {
            setLoading(false);
            close();
        }
    };

    const PopupInner= ()=> {
        return <div className={`absolute w-max max-w-[95vw] ${belowBreakpoint ? 'top-[30%] left-[50%] transform translate-x-[-50%] translate-y-[50%]': 'bottom-[100%] right-0'} bg-app-surface rounded-md shadow-md p-4 flex flex-col items-end gap-2`} id={identifier}>
            Are you sure you want to perform this action?
            <div className="flex gap-2">
                <Button size="xs" onClick={close}>Cancel</Button>
                <Button size="xs" onClick={confirm} className="relative">
                    <div className={`flex items-center gap-2 transition-opacity duration-300 ${loading? "opacity-0" : "opcaity-100"}`}>
                        Confirm
                    </div>
                    <div className={`absolute top-0 bottom-0 right-0 left-0 flex items-center justify-center transition-opacity duration-300 ${!loading? "opacity-0" : "opcaity-100"}`}>
                        <div className="animate-spin">
                            <LoadingIcon />
                        </div>
                    </div>

                </Button>
            </div>
        </div>
    };

    return <div className="relative" ref={thisRef}>
        <div className="" onClick={open} onClickCapture={open}>
            {children}
        </div>
        {shown&&
            <>
            {
            (belowBreakpoint&& portalContainerId)
            ? <PortaledWrapper portalContainerId={portalContainerId}>
                <PopupInner />
            </PortaledWrapper>
            :
            <PopupInner />
            }
            </>
        }
    </div>;
};

const PortaledWrapper= ({portalContainerId, children}: {portalContainerId: string, children: React.ReactNode})=> {
    const portalContainer= document.getElementById(portalContainerId);
    if (!portalContainer)
        return null;
    return createPortal(
        <>{children}</>,
        portalContainer
    )
};