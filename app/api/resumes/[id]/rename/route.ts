import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getCurrentUser } from "@/lib/auth";
import { fetchMutation } from "convex/nextjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, {params}: {params: Promise<{id: string}>}) {

    const user= await getCurrentUser();
    if (!user)
        return NextResponse.json({success: false, error: "Unauthenticated"}, {status: 401});

    try{
        // console.log("STARTING...");
        // console.log("REQUEST: ", req);
        const body= await req.json();
        console.log("BODY: ", body);
        const resumeId= (await params).id as Id<"resumes">;

        const resumeName: string= typeof body.resumeName=== "string"
            ? body.resumeName
            : "";

        // console.log("RESUME NAME: ", resumeName);
        // console.log("RESUME ID: ", resumeId);
        
        if (!resumeId || !resumeName)
            return NextResponse.json({success: false, error: "Bad request, you need to provide valid resume id and a new name for the resume."}, {status: 400});


        // console.log("RESUME RENAMING...");

        const result= await fetchMutation(
            api.resumes.renameResume,
            {
                newName: resumeName,
                ownerId: user.id,
                id: resumeId,
            }
        );
            return NextResponse.json({success: true, data: result}, {status: 200});
    } catch(error) {
        console.log("ERROR: ", error);
        return NextResponse.json({success: false, error: error}, {status: 500});
    }
};