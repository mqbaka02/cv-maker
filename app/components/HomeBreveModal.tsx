"use client";

import { usePathname } from "next/navigation";
import BreveModal from "./BreveModal";

/** Shows the welcome modal only on the home page. */
export default function HomeBreveModal() {
    const pathname= usePathname();
    if (pathname!== "/")
        return null;
    return <BreveModal />;
};
