import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        username: v.string(),
        email: v.string(),
        firstname: v.optional((v.string())),
        lastname: v.optional((v.string())),
        passwordHash: v.string(),
        emailVerified: v.optional(v.string()), // Unix timestamp
        createdAt: v.string(),
        modifiedAt: v.string(),
    })
    .index("by_email", ["email"])
    .index("by_username", ["username"]),
});