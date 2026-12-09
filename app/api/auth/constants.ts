import crypto from "node:crypto";

export const SESSION_COOKIE_NAME= "app_session";
export const SESSION_TTL_MS= 1_000 * 60 * 60 * 24 * 7;

export const hashToken= (token: string)=> {
    return crypto.createHash("sha256").update(token).digest("hex");
};