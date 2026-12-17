import "server-only";
import {importPKCS8, SignJWT} from "jose";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { Id } from "@/convex/_generated/dataModel";


const JWT_ISSUER = "http://localhost:3000";
const JWT_AUDIENCE = "latex-cv-maker";
const KEY_ID= "dev-key-1";

let privateKeyPromise: ReturnType<typeof importPKCS8>| undefined;

async function getPrivateKey () {
    if (!privateKeyPromise) {
        const isProduction= (process.env.NODE_ENV==="production");
        if (isProduction)
            privateKeyPromise= importPKCS8(process.env.CONVEX_AUTH_PRIVATE_KEY!, "RS256")
        else
            privateKeyPromise= readFile(path.join(process.cwd(), "private.pem"), "utf-8").then((pem)=> importPKCS8(pem, "RS256"));
    }

    return privateKeyPromise;
};

export async function signConvexToken(userId: Id<"users">) {
    const privateKey= await getPrivateKey();

    return new SignJWT({})
    .setProtectedHeader({
        alg: "RS256",
        kid: KEY_ID,
        typ: "JWT",
    })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(privateKey);
};