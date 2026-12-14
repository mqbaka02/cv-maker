import { exportJWK, importSPKI } from "jose";
import { readFile } from "node:fs/promises";

const publicPem= await readFile('./public.pem', "utf-8");
const publicKey= await importSPKI(publicPem, "RS256");

const jwk= await exportJWK(publicKey);

jwk.kid= "dev-key-1";
jwk.use= "sig";
jwk.alg= "RS256";

const jwks= JSON.stringify({ keys: [jwk] });

console.log(
  `data:application/json;base64,${Buffer.from(jwks).toString("base64")}`
);