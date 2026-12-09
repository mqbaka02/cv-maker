import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

function bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes, (b)=> b.toString(16).padStart(2, "0")).join("");
}

async function hashPasswordWebCrypto(password: string): Promise<string> {
    const saltBuffer= new ArrayBuffer(16);
    const salt= new Uint8Array(saltBuffer);
    globalThis.crypto.getRandomValues(salt);

    const keyMaterial= await globalThis.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    // 100,000 iterations is the OWASP minimum for PBKDF2-HMAC-SHA256
    const derivedBits= await globalThis.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: 100_000,
            hash: "SHA-256",
        },
        keyMaterial,
        512 // 64 bytes
    );

    return `${bytesToHex(salt)}:${bytesToHex(new Uint8Array(derivedBits))}`;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
    if (hex.length % 2 !== 0) {
        throw new Error("Invalid hex string");
    }
    const buffer= new ArrayBuffer(hex.length / 2);
    const bytes= new Uint8Array(buffer);
    for (let i= 0; i < bytes.length; i++) {
        bytes[i]= Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) {
        return false;
    }
    let diff= 0;
    for (let i= 0; i < a.length; i++) {
        diff |= a[i] ^ b[i];
    }
    return diff=== 0;
}

async function verifyPasswordWebCrypto(
    password: string,
    storedHash: string
): Promise<boolean> {
    const parts= storedHash.split(":");
    if (parts.length !== 2) {
        return false;
    }

    const [saltHex, expectedHex]= parts;
    const salt= hexToBytes(saltHex);
    const expectedBytes= hexToBytes(expectedHex);

    const keyMaterial= await globalThis.crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    // Must match iterations (100_000), hash ("SHA-256"), and length (512 bits) used in createUser
    const derivedBits= await globalThis.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: 100_000,
            hash: "SHA-256",
        },
        keyMaterial,
        expectedBytes.length * 8
    );

    const candidateBytes= new Uint8Array(derivedBits);
    return constantTimeEqual(candidateBytes, expectedBytes);
}

export const createUser= mutation({
    args: {
        username: v.string(),
        password: v.string(),
        firstname: v.optional(v.string()),
        lastname: v.optional(v.string()),
        email: v.string(),
    },

    handler: async (context, args)=> {

        const now= Date.now();
        const passwordHash= await hashPasswordWebCrypto(args.password);

        const result= await context.db.insert("users", {
            createdAt: now,
            email: args.email.trim().toLowerCase(),
            modifiedAt: now,
            passwordHash,
            firstname: args.firstname?.trim().toLowerCase(),
            lastname: args.lastname?.trim().toLowerCase(),
            username: args.username.trim(), //Let's make username case sensitive
        });

        return result;
    },
});

// export const getUser= query({
//     args: {},

//     handler: async (context, args)=> {},
// });

export const verifyLogin= query({
    args: {
        identifier: v.string(),
        password: v.string(),
    },

    handler: async (context, args)=> {
        const userByEmail= await context.db.query("users").withIndex("by_email", q=> q.eq("email", args.identifier.trim().toLowerCase())).unique();
        const userByUsername= await context.db.query("users").withIndex("by_username", q=> q.eq("username", args.identifier.trim())).unique(); //case sensitive

        let foundUser;

        if (userByEmail) {
            foundUser= userByEmail;
        } else if (userByUsername) {
            foundUser= userByUsername;
        } else {
            return {success: false, error: "Invalid credentials"};
        }

        const matches= await verifyPasswordWebCrypto(args.password, foundUser.passwordHash);

        if (!matches) {
            return {success: false, error: "Invalid credentials"};
        }

        return {
            success: true,
            user: {
                username: foundUser.username,
                lastname: foundUser.lastname,
                firstname: foundUser.firstname,
                email: foundUser.email,
                id: foundUser._id,
            }
        };
    },
});