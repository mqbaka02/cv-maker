import "server-only";
import {importPKCS8, SignJWT} from "jose";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { Id } from "@/convex/_generated/dataModel";


const JWT_ISSUER = "http://localhost:3000";
const JWT_AUDIENCE = "latex-cv-maker";
const KEY_ID= "dev-key-1";

let privateKeyPromise: ReturnType<typeof importPKCS8>| undefined;

async function getPrivateKey() {
    if (!privateKeyPromise) {
        const isProduction = process.env.NODE_ENV=== "production";

        const pem= isProduction
            ? process.env.CONVEX_AUTH_PRIVATE_KEY?.trim()
            // ? process.env.CONVEX_AUTH_PRIVATE_KEY?.replace(/\\n/g, "\n").trim()
            : await readFile(path.join(process.cwd(), "private.pem"), "utf-8");

        if (!pem) {
            throw new Error("Missing Convex private key");
        }
        console.log({
            exists: !!pem,
            length: pem?.length,
            startsCorrectly: pem?.startsWith("-----BEGIN PRIVATE KEY-----"),
            endsCorrectly: pem?.trim().endsWith("-----END PRIVATE KEY-----"),
            hasLiteralNewlines: pem?.includes("\\n"),
        });
        console.log("PEM: ", pem);

        privateKeyPromise= importPKCS8(pem.trim(), "RS256");
    }

    return privateKeyPromise;
}

export async function signConvexToken(userId: Id<"users">) {
    try{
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
    } catch(error){
        throw error;
    }
};