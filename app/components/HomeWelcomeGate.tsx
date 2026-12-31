"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import BreveModal, { BREVE_STORAGE_KEY } from "./BreveModal";

/** Shows the welcome modal on the home page and hides the page until the modal is resolved. */
export default function HomeWelcomeGate({ children }: { children: ReactNode }) {
    const pathname= usePathname();
    const isHome= pathname=== "/";
    const [resolved, setResolved]= useState(false);
    const previousPathname= useRef(pathname);

    useEffect(()=> {
        const previous= previousPathname.current;
        previousPathname.current= pathname;
        if (previous=== "/" && pathname!== "/") {
            try {
                window.localStorage.setItem(BREVE_STORAGE_KEY, "1");
            } catch {
                // Storage can be blocked by the browser. Ignore storage errors.
            }
        }
    }, [pathname]);

    return <>
        {isHome && <BreveModal onResolved={()=> setResolved(true)} />}
        <div style={{ display: isHome && !resolved ? "none" : "contents" }}>
            {children}
        </div>
    </>;
};
