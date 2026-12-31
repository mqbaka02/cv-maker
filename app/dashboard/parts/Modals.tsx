"use client";

import { initialValues } from "@/app/components/Tabs";
import Modal from "@/app/components/ui/Modal";
import { useNotifications } from "@/app/context/useNotificationContext";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/untitledui/base/buttons/button";
import { Input } from "@/untitledui/base/input/input";
import { CheckCircleIcon, DocumentDuplicateIcon, DocumentPlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { createContext, SetStateAction, SubmitEventHandler, useCallback, useContext, useEffect, useState } from "react";

type setter<T>= React.Dispatch<SetStateAction<T>>;

type modalContextType= {
    open: boolean,
    setOpen: setter<boolean>,
};

type renameModalContextType= modalContextType&
{
    oldname: string|null, // They will be null if the modal is not open but as soon as it opens, they have values
    resumeId: Id<"resumes">|null, // They will be null if the modal is not open but as soon as it opens, they have values
    setOldname: setter<string|null>, // They will be null if the modal is not open but as soon as it opens, they have values
    setResumeId: setter<Id<"resumes">|null>, // They will be null if the modal is not open but as soon as it opens, they have values,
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
    const renameResume= useMutation(api.resumes.renameResume);
    const {addNotification}= useNotifications();

    useEffect(()=> {
        console.log("OLD NAME: ", nameValue);
        console.log("CONTEXT: ", context);
        if (context.oldname)
            setNameValue(context.oldname);
    }, [context.oldname]);

    const submit: SubmitEventHandler<HTMLFormElement>= useCallback((event)=> {
        event.preventDefault();
        if (!context.resumeId)
            return;
        setLoading(true);
        renameResume({
            id: context.resumeId,
            newName: nameValue,
        })
        .then(()=> {
            //Close modal
            context.setOpen(false);
            //Show notification
            addNotification({
                message: "The resume has been renamed.",
                title: "Renamed",
                type: "success",
                duration: 2000,
            });
        })
        .catch((error)=> {
            //show notification
            addNotification({
                message: String(error),
                title: "Error",
                type: "error",
                duration: 2000,
            });
        })
        .finally(()=> {
            setLoading(false);
        });
    }, [context.resumeId, nameValue]);

    return <Modal open={context.open} setOpen={context.setOpen} title="Enter a new name for this modal">
        <form className="flex flex-col gap-4" onSubmit={submit}>
            <Input
                label="New Name for the Resume"
                name="resumeName"
                placeholder="New resume name"
                isRequired
                value={nameValue}
                onChange={setNameValue}
                autoFocus
            />

            <div className="flex justify-between w-full gap-2">
                <Button
                    onClick={()=> context.setOpen(false)}
                    iconLeading={<XMarkIcon className="w-5 h-5" />}
                >
                    Cancel
                </Button>
                <Button
                    isLoading={loading}
                    type="submit"
                    iconLeading={<CheckCircleIcon className="w-5 h-5" />}
                >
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
    const [resumeId, setresumeId]= useState<Id<"resumes">|null>(null);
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

type duplicateModalContextType= modalContextType&
{
    name: string|null,
    resumeId: Id<"resumes">|null,
    setName: setter<string|null>,
    setResumeId: setter<Id<"resumes">|null>,
};

const DuplicateModalContext= createContext<duplicateModalContextType|null>(null);

function useDuplicateModalContext() {
    const context= useContext(DuplicateModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function DuplicateModal() {
    const context= useDuplicateModalContext();
    const [nameValue, setNameValue]= useState<string>("");
    const [loading, setLoading]= useState<boolean>(false);
    const duplicateResume= useMutation(api.resumes.duplicateResume);
    const {addNotification}= useNotifications();

    useEffect(()=> {
        console.log("OLD NAME: ", nameValue);
        console.log("CONTEXT: ", context);
        if (context.name)
            setNameValue(`${context.name} (Copy)`);
    }, [context.name]);

    const submit: SubmitEventHandler<HTMLFormElement>= useCallback((event)=> {
        event.preventDefault();
        if (!context.resumeId)
            return;
        setLoading(true);
        duplicateResume({
            name: nameValue,
            sourceResumeId: context.resumeId,
        })
        .then(()=> {
            //Close modal
            context.setOpen(false);
            //Show notification
            addNotification({
                message: "The duplicate resume has been created.",
                title: "Done!",
                type: "success",
                duration: 2000,
            });
        })
        .catch((error)=> {
            //show notification
            addNotification({
                message: String(error),
                title: "Error",
                type: "error",
                duration: 2000,
            });
        })
        .finally(()=> {
            setLoading(false);
        });
    }, [context.resumeId, nameValue]);

    return <Modal open={context.open} setOpen={context.setOpen}>
        <form className="flex flex-col gap-4" onSubmit={submit}>
            <Input
                label="New Name for the Resume"
                name="resumeName"
                placeholder="New resume name"
                isRequired
                value={nameValue}
                onChange={setNameValue}
                autoFocus
            />

            <div className="flex justify-between w-full gap-2">
                <Button
                    onClick={()=> context.setOpen(false)}
                    iconLeading={<XMarkIcon className="w-5 h-5" />}
                >
                    Cancel
                </Button>
                <Button
                    isLoading={loading}
                    type="submit"
                    iconLeading={<DocumentDuplicateIcon className="w-5 h-5" />}
                >
                    Duplicate
                </Button>
            </div>
        </form>
    </Modal>;
};

const DuplicateModalContextProvider= ({children, open, setOpen}: {
    children: React.ReactNode,
    open: boolean,
    setOpen: setter<boolean>,
})=> {
    const [name, setname]= useState<string|null>(null);
    const [resumeId, setresumeId]= useState<Id<"resumes">|null>(null);
    return <DuplicateModalContext.Provider
        value={{
            open,
            setOpen,
            name,
            resumeId,
            setName: setname,
            setResumeId: setresumeId,
        }}
    >
        {children}
    </DuplicateModalContext.Provider>;
};

const CreateModalContext= createContext<modalContextType|null>(null);

function useCreateModalContext() {
    const context= useContext(CreateModalContext);
    if (!context)
        throw new Error("Context missing");

    return context;
};

function CreateModal() {

    const [nameValue, setNameValue]= useState<string>("");
    const [loading, setLoading]= useState<boolean>(false);
    const createResume= useMutation(api.resumes.createResume);
    const {addNotification}= useNotifications();
    const context= useCreateModalContext();
    const router= useRouter();

    const submit: SubmitEventHandler<HTMLFormElement>= useCallback((event)=> {
        event.preventDefault();
        setLoading(true);
        createResume({
            name: nameValue,
            resumeData: initialValues,
        })
        .then((res: string)=> {
            //Close modal
            context.setOpen(false);
            //Show notification
            addNotification({
                message: "The resume has been created.",
                title: "Done!",
                type: "success",
                duration: 2000,
            });
            // Redirect ?
            const newPath= `/dashboard/${res}`;
            router.push(newPath);
        })
        .catch((error)=> {
            //show notification
            addNotification({
                message: String(error),
                title: "Error",
                type: "error",
                duration: 2000,
            });
        })
        .finally(()=> {
            setLoading(false);
        });
    }, [nameValue]);

    return <Modal open={context.open} setOpen={context.setOpen} title="Create new Resume">
        <form className="flex flex-col gap-4" onSubmit={submit}>
            <Input
                label="Name for the New Resume"
                name="resumeName"
                placeholder="New resume name"
                isRequired
                value={nameValue}
                onChange={setNameValue}
                autoFocus
            />

            <div className="flex justify-between w-full gap-2">
                <Button
                    onClick={()=> context.setOpen(false)}
                    iconLeading={<XMarkIcon className="w-5 h-5" />}
                >
                    Cancel
                </Button>
                <Button
                    isLoading={loading}
                    type="submit"
                    iconLeading={<DocumentPlusIcon className="w-5 h-5" />}
                >
                    Create
                </Button>
            </div>
        </form>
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