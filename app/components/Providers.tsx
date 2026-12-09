import { ReactNode } from "react";
import { NotificationContextProvider } from "../context/useNotificationContext";
import { FloatingPdfStatusProvider } from "../context/useFloatingPdfViewer";
import { ConvexClientProvider } from "./ConvexProvider";
import { AuthContextProvider } from "../context/useAuthContext";
import { getCurrentUser } from "@/lib/auth";

export default async function Providers ({children}: {children: ReactNode}) {
    const user= await getCurrentUser();
    return <NotificationContextProvider>
        <FloatingPdfStatusProvider>
            <ConvexClientProvider>
                <AuthContextProvider user={user}>
                    {children}
                </AuthContextProvider>
            </ConvexClientProvider>
        </FloatingPdfStatusProvider>
    </NotificationContextProvider>;
};