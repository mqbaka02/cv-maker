"use client";

import {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
    type CSSProperties,
} from "react";
import type {
    PDFDocumentProxy,
    PageViewport,
    RenderTask,
    TextLayer,
} from "pdfjs-dist";
import { loadPdfJs } from "./pdfjs";
import { applyHighlights } from "./highlight";
import type { LinkTarget, PageMatch } from "./types";

// Browsers (notably iOS Safari) refuse or crash on very large canvases.
const MAX_CANVAS_PIXELS= 16_777_216;
const SAFE_PROTOCOLS= new Set(["http:", "https:", "mailto:", "tel:"]);

interface LinkAnnotation {
    subtype?: string;
    rect?: number[];
    url?: string;
    dest?: unknown;
    action?: string;
}

interface PDFPageProps {
    pdf: PDFDocumentProxy;
    pageNumber: number;
    /** Viewport at scale 1 – only used to size the placeholder. */
    baseViewport: PageViewport;
    scale: number;
    /** The scrolling element, used as the IntersectionObserver root. */
    scrollRoot: HTMLElement | null;
    matches: PageMatch[];
    /** Global index of the active match if it lives on this page, else -1. */
    activeMatchIndex: number;
    /** Bumps every time the user navigates to a match. */
    focusNonce: number;
    onLinkClick: (target: LinkTarget)=> void;
}

function isCancellation(err: unknown) {
    return (
        err instanceof Error &&
        (err.name=== "RenderingCancelledException" ||
            /cancel|destroyed|sendWithPromise/i.test(err.message))
    );
}

function freeCanvas(canvas: HTMLCanvasElement) {
    // Setting the size to 0 makes browsers release the backing store.
    canvas.width= 0;
    canvas.height= 0;
}

function isSafeUrl(url: string) {
    try {
        return SAFE_PROTOCOLS.has(new URL(url, window.location.href).protocol);
    } catch {
        return false;
    }
}

/** Builds clickable <a> overlays for the page's link annotations. */
function buildLinkLayer(
    annotations: LinkAnnotation[],
    viewport: PageViewport,
    onClick: (target: LinkTarget)=> void
) {
    const layer= document.createElement("div");
    layer.className= "pdfv-link-layer";

    for (const annot of annotations) {
        if (annot.subtype !== "Link" || !Array.isArray(annot.rect)) continue;

        const link= document.createElement("a");

        if (annot.url) {
            if (!isSafeUrl(annot.url)) continue;
            link.href= annot.url;
            link.target= "_blank";
            link.rel= "noopener noreferrer";
            link.title= annot.url;
        } else if (annot.dest) {
            const dest= annot.dest;
            link.href= "#";
            link.addEventListener("click", (event)=> {
                event.preventDefault();
                onClick({ dest });
            });
        } else if (annot.action) {
            const action= annot.action;
            link.href= "#";
            link.addEventListener("click", (event)=> {
                event.preventDefault();
                onClick({ action });
            });
        } else {
            continue;
        }

        // Convert two opposite corners (works in every pdf.js version).
        const [x1, y1]= viewport.convertToViewportPoint(annot.rect[0], annot.rect[1]);
        const [x2, y2]= viewport.convertToViewportPoint(annot.rect[2], annot.rect[3]);
        // Percentages keep the links aligned while the page is being resized.
        link.style.left= `${(Math.min(x1, x2) / viewport.width) * 100}%`;
        link.style.top= `${(Math.min(y1, y2) / viewport.height) * 100}%`;
        link.style.width= `${(Math.abs(x2 - x1) / viewport.width) * 100}%`;
        link.style.height= `${(Math.abs(y2 - y1) / viewport.height) * 100}%`;
        layer.append(link);
    }

    return layer;
}

