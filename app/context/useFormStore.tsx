"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { SetValue, valuesType } from "@/app/types/data";
import { createFormStore, FormStore, FormStoreOptions } from "@/app/store/formStore";

const FormStoreContext = createContext<FormStore<valuesType> | null>(null);

export function FormStoreProvider({ store, children }: { store: FormStore<valuesType>; children: ReactNode }) {
    return <FormStoreContext.Provider value={store}>{children}</FormStoreContext.Provider>;
}

export function useFormStore() {
    const store = useContext(FormStoreContext);
    if (!store) {
        throw new Error("useFormStore must be used inside a FormStoreProvider");
    }
    return store;
}

/** Create one store per mounted form and keep it in a ref. */
export function useCreateFormStore(initialValues: valuesType, options?: FormStoreOptions) {
    const storeRef = useRef<FormStore<valuesType> | null>(null);
    if (!storeRef.current) {
        storeRef.current = createFormStore(initialValues, options);
    }
    useEffect(() => {
        const store = storeRef.current;
        store?.loadDraft();
        return () => store?.dispose();
    }, []);
    return storeRef.current;
}

/** Read and change one top-level key. Only this component re-renders on a change. */
export function useField<K extends keyof valuesType>(key: K): {
    value: valuesType[K];
    setValue: (value: SetValue<valuesType[K]>) => void;
} {
    const store = useFormStore();
    const subscribe = useCallback((listener: () => void) => store.subscribeKey(key, listener), [store, key]);
    const getSnapshot = useCallback(() => store.getValues()[key], [store, key]);
    const value = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const setValue = useCallback((next: SetValue<valuesType[K]>) => store.setValue(key, next), [store, key]);
    return { value, setValue };
}

/**
 * Read a part of one key. The component re-renders only when the selected
 * value changes. Use this for one item of a repeated section.
 */
export function useFieldSelector<K extends keyof valuesType, S>(
    key: K,
    selector: (value: valuesType[K]) => S,
    isEqual: (a: S, b: S) => boolean = Object.is,
): S {
    const store = useFormStore();
    const selectorRef = useRef(selector);
    const isEqualRef = useRef(isEqual);
    selectorRef.current = selector;
    isEqualRef.current = isEqual;
    const cacheRef = useRef<{ hasValue: boolean; value: S }>({ hasValue: false, value: undefined as S });

    const subscribe = useCallback((listener: () => void) => store.subscribeKey(key, listener), [store, key]);
    const getSnapshot = useCallback(() => {
        const next = selectorRef.current(store.getValues()[key]);
        const cache = cacheRef.current;
        if (cache.hasValue && isEqualRef.current(cache.value, next)) {
            return cache.value;
        }
        cacheRef.current = { hasValue: true, value: next };
        return next;
    }, [store, key]);

    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useDirty() {
    const store = useFormStore();
    const subscribe = useCallback((listener: () => void) => store.subscribeDirty(listener), [store]);
    const getSnapshot = useCallback(() => store.isDirty(), [store]);
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
