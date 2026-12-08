import { ReactNode } from "react";
import { NotificationContextProvider } from "../context/useNotificationContext";
import { FloatingPdfStatusProvider } from "../context/useFloatingPdfViewer";
import { ConvexClientProvider } from "./ConvexProvider";

export default function Providers ({children}: {children: ReactNode}) {
    return <NotificationContextProvider>
        <FloatingPdfStatusProvider>
            <ConvexClientProvider>
                {children}
            </ConvexClientProvider>
        </FloatingPdfStatusProvider>
    </NotificationContextProvider>;
};