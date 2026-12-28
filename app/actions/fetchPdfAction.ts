"use server";

import { getSessionId } from "@/lib/auth";

export default async function fetchPDF(url: string, version: string) {

    const sessionId= await getSessionId();

    if (!sessionId) {
        return {
            status: "401",
            blob: undefined,
        };
    }

    const path= `${url}/${encodeURIComponent(sessionId)}?v=${version}`;
    console.log("REQUESTED PATH: ", path);

    const response= await fetch(`${path}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.COMPILE_SECRET}`,
        },
        cache: "no-store",
    });

    const result= {
        status: "",
        blob: undefined,
    };

    if (!response.ok){
        if (response.status=== 401){
            result.status= "401";
        }
        else if (response.status=== 404){
            result.status= "404";
        }
        else{
            result.status= "500";
        }
        return result;
    }

    const blob= await response.blob();

    return {
        status: "200",
        blob,
    };
};