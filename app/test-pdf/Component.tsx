"use client";

import { Document, Page, pdfjs } from "react-pdf";
import usePdfFetch from "../hooks/usePdfFetch";
import { useState } from "react";


pdfjs.GlobalWorkerOptions.workerSrc= `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function Compo() {
    const {objUrl, loading, errorMessage, setErrorMessage}= usePdfFetch("/api/resume");

    const [numPages, setNumPages]= useState<number>(0);
    const [currentPage, setCurrentPage]= useState<number>(1);
    const [scale, setScale]= useState<number>(1.0);
    const [containerWidth, setContainerWidth]= useState<number>(0);
    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold">PDF Viewer</h1>
            {
                loading ? (
                    <div className="text-gray-500">Loading...</div>
                ) : errorMessage ? (
                    <div className="text-red-500">
                        Error: {errorMessage}
                        <button className="ml-2 text-blue-500 underline" onClick={() => setErrorMessage(null)}>Dismiss</button>
                    </div>
                ) :
            
                    <Document
                        file={objUrl}
                        onLoadStart={() => setErrorMessage(null)}
                        onLoadSuccess={({ numPages }) => {
                            setErrorMessage(null);
                            setNumPages(numPages);
                            setCurrentPage(1);
                        }}
                        // onLoadError={handleLoadError}
                        // onSourceError={handleLoadError}
                        loading={<div className="py-10 text-neutral-500">Loading PDF...</div>}
                        error={
                            <div role="alert" className="pdf-error">
                                {errorMessage ?? "Failed to load PDF."}
                            </div>
                        }
                    >
                        {Array.from(new Array(numPages), (_, index) => (
                            <div
                                key={`page_${index + 1}`}
                                className="shadow-md bg-white mb-4 last:mb-0"
                            >
                                <Page
                                    pageNumber={index + 1}
                                    width={500}
                                    renderTextLayer={true}
                                    renderAnnotationLayer={true}
                                />
                            </div>
                        ))}
                    </Document>
            }
        </div>
    );
};