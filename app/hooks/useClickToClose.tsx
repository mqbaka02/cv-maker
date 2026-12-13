import { useEffect, useRef, useState } from "react";

/**
 * Handles the click outside behaviour of a component.
 * Attach theRef to the element outside which the click would be considered a close command.
 * Use clickableElementsId to list all other elements outside of the main element that need to be excluded from the closing click
 * Basically close is set to false if the click is outside of the main element AND outside of elements of ID in clickableElementsId
 */
export default function useClickToClose(clickableElementsId?: string[]) {
    const [open, setOpen]= useState<boolean>(false);

    const thisRef= useRef<HTMLDivElement>(null);

    useEffect(()=> {
        const handleClickOutside= (event: MouseEvent | TouchEvent)=> {
            const clickableElements= clickableElementsId?.map(elId=> document.getElementById(elId));

            const isClickOutside= (()=> {
                // Is the main element the target of the click ?
                const clickedOutsideTheRef= thisRef.current && !thisRef.current.contains(event.target as Node);

                // If no list have been supplied, just the main element is enough
                if (!clickableElements)
                    return clickedOutsideTheRef;

                // Are one of the other elements the target of the click ?
                const clickedInOtherStuff= clickableElements?.some(el=> el?.contains(event.target as Node));

                return clickedOutsideTheRef && !clickedInOtherStuff;
            })();
            
            if (isClickOutside)
                setOpen(false);
        };

        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("touchstart", handleClickOutside);
        }

        return ()=> {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
        };
    }, [open]);

    return {open, setOpen, thisRef}
};