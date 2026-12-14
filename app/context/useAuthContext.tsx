"use client";

import { Id } from "@/convex/_generated/dataModel";
import { createContext, useContext } from "react";

type SessionUser = {
    creationTime: number,
    username: string,
    lastname?: string,
    firstname?: string,
    email: string,
    id: Id<"users">,
    emailVerified?: number,
} | null;

type AuthContextValue = {
  user: SessionUser;
};

const AuthContext= createContext<AuthContextValue>({user: null});

export default function useAuthContext() {
    const context= useContext(AuthContext);
    if (!context) throw new Error ("Context is missing!");

    return context;
};

export function AuthContextProvider ({user, children}:{user: SessionUser|null, children: React.ReactNode}) {
    return <AuthContext.Provider value={{user: user}}>
        {children}
    </AuthContext.Provider>;
};