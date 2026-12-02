"use client";

import {
    useEffect,
    useState,
    type KeyboardEvent,
    type ReactNode,
    type RefObject,
} from "react";

interface PDFToolbarProps {
    // Pages
    pageNumber: number;
    numPages: number;
    onPageChange: (page: number) => void;
    // Zoom
    zoom: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onZoomReset: () => void;
    // Search
    query: string;
    onQueryChange: (query: string) => void;
    matchCount: number;
    /** 0-based index of the active match, or -1. */
    matchIndex: number;
    searching: boolean;
    onNextMatch: () => void;
    onPrevMatch: () => void;
    searchInputRef: RefObject<HTMLInputElement | null>;
    // Download
    onDownload: () => void;
    disabled: boolean;
}

function Icon({ children }: { children: ReactNode }) {
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

function IconButton({
    label,
    onClick,
    disabled,
    children,
}: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            className="pdfv-btn"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            title={label}
        >
            {children}
        </button>
    );
}

export default function PDFToolbar({
    pageNumber,
    numPages,
    onPageChange,
    zoom,
    onZoomIn,
    onZoomOut,
    onZoomReset,
    query,
    onQueryChange,
    matchCount,
    matchIndex,
    searching,
    onNextMatch,
    onPrevMatch,
    searchInputRef,
    onDownload,
    disabled,
}: PDFToolbarProps) {
    const [draft, setDraft] = useState(String(pageNumber));

    useEffect(() => {
        setDraft(String(pageNumber));
    }, [pageNumber]);

    const commitPage = () => {
        const parsed = parseInt(draft, 10);
        if (Number.isNaN(parsed)) {
            setDraft(String(pageNumber));
            return;
        }
        onPageChange(Math.min(numPages, Math.max(1, parsed)));
    };

    const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (event.shiftKey) onPrevMatch();
            else onNextMatch();
        } else if (event.key === "Escape") {
            onQueryChange("");
        }
    };

    let searchStatus = "";
    if (query.trim()) {
        if (matchCount > 0) {
            searchStatus = `${matchIndex + 1} / ${matchCount}${searching ? "…" : ""}`;
        } else {
            searchStatus = searching ? "Searching…" : "No results";
        }
    }

    return (
        <div className="pdfv-toolbar" role="toolbar" aria-label="PDF controls">
            <div className="pdfv-group">
                <IconButton
                    label="Previous page"
                    onClick={() => onPageChange(pageNumber - 1)}
                    disabled={disabled || pageNumber <= 1}
                >
                    <Icon>
                        <path d="M18 15l-6-6-6 6" />
                    </Icon>
                </IconButton>
                <input
                    className="pdfv-input pdfv-page-input"
                    inputMode="numeric"
                    aria-label="Page number"
                    value={draft}
                    disabled={disabled}
                    onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") commitPage();
                    }}
                    onBlur={() => setDraft(String(pageNumber))}
                />
                <span className="pdfv-muted">of {numPages || "–"}</span>
                <IconButton
                    label="Next page"
                    onClick={() => onPageChange(pageNumber + 1)}
                    disabled={disabled || pageNumber >= numPages}
                >
                    <Icon>
                        <path d="M6 9l6 6 6-6" />
                    </Icon>
                </IconButton>
            </div>

            <div className="pdfv-group">
                <IconButton label="Zoom out" onClick={onZoomOut} disabled={disabled}>
                    <Icon>
                        <path d="M5 12h14" />
                    </Icon>
                </IconButton>
                <button
                    type="button"
                    className="pdfv-btn pdfv-zoom-label"
                    onClick={onZoomReset}
                    disabled={disabled}
                    title="Fit to width"
                    aria-label={`Zoom ${Math.round(zoom * 100)}%. Click to fit to width`}
                >
                    {Math.round(zoom * 100)}%
                </button>
                <IconButton label="Zoom in" onClick={onZoomIn} disabled={disabled}>
                    <Icon>
                        <path d="M12 5v14M5 12h14" />
                    </Icon>
                </IconButton>
            </div>

            <div className="pdfv-group pdfv-search">
                <Icon>
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3" />
                </Icon>
                <input
                    ref={searchInputRef}
                    className="pdfv-input pdfv-search-input"
                    type="text"
                    placeholder="Search in document"
                    aria-label="Search in document"
                    value={query}
                    disabled={disabled}
                    onChange={(e) => onQueryChange(e.target.value)}
                    onKeyDown={onSearchKeyDown}
                />
                <span className="pdfv-muted pdfv-search-status" aria-live="polite">
                    {searchStatus}
                </span>
                <IconButton
                    label="Previous match"
                    onClick={onPrevMatch}
                    disabled={disabled || matchCount === 0}
                >
                    <Icon>
                        <path d="M18 15l-6-6-6 6" />
                    </Icon>
                </IconButton>
                <IconButton
                    label="Next match"
                    onClick={onNextMatch}
                    disabled={disabled || matchCount === 0}
                >
                    <Icon>
                        <path d="M6 9l6 6 6-6" />
                    </Icon>
                </IconButton>
            </div>

            <div className="pdfv-group pdfv-right">
                <IconButton label="Download" onClick={onDownload} disabled={disabled}>
                    <Icon>
                        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
                    </Icon>
                </IconButton>
            </div>
        </div>
    );
}