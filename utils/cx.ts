import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ["display-xs", "display-sm", "display-md", "display-lg", "display-xl", "display-2xl"],
        },
    },
});

type ClassInput = string | number | bigint | boolean | null | undefined;

// Keep the call signature simple for TypeScript; the library's generic type is very deep.
const mergeClasses = twMerge as unknown as (...classLists: string[]) => string;

const mergeCache = new Map<string, string>();
const MAX_CACHE_SIZE = 5_000;

const isFalsy = (value: unknown) => value === null || value === undefined || value === false || value === "" || value === 0;

/**
 * This function is a wrapper around the twMerge function.
 * It is used to merge the classes inside style objects.
 * Results are cached by the joined input classes.
 */
export const cx = (...inputs: (ClassInput | ClassInput[])[]): string => {
    const parts: string[] = [];
    for (const input of inputs) {
        if (Array.isArray(input)) {
            for (const item of input) {
                if (!isFalsy(item)) parts.push(String(item));
            }
        } else if (!isFalsy(input)) {
            parts.push(String(input));
        }
    }
    const key = parts.join(" ");
    if (key === "") return "";
    const cached = mergeCache.get(key);
    if (cached !== undefined) return cached;
    const merged = mergeClasses(...parts);
    if (mergeCache.size >= MAX_CACHE_SIZE) mergeCache.clear();
    mergeCache.set(key, merged);
    return merged;
};

/**
 * This function does nothing besides helping us to be able to
 * sort the classes inside style objects which is not supported
 * by the Tailwind IntelliSense by default.
 */
export function sortCx<T extends Record<string, string | number | Record<string, string | number | Record<string, string | number>>>>(classes: T): T {
    return classes;
}
