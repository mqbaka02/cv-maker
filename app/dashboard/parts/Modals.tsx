"use client";

import Button from "@/app/components/ui/Button";
import Modal from "@/app/components/ui/Modal";
import { Input } from "@/untitledui/base/input/input";
import { CheckCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { createContext, SetStateAction, SubmitEventHandler, useCallback, useContext, useEffect, useState } from "react";

type setter<T>= React.Dispatch<SetStateAction<T>>;

type modalContextType= {
    open: boolean,
    setOpen: setter<boolean>,
};

type renameModalContextType= modalContextType&
{
    oldname: string|null, // They will be null if the modal is not open but as soon as it opens, they have values
    resumeId: string|null, // They will be null if the modal is not open but as soon as it opens, they have values
    setOldname: setter<string|null>, // They will be null if the modal is not open but as soon as it opens, they have values
    setResumeId: setter<string|null>, // They will be null if the modal is not open but as soon as it opens, they have values,
};

const RenameModalContext= createContext<renameModalContextType|null>(null);

function useRenameModalContext() {
    const context= useContext(RenameModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function RenameModal() {

    const context= useRenameModalContext();
    const [nameValue, setNameValue]= useState<string>("");
    const [loading, setLoading]= useState<boolean>(false);

    useEffect(()=> {
        console.log("OLD NAME: ", nameValue);
        console.log("CONTEXT: ", context);
        if (context.oldname)
            setNameValue(context.oldname);
    }, [context.oldname]);

    const submit: SubmitEventHandler<HTMLFormElement>= useCallback((event)=> {
        event.preventDefault();
        // console.log("NEW NAME: ", nameValue);
        setLoading(true);
        fetch(`/api/resumes/${context.resumeId}/rename`, {
            method: 'POST',
            body: JSON.stringify({
                resumeName: nameValue,
            })
        })
        .then(res=> res.json())
        .then(obj=> {
            console.log(obj);
            context.setOpen(false);
        })
        .catch(error=> console.log(error))
        .finally(()=> {
            setLoading(false);
        });
    }, [context.resumeId, nameValue]);

    return <Modal open={context.open} setOpen={context.setOpen} title="Enter a new name for this modal">
        <form className="flex flex-col gap-4" onSubmit={submit}>
            {/* <input type="hidden" value={`${context.resumeId}`} name="resumeId" /> */}
            <Input
                label="New Name for the Resume"
                name="resumeName"
                placeholder="New resume name"
                isRequired
                value={nameValue}
                onChange={setNameValue}
            />

            <div className="flex justify-between w-full gap-2">
                <Button onClick={()=> context.setOpen(false)} >
                    <XMarkIcon className="w-5 h-5" />
                    Cancel
                </Button>
                <Button loading={loading} type="submit">
                    <CheckCircleIcon className="w-5 h-5" />
                    Rename
                </Button>
            </div>
        </form>
    </Modal>;
};

const RenameModalContextProvider= ({children, open, setOpen}: {
    children: React.ReactNode,
    open: boolean,
    setOpen: setter<boolean>,
})=> {
    const [name, setname]= useState<string|null>(null);
    const [resumeId, setresumeId]= useState<string|null>(null);
    return <RenameModalContext.Provider
        value={{
            open,
            setOpen,
            oldname: name,
            resumeId,
            setOldname: setname,
            setResumeId: setresumeId,
        }}
    >
        {children}
    </RenameModalContext.Provider>;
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

const DuplicateModalContextProvider= ({children, open, setOpen}: {
    children: React.ReactNode,
    open: boolean,
    setOpen: setter<boolean>,
})=> {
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

const CreateModalContextProvider= ({children, open, setOpen}: {
    children: React.ReactNode,
    open: boolean,
    setOpen: setter<boolean>,
})=> {
    return <CreateModalContext.Provider value={{open, setOpen}}>{children}</CreateModalContext.Provider>;
};

const ModalProviders= ({children}: {children: React.ReactNode})=> {

    const [renameOpen, setrenameOpen]= useState<boolean>(false);
    const [createOpen, setcreateOpen]= useState<boolean>(false);
    const [duplicateopen, setduplicateOpen]= useState<boolean>(false);

    return <RenameModalContextProvider open={renameOpen} setOpen={setrenameOpen}>
        <DuplicateModalContextProvider open={duplicateopen} setOpen={setduplicateOpen}>
            <CreateModalContextProvider open={createOpen} setOpen={setcreateOpen}>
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