function PDFPageImpl({
    pdf,
    pageNumber,
    baseViewport,
    scale,
    scrollRoot,
    matches,
    activeMatchIndex,
    focusNonce,
    onLinkClick,
}: PDFPageProps) {
    const wrapperRef= useRef<HTMLDivElement>(null);
    const canvasHostRef= useRef<HTMLDivElement>(null);
    const textHostRef= useRef<HTMLDivElement>(null);
    const linkHostRef= useRef<HTMLDivElement>(null);

    const canvasRef= useRef<HTMLCanvasElement | null>(null);
    const textRef= useRef<{ divs: HTMLElement[]; strs: string[] } | null>(null);
    const modifiedRef= useRef(new Set<number>());
    const lastNonceRef= useRef(0);
    const hasRenderedRef= useRef(false);

    const onLinkClickRef= useRef(onLinkClick);
    useEffect(()=> {
        onLinkClickRef.current= onLinkClick;
    });

    const [isNear, setIsNear]= useState(false);
    // Incremented each time a fresh text layer is attached.
    const [layerVersion, setLayerVersion]= useState(0);

    const width= baseViewport.width * scale;
    const height= baseViewport.height * scale;

    // ---- Visibility: only pages near the viewport get rendered -------------
    useEffect(()=> {
        const element= wrapperRef.current;
        if (!element || !scrollRoot) return;

        const observer= new IntersectionObserver(
            ([entry])=> setIsNear(entry.isIntersecting),
            // Render roughly three-quarters of a screen above and below.
            { root: scrollRoot, rootMargin: "75% 0px 75% 0px" }
        );
        observer.observe(element);
        return ()=> observer.disconnect();
    }, [scrollRoot]);

    // ---- Releasing memory when the page is far away ------------------------
    const release= useCallback(()=> {
        if (canvasRef.current) {
            freeCanvas(canvasRef.current);
            canvasRef.current= null;
        }
        canvasHostRef.current?.replaceChildren();
        textHostRef.current?.replaceChildren();
        linkHostRef.current?.replaceChildren();
        textRef.current= null;
        modifiedRef.current= new Set();
        hasRenderedRef.current= false;
    }, []);

    useEffect(()=> {
        if (!isNear) release();
    }, [isNear, release]);

    useEffect(()=> release, [release]); // on unmount

    // ---- Rendering: canvas + text layer + links ----------------------------
    useEffect(()=> {
        if (!isNear) return;

        let cancelled= false;
        let renderTask: RenderTask | null= null;
        let textLayer: TextLayer | null= null;

        // Small delay: skips pages that are scrolled past quickly, and
        // debounces re-renders while zooming. The old canvas stays visible
        // (stretched by CSS) until the new one is ready.
        const timer= window.setTimeout(
            async ()=> {
                try {
                    const pdfjs= await loadPdfJs();
                    // The document can be destroyed while this page still holds
                    // it (e.g. React re-running effects in development, or a
                    // refresh replacing it). A newer document will re-render us.
                    if (pdf.loadingTask.destroyed) return;
                    const page= await pdf.getPage(pageNumber);
                    if (cancelled) return;

                    const viewport= page.getViewport({ scale });

                    const textPromise= page.getTextContent().catch(()=> null);
                    const annotationsPromise= page
                        .getAnnotations({ intent: "display" })
                        .catch(()=> []);

                    // --- Canvas (rendered off-screen, then swapped in) ------
                    let ratio= Math.min(window.devicePixelRatio || 1, 3);
                    const area= viewport.width * viewport.height;
                    if (area * ratio * ratio > MAX_CANVAS_PIXELS) {
                        ratio= Math.sqrt(MAX_CANVAS_PIXELS / area);
                    }

                    const canvas= document.createElement("canvas");
                    canvas.width= Math.max(1, Math.floor(viewport.width * ratio));
                    canvas.height= Math.max(1, Math.floor(viewport.height * ratio));
                    canvas.style.cssText= "display:block;width:100%;height:100%";

                    const context= canvas.getContext("2d");
                    if (!context) return;

                    renderTask= page.render({
                        canvas,
                        canvasContext: context,
                        viewport,
                        transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined,
                    });
                    await renderTask.promise;

                    if (cancelled) {
                        freeCanvas(canvas);
                        return;
                    }

                    const previous= canvasRef.current;
                    canvasRef.current= canvas;
                    canvasHostRef.current?.replaceChildren(canvas);
                    if (previous) freeCanvas(previous);
                    hasRenderedRef.current= true;

                    // --- Links ---------------------------------------------
                    const annotations= (await annotationsPromise) as LinkAnnotation[];
                    if (cancelled) return;
                    linkHostRef.current?.replaceChildren(
                        buildLinkLayer(annotations, viewport, (target)=>
                            onLinkClickRef.current(target)
                        )
                    );

                    // --- Text layer (selection, copy, search) ---------------
                    const textContent= await textPromise;
                    if (cancelled || !textContent) return;

                    const layerDiv= document.createElement("div");
                    layerDiv.className= "textLayer";
                    layerDiv.style.setProperty("--scale-factor", String(viewport.scale));
                    layerDiv.style.setProperty(
                        "--total-scale-factor",
                        String(viewport.scale)
                    );
                    layerDiv.style.setProperty("--user-unit", "1");

                    textLayer= new pdfjs.TextLayer({
                        textContentSource: textContent,
                        container: layerDiv,
                        viewport,
                    });
                    await textLayer.render();
                    if (cancelled) return;

                    // Makes dragging a selection across empty space behave.
                    const endOfContent= document.createElement("div");
                    endOfContent.className= "endOfContent";
                    layerDiv.append(endOfContent);
                    layerDiv.addEventListener("mousedown", ()=> {
                        layerDiv.classList.add("selecting");
                        document.addEventListener(
                            "mouseup",
                            ()=> layerDiv.classList.remove("selecting"),
                            { once: true }
                        );
                    });

                    textHostRef.current?.replaceChildren(layerDiv);
                    textRef.current= {
                        divs: textLayer.textDivs,
                        strs: textLayer.textContentItemsStr,
                    };
                    modifiedRef.current= new Set();
                    setLayerVersion((v)=> v + 1);
                } catch (err) {
                    if (cancelled || isCancellation(err)) return;
                    console.error(`Error rendering PDF page ${pageNumber}:`, err);
                }
            },
            hasRenderedRef.current ? 120 : 40
        );

        return ()=> {
            cancelled= true;
            window.clearTimeout(timer);
            renderTask?.cancel();
            textLayer?.cancel();
        };
    }, [isNear, pdf, pageNumber, scale]);

    // ---- Search highlights --------------------------------------------------
    useEffect(()=> {
        const text= textRef.current;
        if (!text) return;

        const activeMark= applyHighlights(
            text.divs,
            text.strs,
            matches,
            activeMatchIndex,
            modifiedRef.current
        );

        // Scroll the active hit to the centre of the viewer, once per navigation.
        if (activeMark && scrollRoot && focusNonce !== lastNonceRef.current) {
            lastNonceRef.current= focusNonce;
            const mark= activeMark.getBoundingClientRect();
            const root= scrollRoot.getBoundingClientRect();
            scrollRoot.scrollTo({
                top: Math.max(
                    0,
                    scrollRoot.scrollTop +
                        (mark.top - root.top) -
                        scrollRoot.clientHeight / 2 +
                        mark.height / 2
                ),
                left: Math.max(
                    0,
                    scrollRoot.scrollLeft +
                        (mark.left - root.left) -
                        scrollRoot.clientWidth / 2 +
                        mark.width / 2
                ),
            });
        }
    }, [layerVersion, matches, activeMatchIndex, focusNonce, scrollRoot]);

    return (
        <div
            ref={wrapperRef}
            className="pdfv-page"
            data-page-number={pageNumber}
            style={
                {
                    width,
                    height,
                    "--scale-factor": scale,
                } as CSSProperties
            }
        >
            <div ref={canvasHostRef} className="pdfv-layer-host" />
            <div ref={textHostRef} className="pdfv-layer-host" />
            <div ref={linkHostRef} className="pdfv-layer-host pdfv-no-pointer" />
        </div>
    );
}

const PDFPage= memo(PDFPageImpl);
export default PDFPage;