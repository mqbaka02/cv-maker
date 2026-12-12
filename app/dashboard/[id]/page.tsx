import { Suspense } from "react";
import MainComponent from "./MainContent";
import Loader from "@/app/components/Loader";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
    return <div className="h-full w-full min-h-[100dvh] flex items-center justify-center">
        <main className="w-full flex flex-col gap-0">
            <Suspense fallback={<Loader />}>
                <InnerComponent params={params} />
            </Suspense>
        </main>
    </div>;
};

const InnerComponent= async ({ params }: { params: Promise<{ id: string }> })=> {
    const { id } = await params;
    return <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-2 h-[100dvh] relative overflow-hidden">
        <MainComponent id={id} />
    </div>;
};