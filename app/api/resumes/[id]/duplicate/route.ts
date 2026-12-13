import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getCurrentUser } from "@/lib/auth";
import { fetchMutation } from "convex/nextjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {

    const user= await getCurrentUser();
    if (!user)
        return NextResponse.json({success: false, error: "Unauthenticated"}, {status: 401});

    try{
        const body= await req.json();
        const resumeId: Id<"resumes">= typeof body.resumeId=== "string"
            ? body.resumeId
            : "";

        const resumeName: string= typeof body.resumeName=== "string"
            ? body.resumeName
            : String(Date.now());
        
        if (!resumeId)
            return NextResponse.json({success: false, error: "Bad request, you need to provide valid resume id."}, {status: 400});


        const result= await fetchMutation(
            api.resumes.duplicateResume,
            {
                name: resumeName,
                ownerId: user.id,
                sourceResumeId: resumeId,
            }
        );
            return NextResponse.json({success: true, data: result}, {status: 200});
    } catch(error) {
        return NextResponse.json({success: false, error: error}, {status: 500});
    }
};