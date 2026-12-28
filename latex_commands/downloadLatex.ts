"use server";

import { getSessionId } from "@/lib/auth";

export async function downloadLatexFiles() {
    
    const sessionId= await getSessionId();

    if (!sessionId) throw new Error("Unauthorized");
    
    const res= await fetch(`${process.env.COMPILE_API_ROUTE}/download-latex`, {
        method: "POST",
        body: JSON.stringify({
            sessionId: sessionId,
        }),
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.COMPILE_SECRET}`,
        },
        cache: "no-store",
    });

    if (!res.ok) throw new Error("Response is not OK!");

    const obj= await res.blob();

    // console.log(obj);
    return obj;
};