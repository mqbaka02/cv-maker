import { hashToken, SESSION_COOKIE_NAME } from "@/app/api/auth/constants";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";
import { cookies } from "next/headers";
import "server-only";

export async function getCurrentUser () {
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!rawToken) return null;

    const user= await fetchMutation(api.sessions.checkSession, {
        tokenHash: hashToken(rawToken),
    });

    return user;
};