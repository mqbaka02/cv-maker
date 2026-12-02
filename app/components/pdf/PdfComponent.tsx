"use client";

import useFloatingPdfContext from "@/app/context/useFloatingPdfViewer";
import { ArrowDownTrayIcon, ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { usePdfVersionContext } from "../../context/usePdfVersionContext";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import {useMultipleOnScreen} from "@/app/hooks/useMultipleOnScreen";
import CustomErrorBoundary from "@/app/components/ErrorBoundary/ErrorBoundary";
import usePdfFetch from "@/app/hooks/usePdfFetch";
import { PDFViewer } from '@embedpdf/viewer-react';
import CustomPDFViewer from "./CustomPdfViewer";
import CustomViewer from "./custom-viewer/CustomViewer";

// pdfjs.GlobalWorkerOptions.workerSrc= `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;


export default function PdfComponent({ path }: { path: string }) {
    const [numPages, setNumPages]= useState<number>(0);
    const [currentPage, setCurrentPage]= useState<number>(1);
    const [scale, setScale]= useState<number>(1.0);
    const [containerWidth, setContainerWidth]= useState<number>(0);

    const containerRef= useRef<HTMLDivElement>(null);
    const {setRef, visibleIds, elementsRef} = useMultipleOnScreen({ threshold: 0.2 });

    // Measure the viewport width. contentRect already excludes the container's
    // padding, so no manual subtraction is needed. This value must NOT depend on
    // the size of the rendered pages, which is guaranteed by min-w-0 on the root
    // and grid-cols-1 on the parent grid.
    useEffect(()=> {
        const el= containerRef.current;
        if (!el) return;

        const observer= new ResizeObserver((entries)=> {
            const width= entries[0]?.contentRect.width;
            if (width) {
                setContainerWidth(Math.max(Math.floor(width), 200));
            }
        });

        observer.observe(el);
        return ()=> observer.disconnect();
    }, []);

    const scrollToPage= (pageNumber: number)=> {
        const target= Math.min(Math.max(pageNumber, 1), numPages);
        setCurrentPage(target);
        elementsRef.current.get(`page_${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    //Update the currentPage when the user is scrolling
    useEffect(()=> {
        //Make this into an array
        const visibleElements= Object.entries(visibleIds);

        // Where to store all the visible ids
        const visibles= [];
        for (const [id, bool] of visibleElements){
            if (bool)
            {
                visibles.push(id);
                // console.log("TRUE FOR: ", id);
            }
        }
        
        // This function removes the prefix "page_" from a string
        // Because the key of the pages are `page_${index}`
        // And we just need the index
        const getIndexFromId= (id: string)=> {
            const prefix= "page_";
            const index= id.indexOf(prefix);
            const stringResult= index!== -1 ? id.slice(index + prefix.length): '';
            // console.log('PAGE STRING :', stringResult);
            return parseInt(stringResult);
        };

        // Only update the current page if the last current page is not visible anymore
        // If it is updated everytime a new page appears on view, the number would flicker
        if (visibles.length> 0){
            const visiblePageNumbers= visibles.map(v=> getIndexFromId(v));
            if (!visiblePageNumbers.includes(currentPage))
                setCurrentPage(visiblePageNumbers[0]);
        }
    }, [visibleIds]);


    const context= usePdfVersionContext();
    const onContext= useFloatingPdfContext();
    const close= ()=> {
        onContext.setOn(false);
    };

    // const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileUrl = `${path}?v=${context.version}`;
    const {objUrl, loading, errorMessage, setErrorMessage} = usePdfFetch(fileUrl);

    function handleLoadError(error: any) {
        // pdf.js attaches the HTTP status to its response errors
        if (error?.name === "MissingPDFException" || error?.status === 404) {
            setErrorMessage("No resume has been generated yet.");
        } else if (error?.status === 401) {
            setErrorMessage("Your session has expired. Please refresh the page.");
        } else {
            setErrorMessage("Unable to retrieve your resume.");
        }
    }

    return (
        <div className={`w-full min-w-0 bg-[#1f2937] h-[100dvh] min-h-0 transform max-lg:row-start-1 max-lg:col-start-1 ${onContext.on ? 'translate-x-[0%]' : 'translate-x-[100%] lg:translate-x-0'} top-0 left-0 right-0 bottom-0 z-[999] transition-all duration-400`}>
            <div className="absolute top-16 right-4 z-[999] lg:hidden">
                <button className="bg-white p-2 rounded-full shadow-md"><XCircleIcon className="w-8 h-8" onClick={close} /></button>
            </div>
            {/* <PDFViewer src={objUrl} /> */}
            {objUrl && <CustomViewer src={objUrl} />}
    </div>
    );
}