export async function register() {
    console.log("REGISTERING ATTEMPT");
    if (process.env.NEXT_RUNTIME!== "nodejs") {
        console.log("NEXT_RUNTIME is not equal to 'nodejs' aborting...");
        return;
    }

    const {startCleanWorkspaces}= await import("@/lib/clearWorkspacesWorker");

    startCleanWorkspaces();
};