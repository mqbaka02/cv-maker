import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Loader from "../components/Loader";

export default function Layout({ children }: LayoutProps<"/">) {
    return (
        <RedirectIfNotConnected>
            <div className="flex flex-col gap-2">
                Layout
                {children}
            </div>
        </RedirectIfNotConnected>
    );
};

async function RedirectIfNotConnected({ children }: {children: React.ReactNode}) {
    
    const user= await getCurrentUser();
    if (!user)
        redirect("/");

    return <Suspense fallback={<Loader />}>
        {children}
    </Suspense>;
};