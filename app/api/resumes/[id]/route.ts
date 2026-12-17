import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getCurrentUser } from "@/lib/auth";
import { fetchQuery } from "convex/nextjs";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
    const user= await getCurrentUser();
    const id= (await params).id as Id<"resumes">;
    if (!user)
        return NextResponse.json({success: false, message: "Unauthenticated"}, {status: 401});

    const userId= user.id;
    try{
        const allResumes= await fetchQuery(api.resumes.getResumeById, {ownerId: userId, id: id});
        const res= NextResponse.json({success: true, data: allResumes}, {status: 200});
        return res;
    } catch(error){
        return NextResponse.json({success: false, error: error}, {status: 500});
    }
};