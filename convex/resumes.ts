import { v } from "convex/values";
import { mutation, MutationCtx } from "./_generated/server";
import { getSessionToken } from "@/lib/getSessionToken";
import { sha256Hex } from "./hash";
import { resumeType } from "./schema";

const getSession= async (context: MutationCtx)=> {

    const rawToken= await getSessionToken();
    
    if (!rawToken)
        throw new Error("User is not logged in!");

    const hashToken= await sha256Hex(rawToken);
    
    // Find the session using the hashed session token
    const theSession= await context.db.query("sessions").withIndex("by_token", q=> q.eq("tokenHash", hashToken)).unique();
    
    if (!theSession)
        throw new Error("User's session not found!");


    const now= Date.now();
    if (theSession.expireAt< now) {
        //delete the session
        await context.db.delete("sessions", theSession._id);
        throw new Error ("Session has expired!");
    }
    
    // Use that token to query the user id
    return theSession;
};

export const getResumesOfCurrentUser= mutation({
    args: {},

    handler: async (context, args)=> {
        const theSession= await getSession(context);

        // Use that token to query the user id
        const ownerId= theSession.userId;

        // Use that id to find all the resumes
        const allResumes= await context.db.query("resumes").withIndex("by_owner", q=> q.eq("owner", ownerId)).collect();

        return allResumes.map((resume)=> ({
            name: resume.name,
            data: resume.data,
            createdAt: resume._creationTime,
            id: resume._id,
        }));
    },
});

export const getResumeById= mutation({
    args: {
        id: v.id("resumes"),
    },

    handler: async (context, args)=> {
        const theSession= await getSession(context);
        
        // Use that token to query the user id
        const ownerId= theSession.userId;
        
        // Query and serve the resume
        const theResume= await context.db.get("resumes", args.id);
        
        if (!theResume)
            throw new Error("Resume not found!");
        
        // Check that the requested resume belongs to the current user
        if (ownerId!== theResume?.owner)
            throw new Error("This resume doesn't belong to the current user!");

        return {
            createdAt: theResume._creationTime,
            name: theResume.name,
            data: theResume.data,
        };

    },
});

export const createResume= mutation({
    args: {
        name: v.string(),
        resumeData: resumeType,
    },

    handler: async (context, args)=> {
        const theSession= await getSession(context);

        const result= await context.db.insert("resumes", {
            data: args.resumeData,
            name: args.name,
            owner: theSession.userId,
        });
        return result;
    },
});

export const editResume= mutation({
    args: {
        id: v.id("resumes"),
        newName: v.optional(v.string()),
        resumeData: resumeType,
    },

    handler: async (context, args)=> {
        const theSession= await getSession(context);

        const theResume= await context.db.get("resumes", args.id);

        if (!theResume)
            throw new Error("Resume not found!");

        if (theResume.owner!== theSession.userId)
            throw new Error("Resume doesn't belong to current user!");

        const result= await context.db.patch("resumes", args.id,{
            data: args.resumeData,
            ...(args.newName && {name: args.newName}),
        });
        return result;
    },
});

export const deleteResume= mutation({
    args: {
        id: v.id("resumes"),
    },

    handler: async (context, args)=> {
        const theSession= await getSession(context);

        const theResume= await context.db.get("resumes", args.id);

        if (!theResume)
            throw new Error("Resume not found!");

        if (theResume.owner!== theSession.userId)
            throw new Error("Resume doesn't belong to current user!");

        const result= await context.db.delete("resumes", args.id);

        return result;
    },
});