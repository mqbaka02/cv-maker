import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { resumeType } from "@/convex/types";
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
        const resumeData: resumeType | undefined= typeof body.resumeData=== "object"
            ? body.resumeData
            : undefined;

        const resumeName: string|undefined= typeof body.resumeName=== "string"
            ? body.resumeName
            : undefined;
        
        if (!resumeId || !resumeData)
            return NextResponse.json({success: false, error: "Bad request, you need to provide valid resume data and resume id."}, {status: 400});

        const result= await fetchMutation(
            api.resumes.editResume,
            {
                ...(resumeName&& {newName: resumeName}),
                ownerId: user.id,
                resumeData: resumeData,
                id: resumeId,
            }
        );
            return NextResponse.json({success: true, data: result}, {status: 200});
    } catch(error) {
        return NextResponse.json({success: false, error: error}, {status: 500});
    }
};