import { useState, useEffect } from "react";

export default function usePdfFetch(path: string) {
    const [objUrl, setObjUrl]= useState<string | null>(null);
    const [loading, setLoading]= useState(true);
    const [errorMessage, setErrorMessage]= useState<string | null>(null);

    useEffect(()=> {
        async function doTheFetch (url: string) {
            setLoading(true);
            const response= await fetch(url);
            if (!response.ok) {
                if (response.status=== 401){
                    setErrorMessage("No active sessions. A session has been created automatically for you, you can start filling the form out and save.");
                    return;
                }
                if (response.status=== 404){
                    setErrorMessage("No PDF not generated yet. Compile first.");
                    return;
                }
                else{
                    setErrorMessage("Unknown Error happened.");
                    return;
                }
            }

            // Set this back to null when everything is alright
            // In the PdfComponent, error message gets displayed anytime it is non-null
            // So forgetting the next line would prevent any future succesful fetches from showing up
            setErrorMessage(null);

            const blob= await response.blob();

            const objectUrl= URL.createObjectURL(blob);
            // console.log("OBJ URL : ", objectUrl);
            setObjUrl(objectUrl);
        }
        try{
            doTheFetch(path);
        } catch (error: unknown) {
            setErrorMessage((error as any).message || String(error));
        } finally {
            setLoading(false);
        }

        return ()=> {
            if (objUrl)
                URL.revokeObjectURL(objUrl);
        }
    }, [path]);

    return {objUrl, loading, errorMessage, setErrorMessage};
};