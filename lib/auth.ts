import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "@/app/api/auth/constants";
import { hashToken } from "@/app/api/auth/hashToken";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { cookies } from "next/headers";
import { connection } from "next/server";
import "server-only";

export async function getCurrentUser () {
    await connection();
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const user= await fetchMutation(api.sessions.checkSession, {
        tokenHash: hashToken(rawToken),
    });

    // Add 7 more days to cookie lifeTime:
    const expireAt= Date.now() + SESSION_TTL_MS;

    cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV=== "production",
        path: "/",
        expires: new Date(expireAt),
        maxAge: 60 * 60 * 24 * 7,
    });

    return user;
};

/**
 * Returns the session cookie which will be the public_session_id cookie value if
 * the user is not logged in and the app_session cookie oitherwise
 */
export const getSessionId= async ()=> {
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) return rawToken;

    const sessionId= cookieStore.get("public_session_id")?.value;
    if (!sessionId) return null;

    return sessionId;
};