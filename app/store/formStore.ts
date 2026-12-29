import { SetterMap, SetValue } from "@/app/types/data";

export type FormStoreOptions = {
    useDraft?: boolean;
    storageName?: string;
};

export type FormStore<T extends Record<string, any>> = {
    /** Current values. Do not subscribe to this for form fields. */
    getValues: () => T;
    getValue: <K extends keyof T>(key: K) => T[K];
    /** Change one key and mark the form as changed. */
    setValue: <K extends keyof T>(key: K, value: SetValue<T[K]>) => void;
    /** Change one key with an updater function. */
    update: <K extends keyof T>(key: K, updater: (prev: T[K]) => T[K]) => void;
    /** Stable setters for every key, like the old `setter` map. */
    getSetters: () => SetterMap<T>;
    /** Replace all values (for example after loading saved data). Does not mark dirty. */
    setValues: (next: SetValue<T>) => void;
    subscribeKey: <K extends keyof T>(key: K, listener: () => void) => () => void;
    subscribeAll: (listener: () => void) => () => void;
    isDirty: () => boolean;
    markClean: () => void;
    subscribeDirty: (listener: () => void) => () => void;
    /** Load a saved draft after hydration. Does not mark dirty. */
    loadDraft: () => void;
    dispose: () => void;
};

export function createFormStore<T extends Record<string, any>>(
    initialValues: T,
    options?: FormStoreOptions,
): FormStore<T> {
    let values: T = initialValues;
    let dirty = false;
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    let setters: SetterMap<T> | null = null;

    const keyListeners = new Map<keyof T, Set<() => void>>();
    const allListeners = new Set<() => void>();
    const dirtyListeners = new Set<() => void>();

    const notifyKey = (key: keyof T) => {
        keyListeners.get(key)?.forEach((listener) => listener());
        allListeners.forEach((listener) => listener());
    };

    const notifyAllKeys = () => {
        keyListeners.forEach((listeners) => listeners.forEach((listener) => listener()));
        allListeners.forEach((listener) => listener());
    };

    const scheduleSave = () => {
        if (!options?.useDraft || !options.storageName || typeof window === "undefined")
            return;
        const storageName = options.storageName;
        if (saveTimer !== undefined)
            clearTimeout(saveTimer);
        // Debounce the localStorage save by 5 seconds.
        saveTimer = setTimeout(() => {
            saveTimer = undefined;
            try {
                localStorage.setItem(storageName, JSON.stringify(values));
            } catch {
                // Storage can be full or blocked. Keep the form usable.
            }
        }, 5_000);
    };

    const markDirty = () => {
        if (dirty)
            return;
        dirty = true;
        dirtyListeners.forEach((listener) => listener());
    };

    const setValue = <K extends keyof T>(key: K, value: SetValue<T[K]>) => {
        const prevValue = values[key];
        const nextValue = typeof value === "function"
            ? (value as (prevValue: T[K]) => T[K])(prevValue)
            : value;
        if (Object.is(nextValue, prevValue))
            return;
        values = { ...values, [key]: nextValue };
        markDirty();
        notifyKey(key);
        scheduleSave();
    };

    const update = <K extends keyof T>(key: K, updater: (prev: T[K]) => T[K]) => {
        setValue(key, updater);
    };

    const getSetters = () => {
        if (!setters) {
            setters = (Object.keys(initialValues) as Array<keyof T>).reduce((acc, key) => {
                acc[key] = (value: SetValue<T[typeof key]>) => setValue(key, value);
                return acc;
            }, {} as SetterMap<T>);
        }
        return setters;
    };

    const setValues = (next: SetValue<T>) => {
        const nextValues = typeof next === "function"
            ? (next as (prev: T) => T)(values)
            : next;
        if (Object.is(nextValues, values))
            return;
        values = nextValues;
        notifyAllKeys();
        scheduleSave();
    };

    const subscribeKey = <K extends keyof T>(key: K, listener: () => void) => {
        let listeners = keyListeners.get(key);
        if (!listeners) {
            listeners = new Set();
            keyListeners.set(key, listeners);
        }
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
            if (listeners.size === 0)
                keyListeners.delete(key);
        };
    };

    const subscribeAll = (listener: () => void) => {
        allListeners.add(listener);
        return () => {
            allListeners.delete(listener);
        };
    };

    const subscribeDirty = (listener: () => void) => {
        dirtyListeners.add(listener);
        return () => {
            dirtyListeners.delete(listener);
        };
    };

    const markClean = () => {
        if (!dirty)
            return;
        dirty = false;
        dirtyListeners.forEach((listener) => listener());
    };

    const loadDraft = () => {
        if (!options?.useDraft || !options.storageName || typeof window === "undefined")
            return;
        const saved = getLocalStorage<T>(options.storageName);
        if (!saved)
            return;
        values = { ...values, ...saved };
        notifyAllKeys();
    };

    const dispose = () => {
        if (saveTimer !== undefined) {
            clearTimeout(saveTimer);
            saveTimer = undefined;
        }
    };

    return {
        getValues: () => values,
        getValue: (key) => values[key],
        setValue,
        update,
        getSetters,
        setValues,
        subscribeKey,
        subscribeAll,
        isDirty: () => dirty,
        markClean,
        subscribeDirty,
        loadDraft,
        dispose,
    };
}

function getLocalStorage<T>(name: string): T | undefined {
    try {
        const stringifiedData = localStorage.getItem(name);
        return stringifiedData ? (JSON.parse(stringifiedData) as T) : undefined;
    } catch {
        return undefined;
    }
}
