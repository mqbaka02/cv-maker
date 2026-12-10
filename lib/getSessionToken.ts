import { SESSION_COOKIE_NAME } from "@/app/api/auth/constants";
import { cookies } from "next/headers";

export async function getSessionToken () {
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    return rawToken;
};