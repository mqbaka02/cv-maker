"use server";

import { valuesType } from "@/app/types/data";
import { getSessionId } from "@/lib/auth";

export async function saveAndCompileRemote(data: valuesType) {

    const sessionId= await getSessionId();

    if (!sessionId) throw new Error("Unauthorized");
    
    const res= await fetch(`${process.env.COMPILE_API_ROUTE}/compile`, {
        method: "POST",
        body: JSON.stringify({
            sessionId: sessionId,
            data,
        }),
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.COMPILE_SECRET}`,
        },
        cache: "no-store",
    });

    const obj= await res.json();

    console.log(obj);
    return obj;
};