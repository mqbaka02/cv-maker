import { api } from "@/convex/_generated/api";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "../constants";
import { hashToken } from "../hashToken";


export async function POST(req: Request) {
    try {
        const body= await req.json();
        const identifier: string= typeof body.identifier=== "string"
            ? body.identifier.trim().toLowerCase()
            : "";
        const password: string= typeof body.password=== "string"
            ? body.password
            : "";

        if (!identifier || !password) {
            return NextResponse.json(
                { error: "Missing email/username or password" },
                { status: 400 },
            );
        }

        const authResult= await fetchQuery(api.users.verifyLogin, {
            identifier,
            password,
        });

        if (!authResult.success || !authResult.user) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 },
            );
        }

        const rawToken= crypto.randomBytes(32).toString("hex");
        const tokenHash= hashToken(rawToken);
        const expireAt= Date.now() + SESSION_TTL_MS;

        await fetchMutation(api.sessions.createSession, {
            expireAt,
            tokenHash,
            userId: authResult.user.id,
        });

        const cookieStore= await cookies();
        cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV=== "production",
            path: "/",
            expires: new Date(expireAt),
            maxAge: 60 * 60 * 24 * 7,
        });

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.log("LOGIN ERROR: ", error); //Maybe make a database log later
        return NextResponse.json(
            { error: "Unable to sign in" },
            { status: 500 },
        );
    }
};