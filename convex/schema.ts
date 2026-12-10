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

    resumes: defineTable({
        owner: v.id("users"),
        name: v.string(),
        data: v.object({
            firstname: v.string(),
            lastname: v.string(),
            jobTitle: v.string(),
            country: v.string(),
            city: v.string(),
            county: v.string(),
            zipcode: v.string(),
            number1: v.optional(v.string()),
            number2: v.optional(v.string()),
            email: v.string(),
            includedSections: v.object({
                info: v.boolean(),
                skills: v.boolean(),
                experience: v.boolean(),
                education: v.boolean(),
                lang: v.boolean(),
                portfolio: v.boolean(),
                references: v.boolean(),
                extra: v.boolean(),
            }),
            summary: v.string(),
            skillsets: v.array(v.object({
                key: v.string(),
                skillsetName: v.string(),
                skills: v.array(v.string()),
            })),
            experiences: v.array(v.object({
                key: v.string(),
                positionName: v.string(),
                companyName: v.string(),
                location: v.object({
                    city: v.string(),
                    country: v.string(),
                }),
                startDate: v.string(),
                endDate: v.optional(v.string()),
                descriptions: v.array(v.object({
                    key: v.string(),
                    mission: v.string(),
                })),
                isCurrent: v.boolean(),
            })),
            education: v.array(v.object({
                key: v.string(),
                degree: v.string(),
                school: v.string(),
                location: v.string(),
                date: v.string(),
            })),
            languages: v.array(v.object({
                key: v.string(),
                lang: v.string(),
                level: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("fluent"), v.literal("native/bilingual")),
            })),
            portfolio: v.array(v.object({
                key: v.string(),
                portfolioType: v.string(),
                portfolioLink: v.string(),
            })),
            references: v.array(v.object({
                key: v.string(),
                companyName: v.string(),
                referenceName: v.string(),
                referenceTitle: v.optional(v.string()),
                phoneNumber: v.string(),
                email: v.string(),
            })),
            extras: v.array(v.object({
                key: v.string(),
                description: v.string(),
                title: v.optional(v.string()),
            })),
        }),
    })
    .index("by_owner", ["owner"]),
});