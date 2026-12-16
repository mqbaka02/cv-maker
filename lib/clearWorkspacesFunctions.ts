import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import { rm } from "node:fs/promises";
import path from "node:path";

export const deleteWorkspace= async (sessionId: string)=> {
    const dirPath= process.env.LCM_WORKSPACES_PATH;
    if (!dirPath) throw new Error ("Workspace directory not defined in .env!");

    const workspacePath= path.join(dirPath, sessionId);

    await rm(workspacePath, {
        recursive: true,
        force: true,
    });
};

const convex= new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function cleanUpWorkspaces () {

    const secret= process.env.LCM_CLEANUP_SECRET;

    if (!secret){
        console.log("CLEAN UP ERROR: Secret is missing, check .env");
        return;
    }

    const activeHashedSessionTokens= new Set(
        (await convex.query(api.sessions.getActiveIds, {secret: secret})).map(el=> el.tokenHash)
    );

    // Call cleanup API

    const response= await fetch(`${process.env.COMPILE_API_ROUTE}/clean-up`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.COMPILE_SECRET}`,
        },
        body: JSON.stringify({
            activeSessions: [...activeHashedSessionTokens],
        }),
        cache: "no-store",
    });

    const data= await response.json();
    console.log("CLEANING WORKSPACE API RESPONSE: ", data);

    // const workspaceDir= process.env.LCM_WORKSPACES_PATH;
    // if (!workspaceDir){
    //     console.log("CLEAN UP ERROR: 'LCM_WORKSPACES_PATH' is missing, check .env");
    //     return;
    // }

    // const entries= await fs.readdir(workspaceDir, {withFileTypes: true});

    // for (const entry of entries) {
    //     if (!entry.isDirectory()) continue; // Skip files if there are even files in this directory

    //     // Hash the entry.name and check if it is inside the Set activeHashedSessionTokens
    //     const hashedName= hashToken(entry.name);
    //     if (!activeHashedSessionTokens.has(hashedName)) {

    //         // Remove the directory if it isn't
    //         console.log("DELETE WORKSPACE: ", entry.name);
    //         await fs.rm(path.join(workspaceDir, entry.name), {recursive: true, force: true});
    //     }
    // }
};