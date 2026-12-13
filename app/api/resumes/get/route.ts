import { api } from "@/convex/_generated/api";
import { getCurrentUser } from "@/lib/auth";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { NextResponse } from "next/server";

export async function GET() {
    const user= await getCurrentUser();
    if (!user)
        return NextResponse.json({success: false, message: "Unauthenticated"}, {status: 401});

    const userId= user.id;
    try{
        const allResumes= await fetchQuery(api.resumes.getResumesOfCurrentUser, {ownerId: userId});
        const res= NextResponse.json({success: true, data: allResumes}, {status: 200});
        return res;
    } catch(error){
        return NextResponse.json({success: false, error: error}, {status: 500});
    }
};