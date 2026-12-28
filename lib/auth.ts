import { PUBLIC_SESSION_COOKIE_NAME, SESSION_COOKIE_NAME, SESSION_TTL_MS } from "@/app/api/auth/constants";
import { hashToken } from "@/app/api/auth/hashToken";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { cookies } from "next/headers";
import { connection } from "next/server";
import "server-only";

const slideSessionCookie= (cookieStore: Awaited<ReturnType<typeof cookies>>, name: string, value: string)=> {
    // Add 7 more days to cookie lifeTime:
    const expireAt= Date.now() + SESSION_TTL_MS;

    cookieStore.set(name, value, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV=== "production",
        path: "/",
        expires: new Date(expireAt),
        maxAge: 60 * 60 * 24 * 7,
    });
};

export async function getCurrentUser () {
    await connection();
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const user= await fetchMutation(api.sessions.checkSession, {
        tokenHash: hashToken(rawToken),
    });

    if (user) slideSessionCookie(cookieStore, SESSION_COOKIE_NAME, rawToken);

    return user;
};

/**
 * Returns the session cookie which will be the public_session_id cookie value if
 * the user is not logged in and the app_session cookie oitherwise
 * Returns null if the session is missing, invalid or expired.
 */
export const getSessionId= async ()=> {
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
        const user= await fetchMutation(api.sessions.checkSession, {
            tokenHash: hashToken(rawToken),
        });

        if (!user) return null;

        slideSessionCookie(cookieStore, SESSION_COOKIE_NAME, rawToken);
        return rawToken;
    }

    const publicSessionId= cookieStore.get(PUBLIC_SESSION_COOKIE_NAME)?.value;
    if (!publicSessionId) return null;

    const active= await fetchMutation(api.publicSessions.touchPublicSession, {
        tokenHash: hashToken(publicSessionId),
    });

    if (!active) return null;

    slideSessionCookie(cookieStore, PUBLIC_SESSION_COOKIE_NAME, publicSessionId);
    return publicSessionId;
};
