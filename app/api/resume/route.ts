import { getSessionId } from "@/lib/auth";
import getWorkspaceDir from "@/lib/getWorkspaceDir";
import fs, { readFileSync } from 'fs';
import { NextResponse } from "next/server";
import path from "path";


export async function GET() {
    // const cookieStore= await cookies();

    // const sessionId= cookieStore.get("public_session_id")?.value;
    const sessionId= await getSessionId();

    if (!sessionId) return NextResponse.json("No active session!", {status: 401});

    // const filePath= path.join(process.cwd(), "workspaces", sessionId, "latex_output/resume.pdf");
    const filePath= path.join(getWorkspaceDir(), sessionId, "latex_output/resume.pdf");

    if (!fs.existsSync(filePath))
        return new NextResponse("PDF not found!", {status: 404});

    const fileBuffer= readFileSync(filePath);

    return new NextResponse(fileBuffer, {
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'inline; filename="resume.pdf"',
            "Cache-Control": "no-store", //Supports updates
        },
    });
};