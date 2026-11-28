"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type PdfVersionContextType = {
    version: string;
    refreshPDF: () => void;
};


const PDFVersionContext = createContext<PdfVersionContextType | null>(null);

function PDFVersionProvider({ children }: { children: React.ReactNode }) {
    const [version, setVersion] = useState("0");

    const refreshPDF = useCallback(() => {
        setVersion(String(Date.now()));
    }, []);


    const value = useMemo(
        () => ({ version, refreshPDF }),
        [version, refreshPDF],
    );

    return <PDFVersionContext.Provider value={value}>{children}</PDFVersionContext.Provider>;
}

function usePdfVersionContext() {
    const context = useContext(PDFVersionContext);
    if (!context) throw new Error("Context missing!");
    return context;
}

export { PDFVersionProvider, usePdfVersionContext };