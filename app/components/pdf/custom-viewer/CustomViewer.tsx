"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, PageViewport } from "pdfjs-dist";
import "pdfjs-dist/web/pdf_viewer.css"; // text layer styles
import "./pdf-viewer.css";
import { loadPdfJs } from "./pdfjs";
import type { LinkTarget, PageMatch, SearchMatch } from "./types";
import PDFToolbar from "./PdfToolbar";
import PDFPage from "./PdfPage";

interface PDFViewerProps {
    src: string;
    className?: string;
    /** File name used by the download button. Derived from `src` if omitted. */
    fileName?: string;
    /** Height of the viewer (toolbar + pages). Defaults to the full viewport. */
    height?: string | number;
    /**
     * Query parameter that only marks a new version of the same file (the
     * "?v=" cache-busting trick). When only this parameter changes, the
     * viewer keeps its zoom, scroll position and search. Defaults to "v".
     */
    versionParam?: string;
    /**
     * Identity of the document being shown. Use this when `src` is a blob/object
     * URL, which is different on every fetch. While `documentId` stays the same,
     * a new `src` is treated as a refresh of the same document: zoom, scroll
     * position and search are kept. They are also remembered if the component
     * is unmounted and mounted again with the same `documentId`.
     * Change it (or omit it for a different file) to start at page 1 again.
     */
    documentId?: string;
}

const PAGE_GAP = 16;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5;
const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 5];
const EMPTY_MATCHES: PageMatch[] = [];

