export default function getWorkspaceDir() {
    const dirPath= process.env.LCM_WORKSPACES_PATH;
    if (!dirPath) throw new Error ("Workspace directory not defined in .env!");
    
    return dirPath;
};