"use client";

import { useConvexAuth } from "@/lib/auth/useConvexAuth";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";

const convex= new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: React.ReactNode }) {
    return <ConvexProviderWithAuth client={ convex } useAuth={useConvexAuth}>{children}</ConvexProviderWithAuth>;
};