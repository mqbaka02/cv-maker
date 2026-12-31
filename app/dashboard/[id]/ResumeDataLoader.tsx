"use client";

import { useFormStore } from "@/app/context/useFormStore";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import Image from "next/image";
import { ReactNode, useEffect, useRef } from "react";

/**
 * Loads the saved resume into the store once. It does not subscribe to any
 * form value, so typing never re-renders this component.
 */
export default function ResumeDataLoader({ id, children }: {
    id: Id<"resumes">,
    children: ReactNode,
}) {
    const store = useFormStore();
    const resumeData = useQuery(api.resumes.getResumeById, { id: id });
    const loadedRef = useRef(false);

    useEffect(() => {
        if (loadedRef.current || !resumeData)
            return;
        loadedRef.current = true;
        store.setValues(resumeData.data);
    }, [resumeData, store]);

    return <>
        {!resumeData && <div className="absolute top-0 left-0 right-0 bottom-0 z-[99] flex items-center justify-center text-center text-app-text-60">
            <div className="p-6 py-4 bg-app-surface rounded-lg shadow-md flex flex-col gap-2 items-center justify-center">
                <div className="animate-pulse">
                    <Image src="/breve-logo-small.svg" alt="Breve Logo Small" className="" width={90} height={90} />
                </div>
                Loading saved data...
            </div>
        </div>}
        {children}
    </>;
}
