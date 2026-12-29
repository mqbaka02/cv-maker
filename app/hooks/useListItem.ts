"use client";

import { useCallback } from "react";
import { useFieldSelector, useFormStore } from "@/app/context/useFormStore";
import { valuesType } from "@/app/types/data";

/** Keys of the repeated sections (arrays of items with a `key` field). */
export type ListKey = "skillsets" | "experiences" | "education" | "languages" | "portfolio" | "references" | "extras";

export type ListItem<K extends ListKey> = valuesType[K][number];

export function sameKeys(a: string[], b: string[]) {
    return a.length === b.length && a.every((key, index) => key === b[index]);
}

/** The keys of a repeated section. Changes only when an item is added or removed. */
export function useListKeys<K extends ListKey>(listKey: K): string[] {
    return useFieldSelector(listKey, (items) => items.map((item) => item.key), sameKeys);
}

/** Read one selected part of one list item. */
export function useListItemField<K extends ListKey, S>(
    listKey: K,
    itemKey: string,
    selector: (item: ListItem<K>) => S,
    isEqual: (a: S, b: S) => boolean = Object.is,
): S {
    return useFieldSelector(
        listKey,
        (items) => selector(items.find((item) => item.key === itemKey) as ListItem<K>),
        isEqual,
    );
}

/** Stable actions for one list item. */
export function useListItemActions<K extends ListKey>(listKey: K, itemKey: string) {
    const store = useFormStore();

    const updateItem = useCallback((updater: (item: ListItem<K>) => ListItem<K>) => {
        store.update(listKey, (items) => items.map((item) =>
            item.key === itemKey ? updater(item as ListItem<K>) : item
        ) as valuesType[K]);
    }, [store, listKey, itemKey]);

    const deleteItem = useCallback(() => {
        store.update(listKey, (items) => items.filter((item) => item.key !== itemKey) as valuesType[K]);
    }, [store, listKey, itemKey]);

    return { updateItem, deleteItem };
}

/** One flag of `includedSections`. */
export function useIncludedSection(section: keyof valuesType["includedSections"]) {
    const store = useFormStore();
    const value = useFieldSelector("includedSections", (sections) => sections[section]);
    const setValue = useCallback((next: boolean) => {
        // Copy the object so we never change the stored value in place.
        store.update("includedSections", (prev) => ({ ...prev, [section]: next }));
    }, [store, section]);
    return { value, setValue };
}
