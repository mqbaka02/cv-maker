"use client";

import { DocumentPlusIcon } from "@heroicons/react/24/outline";
import { useThreeModalContext } from "./parts/Modals";
import { Button } from "@/untitledui/base/buttons/button";


export const MainContentTitle= ()=> {
    const {create}= useThreeModalContext();
    return <div className="flex sm:flex-row flex-col gap-2 sm:items-end justify-between w-full">
        <div className="flex flex-col gap-0">
            <h1 className="font-semibold md:text-[2rem] text-[1.5rem]">My Resumes</h1>
            <p className="text-app-text-40">
                Create and manage your resumes here.
            </p>
        </div>
        <Button
            iconLeading={<DocumentPlusIcon className="w-6 h-6" />}
            onClick={()=> create.setOpen(true)}
            className="self-end"
        >
            New Resume
        </Button>
    </div>;
};