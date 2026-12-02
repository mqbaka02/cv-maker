"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

interface PDFViewerProps {
    src: string;
    className?: string;
}

export default function CustomPDFViewer({ src, className }: PDFViewerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);

    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [pageCount, setPageCount] = useState(0);
    const [containerWidth, setContainerWidth] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Observe container width.
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver(([entry]) => {
            setContainerWidth(entry.contentRect.width);
        });

        observer.observe(container);

        return () => observer.disconnect();
    }, []);

    // Load the PDF document.
    useEffect(() => {
        if (!src) return;

        let cancelled = false;
        let loadingTask: ReturnType<
            typeof import("pdfjs-dist").getDocument
        > | undefined;

        setLoading(true);
        setError(null);
        setPdf(null);
        setPageCount(0);

        async function loadPDF() {
            try {
                const pdfjs = await import("pdfjs-dist");

                if (cancelled) return;

                pdfjs.GlobalWorkerOptions.workerSrc =
                    "/pdf.worker.min.mjs";

                loadingTask = pdfjs.getDocument({
                    url: src,
                });

                if (cancelled) {
                    loadingTask.destroy();
                    return;
                }

                const document = await loadingTask.promise;

                // if (cancelled) {
                //   await document.destroy();
                //   return;
                // }

                setPdf(document);
                setPageCount(document.numPages);
                setLoading(false);
            } catch (err) {
                if (cancelled) return;

                console.error("PDF loading error:", err);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load PDF."
                );
                setLoading(false);
            }
        }

        loadPDF();

        return () => {
            cancelled = true;

            if (loadingTask) {
                void loadingTask.destroy();
            }
        };
    }, [src]);

    // Render PDF pages.
    useEffect(() => {
        if (!pdf || !containerWidth || !pageCount) return;

        let cancelled = false;
        const renderTasks: RenderTask[] = [];

        async function renderPages() {
            try {
                const pixelRatio = window.devicePixelRatio || 1;

                for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
                    if (cancelled) return;

                    const canvas = canvasRefs.current[pageNumber - 1];
                    if (!canvas) continue;

                    const page = await pdf!.getPage(pageNumber);

                    if (cancelled) return;

                    const originalViewport = page.getViewport({
                        scale: 1,
                    });

                    const scale = containerWidth / originalViewport.width;

                    const viewport = page.getViewport({ scale });

                    const context = canvas.getContext("2d");
                    if (!context) continue;

                    canvas.width = Math.floor(viewport.width * pixelRatio);
                    canvas.height = Math.floor(viewport.height * pixelRatio);

                    canvas.style.width = `${viewport.width}px`;
                    canvas.style.height = `${viewport.height}px`;

                    const renderTask = page.render({
                        canvas,
                        canvasContext: context,
                        viewport,
                        transform: [
                            pixelRatio, 0,
                            0, pixelRatio,
                            0, 0,
                        ],
                    });

                    renderTasks.push(renderTask);

                    await renderTask.promise;
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("PDF rendering error:", err);
                }
            }
        }

        renderPages();

        return () => {
            cancelled = true;
            renderTasks.forEach((task) => task.cancel());
        };
    }, [pdf, pageCount, containerWidth]);

    return (
        <div
            ref={containerRef}
            className={className}
            style={{
                width: "100%",
                overflow: "auto",
            }}
        >
            {loading && <p>Loading PDF...</p>}

            {error && (
                <p role="alert" style={{ color: "red" }}>
                    Error loading PDF: {error}
                </p>
            )}

            {pdf && (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "16px",
                    }}
                >
                    {Array.from(
                        { length: pageCount },
                        (_, index) => (
                            <canvas
                                key={index}
                                ref={(element) => {
                                    canvasRefs.current[index] = element;
                                }}
                                style={{
                                    display: "block",
                                    maxWidth: "100%",
                                    background: "white",
                                }}
                            />
                        )
                    )}
                </div>
            )}
        </div>
    );
}
