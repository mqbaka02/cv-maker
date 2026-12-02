// Lazily loads pdf.js on the client only (it touches DOM globals, so it
// must never be imported at module top level in a Next.js component).

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export function loadPdfJs() {
    if (!pdfjsPromise) {
        pdfjsPromise = import("pdfjs-dist").then((mod) => {
            mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
            return mod;
        });
    }
    return pdfjsPromise;
}