import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "./api/auth/constants";

export function proxy (request: NextRequest) {
    const response= NextResponse.next();

    const rawToken= request.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (rawToken){
        const expireAt = Date.now() + SESSION_TTL_MS;
        
            response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            expires: new Date(expireAt),
            maxAge: 60 * 60 * 24 * 7,
        });
    }

    return response;
};