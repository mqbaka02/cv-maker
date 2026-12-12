import { redirect } from "next/navigation";
import { Suspense } from "react";
import Loader from "../components/Loader";
import { getCurrentUser } from "../actions/auth";

export default function Layout({ children }: LayoutProps<"/">) {
    return (<Suspense fallback={<Loader />}>
        <RedirectIfNotConnected>
            <div className="flex flex-col gap-2">
                Layout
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
    </>
    ;
};