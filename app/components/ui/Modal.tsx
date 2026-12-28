import { XCircleIcon } from "@heroicons/react/24/outline";
import { SetStateAction } from "react";

export default function Modal ({children, open, setOpen, title}: {
    children: React.ReactNode,
    open: boolean,
    setOpen: React.Dispatch<SetStateAction<boolean>>,
    title?: string | React.ReactNode,
}) {
    const close= ()=> {
        setOpen(false);
    };

    if (!open) return null;

    return <div className="absolute top-0 left-0 right-0 bottom-0 z-[999] flex items-center justify-center">
        <div className="absolute top-0 left-0 right-0 bottom-0 bg-app-overlay-50 backdrop-blur-xl" onClick={close}>
        </div>
        <div className="relative z-[2] p-4 px-4 bg-app-surface rounded-md w-[90%] max-w-[30rem]">
            <div className="flex items-center justify-between pb-2">
                {
                    title?
                    <h2 className="text-lg font-semibold">{title}</h2>
                    :
                    <div className=""></div>
                }
                <button className="cursor-pointer opacity-50 hover:opacity-100 transition-opacity duration-300" onClick={close}>
                    <XCircleIcon className="w-8 h-8" />
                </button>
            </div>
            {children}
        </div>
    </div>;
};