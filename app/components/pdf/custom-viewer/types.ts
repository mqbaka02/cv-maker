/** A search hit in the whole document. start/end are character offsets into the
 *  page's text (all text items joined together). */
export interface SearchMatch {
    page: number; // 1-based
    start: number;
    end: number;
}

/** A search hit as seen by a single page. `index` is the global match index. */
export interface PageMatch {
    start: number;
    end: number;
    index: number;
}

/** What a click on a PDF link annotation asks the viewer to do. */
export type LinkTarget = { dest: unknown } | { action: string };