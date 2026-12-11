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