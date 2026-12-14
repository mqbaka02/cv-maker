import { getSessionToken } from "@/lib/getSessionToken";
import { v } from "convex/values";
import { mutation, MutationCtx, query, QueryCtx } from "./_generated/server";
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
        return null
        // throw new Error("User's session not found!");


    const now= Date.now();
    if (theSession.expireAt< now) {
        //delete the session
        await context.db.delete("sessions", theSession._id);
        return null
        // throw new Error ("Session has expired!");
    }
    
    // Use that token to query the user id
    return theSession;
};

const getUserId= async (context: QueryCtx|MutationCtx)=> {
    
    const identity= await context.auth.getUserIdentity();

    if (!identity) throw new Error ("Unauthenticated");
    const userId= context.db.normalizeId("users", identity.subject);
    if (!userId) {
        throw new Error("Invalid user ID");
    }

    return userId;
};

export const getResumesOfCurrentUser= query({
    args: {
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {

        const userId= await getUserId(context);
        // Use that id to find all the resumes
        const allResumes= await context.db.query("resumes").withIndex("by_owner", q=> q.eq("owner", userId)).collect();

        return allResumes.map((resume)=> ({
            name: resume.name,
            data: resume.data,
            createdAt: resume._creationTime,
            id: resume._id,
        }));
    },
});

export const getResumeById= query({
    args: {
        id: v.id("resumes"),
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {
        
        // Query and serve the resume
        const theResume= await context.db.get("resumes", args.id);
        
        if (!theResume)
            throw new Error("Resume not found!");

        const userId= await getUserId(context);
        
        // Check that the requested resume belongs to the current user
        if (userId!== theResume?.owner)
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
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {

        const userId= await getUserId(context);

        const result= await context.db.insert("resumes", {
            data: args.resumeData,
            name: args.name,
            owner: userId,
        });
        return result;
    },
});

export const duplicateResume= mutation({
    args: {
        name: v.string(),
        sourceResumeId: v.id("resumes"),
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {
        const sourceResume= await context.db.get("resumes", args.sourceResumeId);
        if (!sourceResume)
            throw new Error("Resume not found!");

        const userId= await getUserId(context);

        if (sourceResume.owner!== userId)
            throw new Error("The source resume do not belong to this user!");

        const result= await context.db.insert("resumes", {
            data: sourceResume.data,
            name: args.name,
            owner: userId, //Needs checking //Comes from getCurrentUser so should be safe
        });
        return result;
    },
});

export const editResume= mutation({
    args: {
        id: v.id("resumes"),
        newName: v.optional(v.string()),
        resumeData: resumeType,
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {

        const theResume= await context.db.get("resumes", args.id);

        if (!theResume)
            throw new Error("Resume not found!");

        const userId= await getUserId(context);

        if (theResume.owner!== userId)
            throw new Error("Resume doesn't belong to current user!");

        const result= await context.db.patch("resumes", args.id,{
            data: args.resumeData,
            ...(args.newName && {name: args.newName}),
        });
        return result;
    },
});

export const renameResume= mutation({
    args: {
        id: v.id("resumes"),
        newName: v.string(),
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {

        const theResume= await context.db.get("resumes", args.id);
        // console.log("RESUME: ", theResume);
        
        if (!theResume)
            throw new Error("Resume not found!");

        const userId= await getUserId(context);
        
        if (theResume.owner!== userId)
            throw new Error("Resume doesn't belong to current user!");
        
        // console.log("RESUME OWNER CHECKED: ", theResume.owner);
        const result= await context.db.patch("resumes", args.id,{
            name: args.newName,
        });
        return result;
    },
});

export const deleteResume= mutation({
    args: {
        id: v.id("resumes"),
        ownerId: v.optional(v.id("users")),
    },

    handler: async (context, args)=> {

        const theResume= await context.db.get("resumes", args.id);

        if (!theResume)
            throw new Error("Resume not found!");

        const userId= await getUserId(context);

        if (theResume.owner!== userId)
            throw new Error("Resume doesn't belong to current user!");

        const result= await context.db.delete("resumes", args.id);

        return result;
    },
});