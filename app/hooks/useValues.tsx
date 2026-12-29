"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { SetValue, valuesType } from "../types/data";
import { useCreateFormStore } from "../context/useFormStore";

/**
 * Thin wrapper around the form store. Kept so existing callers that use the
 * whole values object (for example the public form on "/") still work.
 * Form fields should use `useField` instead.
 */
export default function useValues(
    initialValues: valuesType,
    options?: {
        useDraft: boolean,
        storageName: string,
    }
) {
    const store = useCreateFormStore(initialValues, options);

    const subscribeAll = useCallback((listener: () => void) => store.subscribeAll(listener), [store]);
    const subscribeDirty = useCallback((listener: () => void) => store.subscribeDirty(listener), [store]);
    const values = useSyncExternalStore(subscribeAll, store.getValues, store.getValues);
    const isDirty = useSyncExternalStore(subscribeDirty, store.isDirty, store.isDirty);

    const setter = useMemo(() => store.getSetters(), [store]);
    const setValues = useCallback((value: SetValue<valuesType>) => store.setValues(value), [store]);
    const markClean = useCallback(() => store.markClean(), [store]);

    return { values, setValues, setter, isDirty, markClean, store };
}
