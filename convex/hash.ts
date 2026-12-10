
export async function sha256Hex(token: string): Promise<string> {
    const encoded= new TextEncoder().encode(token);
    const digest= await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest), (b)=>
        b.toString(16).padStart(2, "0")
    ).join("");
}