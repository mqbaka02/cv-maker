import { redirect } from "next/navigation";
import { Suspense } from "react";
import Loader from "../components/Loader";
import { getCurrentUser } from "../actions/auth";

export default function Layout({ children }: LayoutProps<"/">) {
    return (<Suspense fallback={<Loader />}>
        <RedirectIfNotConnected>
            <div className="h-screen w-full min-h-screen overflow-hidden">
                {children}
            </div>
        </RedirectIfNotConnected>
    </Suspense>);
};

async function RedirectIfNotConnected({ children }: {children: React.ReactNode}) {

    const user= await getCurrentUser();
    if (!user)
        redirect("/");

    return <>
        {children}
    </>;
};