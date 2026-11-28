"use client";

import dynamic from "next/dynamic";

const PdfTest = dynamic(() => import("@/app/pdf-test/Comp"), { ssr: false });

export default function Page() {
    return <PdfTest />;
}