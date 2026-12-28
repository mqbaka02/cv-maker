import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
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

export const deleteExpiredSessions= internalMutation({
    args: {},

    handler: async (context, args)=> {
        const now= Date.now();

        const expiredSessions= await context.db.query("sessions").withIndex("by_expiration", q=> q.lt("expireAt", now)).collect();
        for (const session of expiredSessions) {
            await context.db.delete("sessions", session._id);
        }
    },
});

export const getActiveIds= query({
    args: {
        secret: v.string(),
    },

    handler: async (context, args)=> {
        // console.log("PROVIDED SECRET: ", args.secret);
        if (args.secret!== process.env.LCM_CLEANUP_SECRET)
            throw new Error("Secret is missing, check .env");

        const now= Date.now();
        const activeSessions= await context.db.query("sessions").withIndex("by_expiration", q=> q.gte("expireAt", now)).collect();
        const activePublicSessions= await context.db.query("publicSessions").withIndex("by_expiration", q=> q.gte("expireAt", now)).collect();

        return [...activeSessions, ...activePublicSessions].map(s=> ({
            tokenHash: s.tokenHash,
        }));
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
                lastActivity: now,
                expireAt: now + SESSION_TTL_MS,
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
            id: result._id,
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