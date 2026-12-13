"use client";

import Modal from "@/app/components/ui/Modal";
import { createContext, SetStateAction, useContext, useState } from "react";

type modalContextType= {
    open: boolean,
    setOpen: React.Dispatch<SetStateAction<boolean>>,
};

const RenameModalContext= createContext<modalContextType|null>(null);

function useRenameModalContext() {
    const context= useContext(RenameModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function RenameModal() {
    const context= useRenameModalContext();
    return <Modal open={context.open} setOpen={context.setOpen}>
        RenameModal
    </Modal>;
};

const RenameModalContextProvider= ({children}: {children: React.ReactNode})=> {
    const [open, setOpen]= useState<boolean>(false);
    return <RenameModalContext.Provider value={{open, setOpen}}>{children}</RenameModalContext.Provider>;
};

const DuplicateModalContext= createContext<modalContextType|null>(null);

function useDuplicateModalContext() {
    const context= useContext(DuplicateModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function DuplicateModal() {
    const context= useDuplicateModalContext();
    return <Modal open={context.open} setOpen={context.setOpen}>
        DuplicateModal
    </Modal>;
};

const DuplicateModalContextProvider= ({children}: {children: React.ReactNode})=> {
    const [open, setOpen]= useState<boolean>(false);
    return <DuplicateModalContext.Provider value={{open, setOpen}}>{children}</DuplicateModalContext.Provider>;
};

const CreateModalContext= createContext<modalContextType|null>(null);

function useCreateModalContext() {
    const context= useContext(CreateModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function CreateModal() {
    const context= useCreateModalContext();
    return <Modal open={context.open} setOpen={context.setOpen}>
        CreateModal
    </Modal>;
};

const CreateModalContextProvider= ({children}: {children: React.ReactNode})=> {
    const [open, setOpen]= useState<boolean>(false);
    return <CreateModalContext.Provider value={{open, setOpen}}>{children}</CreateModalContext.Provider>;
};

const ModalProviders= ({children}: {children: React.ReactNode})=> {
    return <RenameModalContextProvider>
        <DuplicateModalContextProvider>
            <CreateModalContextProvider>
                <CreateModal />
                <RenameModal />
                <DuplicateModal />
                {children}
            </CreateModalContextProvider>
        </DuplicateModalContextProvider>
    </RenameModalContextProvider>;
};

export const useThreeModalContext= ()=> {
    const rename= useRenameModalContext();
    const duplicate= useDuplicateModalContext();
    const create= useCreateModalContext();
    return {rename, duplicate, create};
};

export default ModalProviders;