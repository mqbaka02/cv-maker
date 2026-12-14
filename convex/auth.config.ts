import { AuthConfig } from "convex/server";

const JWT_ISSUER = "http://localhost:3000";
const JWT_AUDIENCE = "latex-cv-maker";

export default {
    providers: [
        {
            type: "customJwt",
            issuer: JWT_ISSUER,
            algorithm: "RS256",
            applicationID: JWT_AUDIENCE,
            jwks: "data:application/json;base64,eyJrZXlzIjpbeyJrdHkiOiJSU0EiLCJuIjoib1VTRFJlM0N6SXRRWFpYMHBCUW50cU9YQ04wYnlpNVVweXZCaGcwOC1ZVVJZeEJ1QVV4YVpLWHdzdS1kZ1VIdmFFU0w0b2hwNndBMHZiRTQ4RGdOSWZyVUVXUGZ4QlBOYUtNRUs2UEhxMHlhZTVoaW9zalpPSk1qTk9EV2pLeHR0VURqQnJZR0ZSNUNoVUozZzJISWdFaDEyVzVDYkowM0Q5MXFtellLY1JGUVJvcG14dFVtSnE2bkxNVHh1SXhhMmJhcE84R3hNd2t4SDF4WkJrVEF4WlY4UUdzRmEyemRGY0FJaWFZTE1aNVRmTlVDVEZlbmVXWXpxLXhZRFQ4WEIwczlkLU1WZW1CcDA2QkQtQ1hDZGxfTnJlRzBDWC1HRV9CSEUyMUJGRlpWbktPVzJaaEJnS3BRcHVta1VsRmtLNEt2RkZLNWVheG9vWGlMUmRRcWl3IiwiZSI6IkFRQUIiLCJraWQiOiJkZXYta2V5LTEiLCJ1c2UiOiJzaWciLCJhbGciOiJSUzI1NiJ9XX0=",
        },
    ]
} satisfies AuthConfig;