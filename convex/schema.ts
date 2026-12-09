import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        username: v.string(),
        email: v.string(),
        firstname: v.optional((v.string())),
        lastname: v.optional((v.string())),
        passwordHash: v.string(),
        emailVerified: v.optional(v.number()), // Unix timestamp, undefined means not verified and the value is the time when it was verified
        createdAt: v.number(),
        modifiedAt: v.number(),
    })
    .index("by_email", ["email"])
    .index("by_username", ["username"]),

    sessions: defineTable({
        userId: v.id("users"),
        tokenHash: v.string(),
        expireAt: v.number(),
    })
    .index("by_user_id", ["userId"])
    .index("by_token", ["tokenHash"]),
});