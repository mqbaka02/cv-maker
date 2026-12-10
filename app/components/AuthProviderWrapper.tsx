import { getCurrentUser } from "@/lib/auth";
import { AuthContextProvider } from "../context/useAuthContext";

export default async function AuthProviderWrapper({children}: {children: React.ReactNode}) {
    const user= await getCurrentUser();
    return <AuthContextProvider user={user}>
            {children}
        </AuthContextProvider>;
};