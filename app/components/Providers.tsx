import { ReactNode, Suspense } from "react";
import { FloatingPdfStatusProvider } from "../context/useFloatingPdfViewer";
import { NotificationContextProvider } from "../context/useNotificationContext";
import AuthProviderWrapper from "./AuthProviderWrapper";
import { ConvexClientProvider } from "./ConvexProvider";
import Loader from "./Loader";

export default function Providers ({children}: {children: ReactNode}) {
    return <NotificationContextProvider>
        <FloatingPdfStatusProvider>
            <ConvexClientProvider>
                <Suspense fallback={<Loader />}>
                    <AuthProviderWrapper>
                        {children}
                    </AuthProviderWrapper>
                </Suspense>
            </ConvexClientProvider>
        </FloatingPdfStatusProvider>
    </NotificationContextProvider>;
};