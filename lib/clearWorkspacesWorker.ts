import { cleanUpWorkspaces } from "./clearWorkspacesFunctions";

let cleanupStarted= false;

export function startCleanWorkspaces() {
    console.log("WORKSPACE CLEANING SCHEDULE STARTED");
    if (cleanupStarted) return;

    cleanupStarted= true;

    const INTERVAL= 1_000 * 60 * 60; // 1 hour
    cleanUpWorkspaces().catch((error)=> 
        console.log("ERROR WHILE CLEANING WORKSPACES: ", error)
    );

    setInterval(()=> {
        cleanUpWorkspaces().catch((error)=> 
            console.log("ERROR WHILE CLEANING WORKSPACES: ", error)
        );
    }, INTERVAL);
};