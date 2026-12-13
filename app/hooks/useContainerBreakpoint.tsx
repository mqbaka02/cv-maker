import { useEffect, useState } from "react";

/**
 * Breakpoint is in pixels
 */
export default function useContainerBreakpoint(breakpoint: number, containerId?: string) {
    const [isBelowBreakpoint, setIsBelowBreakpoint]= useState<boolean>(false);

    useEffect(()=> {
        if (!containerId)
            return;
        const container= document.getElementById(containerId);
        if (!container) return;

        const checkBreakpoint= ()=> {
            const rootFontSize= parseFloat(
                getComputedStyle(document.documentElement).fontSize
            );
            const breakpointPx= breakpoint * rootFontSize;
            const containerWidth= container.getBoundingClientRect().width;

            setIsBelowBreakpoint(containerWidth < breakpointPx);
        };

        // Run immediately on mount to set the accurate initial state
        checkBreakpoint();

        // Observe both the container's width and the root <html> element (for font-size changes)
        const resizeObserver= new ResizeObserver(()=> {
            checkBreakpoint();
        });

        resizeObserver.observe(container);
        resizeObserver.observe(document.documentElement);

        // Cleanup observers on unmount or dependency change
        return ()=> {
            resizeObserver.disconnect();
        };
    }, [breakpoint, containerId]);

    return isBelowBreakpoint;
};