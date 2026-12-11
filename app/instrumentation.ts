export async function register() {
    if (process.env.NEXT_RUNTIME!== "nodejs") return;

    const {startCleanWorkspaces}= await import("@/lib/clearWorkspacesWorker");

    startCleanWorkspaces();
};