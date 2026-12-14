import useAuthContext from "@/app/context/useAuthContext";
import { useCallback } from "react";

export function useConvexAuth() {
    const {user}= useAuthContext();

    const fetchAccessToken= useCallback(async ()=> {
        try {
            const response= await fetch("/api/auth/convex-token", {
                cache: "no-store",
                credentials: "same-origin",
            });

            if (!response.ok) return null;

            const data: {token: string}= await response.json();

            return data.token;
        } catch (error) {
            console.log("ERROR CONVEX TOKEN FETCH: ", error);
            return null;
        }
    }, []);

    return {
        isLoading: false,
        fetchAccessToken,
        isAuthenticated: !!user,
    }
};