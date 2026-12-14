import { getCurrentUser } from "@/lib/auth";
import { signConvexToken } from "@/lib/auth/convexToken";

// export const dynamic = "force-dynamic";

export async function GET() {
    const user= await getCurrentUser();

    if (!user) {
        return Response.json(
            {error: "Unauthorized"},
            {
                status: 401,
                headers: {"Cache-Control": "no-store"},
            },
        );
    }

    const token= await signConvexToken(user.id);

    return Response.json(
        {token},
        {
            status: 200,
            headers: {"Cache-Control": "no-store, private"}
        },
    );
};