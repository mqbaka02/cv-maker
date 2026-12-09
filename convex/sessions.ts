import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const createSession= mutation({
    args: {
        userId: v.id("users"),
        tokenHash: v.string(),
        expireAt: v.number(),
    },

    handler: async (context, args)=> {
        const result= await context.db.insert("sessions", {
            ...args
        });

        return result;
    },
});

export const deleteSession= mutation({
    args: {
        tokenHash: v.string(),
    },

    handler: async (context, args)=> {
        const theSession= await context.db.query("sessions").withIndex("by_token", q=> q.eq("tokenHash", args.tokenHash)).unique();

        if (!theSession) throw new Error("Session doesn't exist");

        const result= await context.db.delete("sessions", theSession._id);
        return result;
    },
});