/** Index of the last page whose top offset is <= y. */
function pageAtOffset(offsets: number[], y: number) {
    let lo = 0;
    let hi = offsets.length - 1;
    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (offsets[mid] <= y) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface SavedViewState {
    zoom: number;
    query: string;
    page: number; // 0-based index of the page at the top of the viewer
    frac: number; // how far down that page the top edge is
}

/** Survives unmounting; only used when a `documentId` is given. */
const savedViewStates = new Map<string, SavedViewState>();

/** The document's identity: its URL without the version parameter. */
function documentKey(src: string, versionParam: string) {
    try {
        const url = new URL(src, window.location.href);
        // Object URLs are unique per fetch and say nothing about the file.
        if (url.protocol === "blob:") return "blob:";
        url.searchParams.delete(versionParam);
        return url.toString();
    } catch {
        return src;
    }
}

function deriveFileName(src: string) {
    try {
        const last = new URL(src, window.location.href).pathname.split("/").pop();
        const name = last ? decodeURIComponent(last) : "";
        if (name) return /\.pdf$/i.test(name) ? name : `${name}.pdf`;
    } catch {
        /* fall through */
    }
    return "document.pdf";
}

export default function CustomPDFViewer({
    src,
    className,
    fileName,
    height = "100vh",
    versionParam = "v",
    documentId,
}: PDFViewerProps) {
    const saved = documentId ? savedViewStates.get(documentId) : undefined;

    const rootRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const hoveredRef = useRef(false);
    const textCacheRef = useRef(new Map<number, string[]>());
    const anchorRef = useRef<{ page: number; frac: number } | null>(null);
    const rafRef = useRef(0);
    const prevKeyRef = useRef<string | null>(null);
    const searchedQueryRef = useRef(saved?.query.trim() ?? "");
    const pendingRestoreRef = useRef<{ page: number; frac: number } | null>(
        saved ? { page: saved.page, frac: saved.frac } : null
    );

    const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
    const [containerWidth, setContainerWidth] = useState(0);

    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [viewports, setViewports] = useState<PageViewport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [zoom, setZoom] = useState(saved?.zoom ?? 1); // 1 = fit to width
    const [currentPage, setCurrentPage] = useState(1);

    const [query, setQuery] = useState(saved?.query ?? "");
    const [matches, setMatches] = useState<SearchMatch[]>([]);
    const [currentMatch, setCurrentMatch] = useState(-1);
    const [searching, setSearching] = useState(false);
    const [focusNonce, setFocusNonce] = useState(0);

    const numPages = viewports.length;

    // ---- Layout -------------------------------------------------------------
    // One scale for every page, based on the first page's width.
    const fitScale =
        viewports.length > 0
            ? Math.max(0.05, (containerWidth - PAGE_GAP * 2) / viewports[0].width)
            : 1;
    const scale = fitScale * zoom;

    // Top offset of every page inside the scroll container. Because every page
    // has a known size, we never have to measure the DOM to scroll or to work
    // out which page is on screen.
    const layout = useMemo(() => {
        const offsets: number[] = [];
        let y = PAGE_GAP;
        for (const viewport of viewports) {
            offsets.push(y);
            y += viewport.height * scale + PAGE_GAP;
        }
        return { offsets, totalHeight: y };
    }, [viewports, scale]);

    // Latest values for callbacks that must stay referentially stable.
    const latest = useRef({
        pdf,
        scrollEl,
        layout,
        scale,
        zoom,
        viewports,
        currentPage,
        numPages,
        matches,
        currentMatch,
        query,
        documentId,
    });
    useLayoutEffect(() => {
        latest.current = {
            pdf,
            scrollEl,
            layout,
            scale,
            zoom,
            viewports,
            currentPage,
            numPages,
            matches,
            currentMatch,
            query,
            documentId,
        };
    });

    // ---- Track the scroll container's width ---------------------------------
    useEffect(() => {
        if (!scrollEl) return;
        setContainerWidth(scrollEl.clientWidth);
        const observer = new ResizeObserver(([entry]) => {
            setContainerWidth(entry.contentRect.width);
        });
        observer.observe(scrollEl);
        return () => observer.disconnect();
    }, [scrollEl]);

    // ---- Load the document --------------------------------------------------
    useEffect(() => {
        if (!src) return;

        // Same file, new version (only "?v=" changed): keep everything the
        // reader has set up and keep showing the old pages until the new
        // document is ready, then swap it in underneath the scroll position.
        const key = documentId ?? documentKey(src, versionParam);
        const isRefresh = prevKeyRef.current === key && latest.current.pdf !== null;
        const isFirstMount = prevKeyRef.current === null;
        prevKeyRef.current = key;

        let cancelled = false;
        let committed = false;
        let loadingTask: PDFDocumentLoadingTask | undefined;

        setError(null);
        if (!isRefresh) {
            setLoading(true);
            setPdf(null);
            setViewports([]);
            setMatches([]);
            setCurrentMatch(-1);
            textCacheRef.current = new Map();
            if (!isFirstMount) {
                // A different document: start from the top, fit to width.
                pendingRestoreRef.current = null;
                setCurrentPage(1);
                setZoom(1);
                setQuery("");
            }
        }

        (async () => {
            try {
                const pdfjs = await loadPdfJs();
                if (cancelled) return;

                loadingTask = pdfjs.getDocument({ url: src });
                const doc = await loadingTask.promise;
                if (cancelled) return;

                // Page 1 gives us an estimate for every page so the scroll
                // height is right immediately; real sizes are filled in below.
                const first = (await doc.getPage(1)).getViewport({ scale: 1 });
                if (cancelled) return;

                committed = true;
                textCacheRef.current = new Map();
                setViewports((prev) =>
                    Array.from({ length: doc.numPages }, (_, i) =>
                        // On a refresh, start from the old page sizes so the
                        // layout (and scroll position) doesn't shift.
                        isRefresh && i > 0 && prev[i] ? prev[i] : first
                    )
                );
                setPdf(doc);
                setLoading(false);

                const BATCH = 50;
                for (let start = 2; start <= doc.numPages; start += BATCH) {
                    const end = Math.min(doc.numPages, start + BATCH - 1);
                    const batch = await Promise.all(
                        Array.from({ length: end - start + 1 }, (_, i) =>
                            doc
                                .getPage(start + i)
                                .then((page) => page.getViewport({ scale: 1 }))
                        )
                    );
                    if (cancelled) return;
                    setViewports((prev) => {
                        const next = prev.slice();
                        batch.forEach((viewport, i) => {
                            next[start - 1 + i] = viewport;
                        });
                        return next;
                    });
                }
            } catch (err) {
                if (cancelled) return;
                console.error("PDF loading error:", err);
                setError(err instanceof Error ? err.message : "Failed to load PDF.");
                setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
            // A document that never made it on screen is destroyed here. One
            // that did is destroyed by the effect below, once it is replaced.
            if (!committed) void loadingTask?.destroy();
        };
    }, [src, versionParam, documentId]);

    // Destroy a document only after it has been replaced (or on unmount), so
    // pages still showing it never lose it mid-render during a refresh.
    useEffect(() => {
        return () => {
            void pdf?.loadingTask.destroy();
        };
    }, [pdf]);

    // ---- Remember / restore the reader's position -----------------------------
    const persistViewState = useCallback(() => {
        const L = latest.current;
        const el = L.scrollEl;
        if (!L.documentId || !el || L.layout.offsets.length === 0) return;
        if (pendingRestoreRef.current) return; // not restored yet
        const i = pageAtOffset(L.layout.offsets, el.scrollTop);
        savedViewStates.set(L.documentId, {
            zoom: L.zoom,
            query: L.query,
            page: i,
            frac: (el.scrollTop - L.layout.offsets[i]) / (L.viewports[i].height * L.scale),
        });
    }, []);

    useEffect(() => {
        persistViewState();
    }, [zoom, query, persistViewState]);

    // After a remount, scroll back to where the reader was.
    useLayoutEffect(() => {
        const target = pendingRestoreRef.current;
        if (!target || !scrollEl || !pdf || containerWidth === 0 || viewports.length === 0) {
            return;
        }
        pendingRestoreRef.current = null;
        const viewport = viewports[target.page];
        if (!viewport) return; // new file is shorter than the saved position
        scrollEl.scrollTop =
            layout.offsets[target.page] + target.frac * viewport.height * scale;
    }, [pdf, viewports, layout, scale, scrollEl, containerWidth]);

    // ---- Navigation ---------------------------------------------------------
    const scrollToPageIndex = useCallback((index: number, yOffset = 0) => {
        const { scrollEl: el, layout: l } = latest.current;
        if (!el || index < 0 || index >= l.offsets.length) return;
        el.scrollTo({ top: Math.max(0, l.offsets[index] + yOffset - 8) });
    }, []);

    const goToPage = useCallback(
        (page: number) => {
            const target = Math.min(latest.current.numPages, Math.max(1, page));
            scrollToPageIndex(target - 1);
            setCurrentPage(target);
        },
        [scrollToPageIndex]
    );

    const handleScroll = useCallback(() => {
        if (rafRef.current) return;
        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = 0;
            const { scrollEl: el, layout: l, numPages: n } = latest.current;
            if (!el || l.offsets.length === 0) return;

            const atBottom =
                el.scrollTop > 0 &&
                el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            const page = atBottom
                ? n
                : pageAtOffset(l.offsets, el.scrollTop + el.clientHeight / 3) + 1;
            setCurrentPage((prev) => (prev === page ? prev : page));
            persistViewState();
        });
    }, [persistViewState]);

    useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

    /** Resolves a link destination (named or explicit) and scrolls to it. */
    const handleLinkClick = useCallback(
        async (target: LinkTarget) => {
            const { pdf: doc, viewports: vps, scale: s, numPages: n, currentPage: cur } =
                latest.current;
            if (!doc) return;

            try {
                if ("action" in target) {
                    switch (target.action) {
                        case "NextPage":
                            return goToPage(cur + 1);
                        case "PrevPage":
                            return goToPage(cur - 1);
                        case "FirstPage":
                            return goToPage(1);
                        case "LastPage":
                            return goToPage(n);
                        default:
                            return;
                    }
                }

                let dest = target.dest;
                if (typeof dest === "string") dest = await doc.getDestination(dest);
                if (!Array.isArray(dest)) return;

                const ref = dest[0];
                let pageIndex: number;
                if (typeof ref === "number") pageIndex = ref;
                else if (ref && typeof ref === "object")
                    pageIndex = await doc.getPageIndex(ref as { num: number; gen: number });
                else return;

                // Optional vertical position inside the page.
                let y = 0;
                const mode = (dest[1] as { name?: string } | null)?.name;
                const viewport = vps[pageIndex];
                if (viewport) {
                    if (mode === "XYZ" && typeof dest[3] === "number") {
                        const x = typeof dest[2] === "number" ? dest[2] : 0;
                        y = viewport.convertToViewportPoint(x, dest[3])[1] * s;
                    } else if ((mode === "FitH" || mode === "FitBH") && typeof dest[2] === "number") {
                        y = viewport.convertToViewportPoint(0, dest[2])[1] * s;
                    }
                }
                scrollToPageIndex(pageIndex, y);
            } catch (err) {
                console.error("Could not follow PDF link:", err);
            }
        },
        [goToPage, scrollToPageIndex]
    );

    // ---- Zoom ---------------------------------------------------------------
    const changeZoom = useCallback((next: number) => {
        const L = latest.current;
        const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
        if (clamped === L.zoom) return;

        // Remember which part of which page is at the top, so we can restore
        // it once the new layout is in place.
        const el = L.scrollEl;
        if (el && L.layout.offsets.length > 0) {
            const i = pageAtOffset(L.layout.offsets, el.scrollTop);
            const pageHeight = L.viewports[i].height * L.scale;
            anchorRef.current = {
                page: i,
                frac: (el.scrollTop - L.layout.offsets[i]) / pageHeight,
            };
        }
        L.zoom = clamped; // lets rapid wheel events accumulate
        setZoom(clamped);
    }, []);

    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        if (!anchor || !scrollEl || !viewports[anchor.page]) return;
        anchorRef.current = null;
        scrollEl.scrollTop =
            layout.offsets[anchor.page] +
            anchor.frac * viewports[anchor.page].height * scale;
    }, [scale, layout, viewports, scrollEl]);

    const zoomIn = useCallback(() => {
        const z = latest.current.zoom;
        changeZoom(ZOOM_PRESETS.find((p) => p > z + 0.001) ?? MAX_ZOOM);
    }, [changeZoom]);

    const zoomOut = useCallback(() => {
        const z = latest.current.zoom;
        const smaller = ZOOM_PRESETS.filter((p) => p < z - 0.001);
        changeZoom(smaller.length ? smaller[smaller.length - 1] : MIN_ZOOM);
    }, [changeZoom]);

    // Ctrl/Cmd + wheel (and trackpad pinch) zooms the document.
    useEffect(() => {
        if (!scrollEl) return;
        const onWheel = (event: WheelEvent) => {
            if (!event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            changeZoom(latest.current.zoom * Math.exp(-event.deltaY * 0.01));
        };
        scrollEl.addEventListener("wheel", onWheel, { passive: false });
        return () => scrollEl.removeEventListener("wheel", onWheel);
    }, [scrollEl, changeZoom]);

    // ---- Search -------------------------------------------------------------
    const getPageStrings = useCallback(async (doc: PDFDocumentProxy, pageNumber: number) => {
        const cached = textCacheRef.current.get(pageNumber);
        if (cached) return cached;

        const page = await doc.getPage(pageNumber);
        const content = await page.getTextContent();
        const strings: string[] = [];
        for (const item of content.items) {
            if ("str" in item) strings.push(item.str);
        }
        textCacheRef.current.set(pageNumber, strings);
        return strings;
    }, []);

    const focusMatch = useCallback(
        (index: number, list: SearchMatch[]) => {
            const match = list[index];
            if (!match) return;
            setCurrentMatch(index);
            setFocusNonce((n) => n + 1);
            // Same page: the page itself scrolls to the hit. Different page:
            // jump there first so it renders, then it scrolls to the hit.
            if (match.page !== latest.current.currentPage) {
                scrollToPageIndex(match.page - 1);
            }
        },
        [scrollToPageIndex]
    );

    useEffect(() => {
        if (!pdf) return;

        const trimmed = query.trim();
        // If only the document changed (a refresh), re-run the search quietly:
        // no jumping to the first hit, and keep the active hit's position.
        const queryChanged = searchedQueryRef.current !== trimmed;
        searchedQueryRef.current = trimmed;
        const keepIndex = queryChanged ? -1 : latest.current.currentMatch;

        setMatches([]);
        setCurrentMatch(-1);

        if (!trimmed) {
            setSearching(false);
            return;
        }

        let cancelled = false;
        setSearching(true);

        const timer = window.setTimeout(async () => {
            // Whitespace in the query may be missing in the PDF's text items.
            const regex = new RegExp(
                escapeRegExp(trimmed).replace(/\s+/g, "\\s*"),
                "gi"
            );
            const found: SearchMatch[] = [];
            let flushed = 0;
            let navigated = false;

            try {
                for (let p = 1; p <= pdf.numPages; p++) {
                    if (cancelled) return;

                    const text = (await getPageStrings(pdf, p)).join("");
                    regex.lastIndex = 0;
                    let m: RegExpExecArray | null;
                    while ((m = regex.exec(text))) {
                        if (m[0].length === 0) {
                            regex.lastIndex++;
                            continue;
                        }
                        found.push({ page: p, start: m.index, end: m.index + m[0].length });
                    }

                    // Publish results progressively and keep the UI responsive.
                    if (p % 10 === 0 || p === pdf.numPages) {
                        if (found.length !== flushed) {
                            flushed = found.length;
                            const snapshot = found.slice();
                            setMatches(snapshot);
                            if (!navigated) {
                                navigated = true;
                                if (queryChanged) focusMatch(0, snapshot);
                                else
                                    setCurrentMatch(
                                        Math.max(0, Math.min(keepIndex, snapshot.length - 1))
                                    );
                            }
                        }
                        await new Promise((resolve) => setTimeout(resolve, 0));
                    }
                }
            } catch (err) {
                if (!cancelled) console.error("PDF search error:", err);
            } finally {
                if (!cancelled) setSearching(false);
            }
        }, 250);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [query, pdf, getPageStrings, focusMatch]);

    const stepMatch = useCallback(
        (direction: 1 | -1) => {
            const { matches: list, currentMatch: current } = latest.current;
            if (list.length === 0) return;
            const next = (current + direction + list.length) % list.length;
            focusMatch(next, list);
        },
        [focusMatch]
    );
    const nextMatch = useCallback(() => stepMatch(1), [stepMatch]);
    const prevMatch = useCallback(() => stepMatch(-1), [stepMatch]);

    const matchesByPage = useMemo(() => {
        const map = new Map<number, PageMatch[]>();
        matches.forEach((match, index) => {
            const entry = { start: match.start, end: match.end, index };
            const list = map.get(match.page);
            if (list) list.push(entry);
            else map.set(match.page, [entry]);
        });
        return map;
    }, [matches]);

    const activePage = currentMatch >= 0 ? matches[currentMatch]?.page : undefined;

    // Ctrl/Cmd + F focuses the viewer's search box while the viewer is in use.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "f") return;
            const root = rootRef.current;
            if (!root) return;
            if (hoveredRef.current || root.contains(document.activeElement)) {
                event.preventDefault();
                searchInputRef.current?.focus();
                searchInputRef.current?.select();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    // ---- Download -----------------------------------------------------------
    const handleDownload = useCallback(async () => {
        if (!pdf) return;
        try {
            const data = await pdf.getData();
            const blob = new Blob([data as BlobPart], { type: "application/pdf" });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = fileName ?? deriveFileName(src);
            document.body.append(anchor);
            anchor.click();
            anchor.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (err) {
            console.error("PDF download error:", err);
        }
    }, [pdf, fileName, src]);

    // ---- Render -------------------------------------------------------------
    const ready = !!pdf && numPages > 0;

    return (
        <div
            ref={rootRef}
            className={`pdfv-root${className ? ` ${className}` : ""}`}
            style={{ height }}
            onMouseEnter={() => (hoveredRef.current = true)}
            onMouseLeave={() => (hoveredRef.current = false)}
        >
            <PDFToolbar
                pageNumber={currentPage}
                numPages={numPages}
                onPageChange={goToPage}
                zoom={zoom}
                onZoomIn={zoomIn}
                onZoomOut={zoomOut}
                onZoomReset={() => changeZoom(1)}
                query={query}
                onQueryChange={setQuery}
                matchCount={matches.length}
                matchIndex={currentMatch}
                searching={searching}
                onNextMatch={nextMatch}
                onPrevMatch={prevMatch}
                searchInputRef={searchInputRef}
                onDownload={handleDownload}
                disabled={!ready}
            />

            <div ref={setScrollEl} className="pdfv-scroll" onScroll={handleScroll}>
                {loading && <p className="pdfv-status">Loading PDF…</p>}

                {error && (
                    <p role="alert" className="pdfv-status pdfv-error">
                        Error loading PDF: {error}
                    </p>
                )}

                {ready && containerWidth > 0 && (
                    <div className="pdfv-pages">
                        {viewports.map((viewport, index) => {
                            const pageNumber = index + 1;
                            const isActivePage = activePage === pageNumber;
                            return (
                                <PDFPage
                                    key={pageNumber}
                                    pdf={pdf}
                                    pageNumber={pageNumber}
                                    baseViewport={viewport}
                                    scale={scale}
                                    scrollRoot={scrollEl}
                                    matches={matchesByPage.get(pageNumber) ?? EMPTY_MATCHES}
                                    activeMatchIndex={isActivePage ? currentMatch : -1}
                                    focusNonce={isActivePage ? focusNonce : 0}
                                    onLinkClick={handleLinkClick}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}