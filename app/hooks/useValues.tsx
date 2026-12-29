"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SetterMap, SetValue } from "../types/data";


export default function useValues<T extends Record<string, any>>(
    initialValues: T,
    options?: {
        useDraft: boolean,
        storageName: string,
    }
) {
    // Always start with initialValues so SSR and initial client render match
    const [values, setValues]= useState<T>(initialValues);
    const [isDirty, setIsDirty]= useState(false);
    const dirtyRef= useRef(false);

    // Load from localStorage AFTER hydration completes
    useEffect(()=> {
        if (!options?.useDraft) return;
        const saved= getLocalStorage<T>(options.storageName);
        if (saved) {
            setValues((prev)=> ({ ...prev, ...saved }));
        }
    }, [options?.useDraft, options?.storageName]);

    //Debounce the localSorage update by 5 seconds
    useEffect(()=> {
        if (!options?.useDraft) return;
        const t= setTimeout(()=> {
            if (options?.useDraft) updateLocalStorage(values, options?.storageName);
        }, 5_000);

        return ()=> {
            clearTimeout(t);
        }
    },[values]);

    // Memoize setter so function references stay stable across renders
    const setter= useMemo(()=> {
        return (Object.keys(initialValues) as Array<keyof T>).reduce((acc, key)=> {
            acc[key]= (value: SetValue<T[typeof key]>)=> {
                setValues((prev)=> {
                    const newValue= typeof value=== "function"
                        ? (value as (prevValue: T[typeof key])=> T[typeof key])(prev[key])
                        : value;
                    return { ...prev, [key]: newValue };
                });
                // Mark the form as changed only when the user edits it.
                if (!dirtyRef.current) {
                    dirtyRef.current= true;
                    setIsDirty(true);
                }
            };
            return acc;
        }, {} as SetterMap<T>);
    }, [options?.useDraft, options?.storageName]);

    const markClean= useCallback(()=> {
        dirtyRef.current= false;
        setIsDirty(false);
    }, []);

    return { values, setValues, setter, isDirty, markClean };
}

function updateLocalStorage<T>(data: T, name: string) {
    if (typeof window=== "undefined") return;
    localStorage.setItem(name, JSON.stringify(data));
}

function getLocalStorage<T>(name: string): T | undefined {
    if (typeof window=== "undefined") return undefined;
    const stringifiedData= localStorage.getItem(name);
    return stringifiedData ? (JSON.parse(stringifiedData) as T) : undefined;
}
