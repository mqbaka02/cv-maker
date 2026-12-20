"use client";

import useFloatingPdfContext from "@/app/context/useFloatingPdfViewer";
import { XCircleIcon } from "@heroicons/react/24/outline";
import { usePdfVersionContext } from "../../context/usePdfVersionContext";

import usePdfFetch from "@/app/hooks/usePdfFetch";
import { LoadingIndicator } from "@/untitledui/application/loading-indicator/loading-indicator";
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import CustomViewer from "./custom-viewer/CustomViewer";


export default function PdfComponent({ path }: { path: string }) {

    const context= usePdfVersionContext();
    const onContext= useFloatingPdfContext();
    const close= ()=> {
        onContext.setOn(false);
    };

    const fileUrl= `${path}`;
    const {objUrl, loading, errorMessage}= usePdfFetch(fileUrl, context.version);

    // useEffect(()=> {
    //     console.log("LOADING: ", loading);
    // }, [loading]);

    return (
        <div className={`w-full min-w-0 bg-pdf-viewer-bg h-[100dvh] min-h-0 transform max-lg:row-start-1 max-lg:col-start-1 ${onContext.on ? 'translate-x-[0%]' : 'translate-x-[100%] lg:translate-x-0'} top-0 left-0 right-0 bottom-0 z-[999] transition-all duration-400`}>
            <div className="absolute top-16 right-4 z-[999] lg:hidden">
                <button className="bg-app-surface p-2 rounded-full shadow-md"><XCircleIcon className="w-8 h-8" onClick={close} /></button>
            </div>
            {
                loading ?
                <div className="h-full w-full flex items-center justify-center">
                    <LoadingIndicator type="line-simple" size="md" label="Loading..." />
                </div>
                :
                errorMessage ?
                <div className="w-full h-full flex items-center justify-center sm:px-8 px-4">
                    <p className="text-red-500">{errorMessage}</p>
                </div>
                :
                <>{objUrl && <CustomViewer src={objUrl} documentId="generated-resume" />}</>
            }
    </div>
    );
}