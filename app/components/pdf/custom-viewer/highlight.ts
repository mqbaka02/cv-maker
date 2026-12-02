import type { PageMatch } from "./types";

/**
 * Wraps search hits in <mark> elements inside the pdf.js text layer.
 *
 * `divs[i]` is the <span> pdf.js created for text item `i`, and `strs[i]` is
 * that item's string. Match offsets refer to `strs.join("")`.
 *
 * `modified` tracks which spans were rewritten by a previous call so they can
 * be restored first. Returns the <mark> of the active match (if any).
 */
export function applyHighlights(
    divs: HTMLElement[],
    strs: string[],
    matches: PageMatch[],
    activeIndex: number,
    modified: Set<number>
): HTMLElement | null {
    // Restore spans touched by the previous highlight pass.
    modified.forEach((i) => {
        if (divs[i]) divs[i].textContent = strs[i];
    });
    modified.clear();

    if (matches.length === 0) return null;

    // starts[i] = offset where item i begins in the joined page text.
    const starts: number[] = new Array(strs.length);
    let acc = 0;
    for (let i = 0; i < strs.length; i++) {
        starts[i] = acc;
        acc += strs[i].length;
    }

    // First item whose end offset is > offset (binary search).
    const firstItemAfter = (offset: number) => {
        let lo = 0;
        let hi = strs.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (starts[mid] + strs[mid].length > offset) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    };

    interface Segment {
        from: number;
        to: number;
        active: boolean;
    }
    const segments = new Map<number, Segment[]>();

    for (const match of matches) {
        for (
            let i = firstItemAfter(match.start);
            i < strs.length && starts[i] < match.end;
            i++
        ) {
            const from = Math.max(match.start, starts[i]) - starts[i];
            const to = Math.min(match.end, starts[i] + strs[i].length) - starts[i];
            if (to <= from) continue;
            let list = segments.get(i);
            if (!list) segments.set(i, (list = []));
            list.push({ from, to, active: match.index === activeIndex });
        }
    }

    let activeMark: HTMLElement | null = null;

    segments.forEach((list, i) => {
        const div = divs[i];
        if (!div) return;
        const text = strs[i];

        div.textContent = "";
        let cursor = 0;
        for (const seg of list) {
            if (seg.from > cursor) div.append(text.slice(cursor, seg.from));
            const mark = document.createElement("mark");
            mark.className = seg.active ? "pdfv-hit pdfv-hit-active" : "pdfv-hit";
            mark.textContent = text.slice(seg.from, seg.to);
            div.append(mark);
            if (seg.active && !activeMark) activeMark = mark;
            cursor = seg.to;
        }
        if (cursor < text.length) div.append(text.slice(cursor));
        modified.add(i);
    });

    return activeMark;
}