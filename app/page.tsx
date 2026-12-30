"use client";

import { redirect } from "next/navigation";
import MainForm from "./components/MainForm";
import PdfComponent from "./components/pdf/PdfComponent";
import useAuthContext from "./context/useAuthContext";
import { PDFVersionProvider } from "./context/usePdfVersionContext";
import { ValidationResultsProvider } from "./context/useValidationResults";
import BreveModal from "./components/BreveModal";

export default function Home() {
  
  const userContext= useAuthContext();
  if (!!userContext.user)
    redirect("/dashboard");

  return (
    <div className="h-full w-full min-h-[100dvh] flex items-center justify-center">
      <main className="w-full flex flex-col gap-0">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-2 h-[100dvh] relative overflow-hidden">
          <BreveModal />
          <PDFVersionProvider>
            <ValidationResultsProvider>
              <MainForm />
              <PdfComponent path={`${process.env.NEXT_PUBLIC_COMPILE_API_ROUTE}/resume`} />
            </ValidationResultsProvider>
          </PDFVersionProvider>
        </div>
      </main>
    </div>
  );
}