import { v } from "convex/values";
import { internalQuery, mutation } from "./_generated/server";
import { SESSION_TTL_MS } from "@/app/api/auth/constants";

export const createSession= mutation({
    args: {
        userId: v.id("users"),
        tokenHash: v.string(),
        expireAt: v.number(),
    },

    
    handler: async (context, args)=> {
        const now= Date.now();
        const result= await context.db.insert("sessions", {
            ...args,
            lastActivity: now,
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

export const checkSession= mutation({
    args: {
        tokenHash: v.string(),
    },

    handler: async (context, args)=> {
        const theSession= await context.db.query("sessions").withIndex("by_token", q=> q.eq("tokenHash", args.tokenHash)).unique();

        if (!theSession) {
            return null;
        }

        const now= Date.now();
        if (theSession.expireAt< now) {
            //delete the session
            await context.db.delete("sessions", theSession._id);
            return null;
        } else {
            //extend session expiration
            await context.db.patch("sessions", theSession._id, {
                lastActivity: now + SESSION_TTL_MS,
            });
        }

        const result= await context.db.get("users", theSession.userId);
        return result? {
            creationTime: result._creationTime,
            username: result.username,
            lastname: result.lastname,
            firstname: result.firstname,
            email: result.email,
            emailVerified: result.emailVerified,
        }
        : null;
    },
});

export const getExpiredSessions= internalQuery({
    args: {},

    handler: async (context, args)=> {
        const now= Date.now();
        const result= await context.db.query("sessions").withIndex("by_expiration", q=> q.lt("expireAt", now)).collect();

        return result;
    },
});

// export const addLastActivityField= mutation({
//     args: {},

//     handler: async (context, args)=> {
//         const now= Date.now();

//         const allSessions= await context.db.query("sessions").collect();

//         allSessions.forEach(async session=> {
//             await context.db.patch("sessions", session._id, {
//                 lastActivity: now,
//             });
//             console.log("Updated session ", session._id, " last activity to : ", now, ".\n");
//         });

//         console.log("DONE.");
//     },
// });