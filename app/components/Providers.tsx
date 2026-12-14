import { ReactNode, Suspense } from "react";
import { FloatingPdfStatusProvider } from "../context/useFloatingPdfViewer";
import { NotificationContextProvider } from "../context/useNotificationContext";
import AuthProviderWrapper from "./AuthProviderWrapper";
import { ConvexClientProvider } from "./ConvexProvider";
import Loader from "./Loader";

export default function Providers ({children}: {children: ReactNode}) {
    return <NotificationContextProvider>
        <FloatingPdfStatusProvider>
            <Suspense fallback={<Loader />}>
                <AuthProviderWrapper>
                    <ConvexClientProvider>
                        <Suspense fallback={<Loader />}>
                            {children}
                        </Suspense>
                    </ConvexClientProvider>
                </AuthProviderWrapper>
            </Suspense>
        </FloatingPdfStatusProvider>
    </NotificationContextProvider>;
};