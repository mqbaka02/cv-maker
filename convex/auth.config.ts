import { AuthConfig } from "convex/server";

const JWT_ISSUER = "http://localhost:3000";
const JWT_AUDIENCE = "my-resume-app";

export default {
    providers: [
        {
            type: "customJwt",
            issuer: JWT_ISSUER,
            jwks: "",
            algorithm: "RS256",
            applicationID: "latex-cv-maker"
        },
    ]
} satisfies AuthConfig;