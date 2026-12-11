import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "../constants";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { NextResponse } from "next/server";
import { hashToken } from "../hashToken";

export async function POST() {
    try {
        const cookieStore= await cookies();
        const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;

        if (rawToken) {
            await fetchMutation(api.sessions.deleteSession, {
                tokenHash: hashToken(rawToken),
            });
        }

        cookieStore.set(SESSION_COOKIE_NAME, "", {
            httpOnly: true,
            secure: process.env.NODE_ENV=== "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return NextResponse.json({ok: true});
    } catch (error) {
        console.log("LOGOUT ERROR: ", error);
        return NextResponse.json(
            {error: "Unable to log out"},
            {status: 500},
        );
    }
};