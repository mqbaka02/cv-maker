import { v } from "convex/values";
import { internalMutation, mutation } from "./_generated/server";
import { SESSION_TTL_MS } from "@/app/api/auth/constants";

const TOUCH_INTERVAL_MS= 60 * 60 * 1000; // Write at most once per hour.

export const touchPublicSession= mutation({
    args: {
        tokenHash: v.string(),
    },

    handler: async (context, args)=> {
        const now= Date.now();
        const theSession= await context.db.query("publicSessions").withIndex("by_token", q=> q.eq("tokenHash", args.tokenHash)).unique();

        if (!theSession) {
            await context.db.insert("publicSessions", {
                tokenHash: args.tokenHash,
                expireAt: now + SESSION_TTL_MS,
                lastActivity: now,
            });
            return true;
        }

        if (theSession.expireAt< now) {
            await context.db.delete("publicSessions", theSession._id);
            return false;
        }

        if (theSession.lastActivity + TOUCH_INTERVAL_MS< now) {
            await context.db.patch("publicSessions", theSession._id, {
                expireAt: now + SESSION_TTL_MS,
                lastActivity: now,
            });
        }

        return true;
    },
});

export const deleteExpiredPublicSessions= internalMutation({
    args: {},

    handler: async (context, args)=> {
        const now= Date.now();

        const expiredSessions= await context.db.query("publicSessions").withIndex("by_expiration", q=> q.lt("expireAt", now)).collect();
        for (const session of expiredSessions) {
            await context.db.delete("publicSessions", session._id);
        }
    },
});
