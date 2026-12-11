"use server";

import { fetchMutation, fetchQuery } from "convex/nextjs";
import { AuthActionState } from "./types";
import { api } from "@/convex/_generated/api";
import crypto from "node:crypto";
import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "../api/auth/constants";
import { cookies } from "next/headers";
import { hashToken } from "../api/auth/hashToken";
import { connection } from "next/server";

const logUserIn= async (identifier: string, password: string)=> {
    const authResult= await fetchQuery(api.users.verifyLogin, {
        identifier,
        password,
    });

    if (!authResult.success)
        return {error: authResult.error || "Invalid credentials"};

    if (!authResult.user)
        return {error: "User not found"};
        
    const rawToken= crypto.randomBytes(32).toString("hex");

    const expireAt= Date.now() + SESSION_TTL_MS;

    await fetchMutation(api.sessions.createSession, {
        expireAt,
        tokenHash: hashToken(rawToken),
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
};

export async function loginAction (
    _prevState: AuthActionState,
    formData: FormData,
): Promise<AuthActionState>{
    const identifier= String(formData.get("identifier") ?? "").trim();
    const password= String(formData.get("password") ?? "");

    if (!password || !identifier)
        return  {error: "Identifier or password missing"};

    try {
        await logUserIn(identifier, password);

        return {};

    } catch (error) {
        console.log("LOGIN ERROR: ", error);
        return {error: "Unable to login"};
    }
};

export async function registerAction(
    _prevState: AuthActionState,
    formData: FormData,
): Promise<AuthActionState> {

    const email= String(formData.get("email") ?? "").trim();
    const username= String(formData.get("username") ?? "").trim();
    const lastname= String(formData.get("lastname") ?? "").trim();
    const firstname= String(formData.get("firstname") ?? "").trim();
    const password= String(formData.get("password") ?? "");

    if (!password || !email || !username)
        return {error: "Username, password and email are required"};

    try {
        await fetchMutation(api.users.createUser, {
            email,
            password,
            username,
            firstname,
            lastname,
        });

        await logUserIn(username, password);
        return {};

    } catch (error) {
        console.log("ERROR: ", error);
        return {error: "Something went wrong"};
    }
};


export async function logoutAction (): Promise<void> {
    const cookieStore= await cookies();
    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (rawToken) {
        try {
            await fetchMutation(api.sessions.deleteSession, {
                tokenHash: hashToken(rawToken),
            });
        } catch (error) {
            console.log("LOGOUT ERROR: ", error);
        }
    }

    cookieStore.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV=== "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });

    //redirect??
};


export async function getCurrentUser () {
    await connection();
    const cookieStore= await cookies();

    const rawToken= cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const user= await fetchMutation(api.sessions.checkSession, {
        tokenHash: hashToken(rawToken),
    });

    // Add 7 more days to cookie lifeTime:
    // const expireAt= Date.now() + SESSION_TTL_MS;

    // cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    //     httpOnly: true,
    //     sameSite: "lax",
    //     secure: process.env.NODE_ENV=== "production",
    //     path: "/",
    //     expires: new Date(expireAt),
    //     maxAge: 60 * 60 * 24 * 7,
    // });

    return user;
};