import { PUBLIC_SESSION_COOKIE_NAME, SESSION_TTL_MS } from "@/app/api/auth/constants";
import { hashToken } from "@/app/api/auth/hashToken";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const cookieStore= await cookies();

    let sessionId= cookieStore.get(PUBLIC_SESSION_COOKIE_NAME)?.value;

    if (sessionId) {
        const active= await fetchMutation(api.publicSessions.touchPublicSession, {
            tokenHash: hashToken(sessionId),
        });

        if (!active) sessionId= undefined;
    }

    if (!sessionId) {
        sessionId= crypto.randomUUID();
        await fetchMutation(api.publicSessions.touchPublicSession, {
            tokenHash: hashToken(sessionId),
        });
    }

    const response= NextResponse.json({success: true});
    const expireAt= Date.now() + SESSION_TTL_MS;

    response.cookies.set(PUBLIC_SESSION_COOKIE_NAME, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV=== "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(expireAt),
        maxAge: 60 * 60 * 24 * 7,
    });

    return response;
};
