"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import PdfComponent from "@/app/components/pdf/PdfComponent";
import { PDFVersionProvider } from "@/app/context/usePdfVersionContext";
import { ValidationResultsProvider } from "@/app/context/useValidationResults";
import { FormStoreProvider, useCreateFormStore } from "@/app/context/useFormStore";
import { Id } from "@/convex/_generated/dataModel";
import EditorHeader from "./EditorHeader";
import TabAndForm from "./TabsAndForm";
import { initialValues } from "@/app/components/Tabs";

export default function MainComponent({ id }: { id: Id<"resumes"> }) {

    const store= useCreateFormStore(initialValues);

    return <PDFVersionProvider>
        <ValidationResultsProvider>
            <FormStoreProvider store={store}>
                <div className="flex flex-col gap-0 row-start-1 col-start-1 overflow-hidden relative h-full">
                    <EditorHeader resumeId={id} />
                    <ContainerWrapper additionalClsName="overflow-hidden h-full py-4" innerClassName="overflow-hidden h-full">
                        <TabAndForm id={id} />
                    </ContainerWrapper>
                </div>
            </FormStoreProvider>
            <PdfComponent path={`${process.env.NEXT_PUBLIC_COMPILE_API_ROUTE}/resume`} />
        </ValidationResultsProvider>
    </PDFVersionProvider>;
};
