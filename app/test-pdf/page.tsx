"use client";

import dynamic from "next/dynamic";

const Compo = dynamic(() => import("./Component"), { ssr: false });

export default function Page() {
    // return <>TAY</>;
    return <Compo />;
};