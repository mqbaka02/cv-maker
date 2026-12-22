import { useState, useEffect } from "react";
import fetchPDF from "../actions/fetchPdfAction";

export default function usePdfFetch(path: string, version: string) {
    const [objUrl, setObjUrl]= useState<string | null>(null);
    const [loading, setLoading]= useState(true);
    const [errorMessage, setErrorMessage]= useState<string | null>(null);

    useEffect(()=> {
        async function doTheFetch (url: string) {
            setLoading(true);
            const response= await fetchPDF(url, version);
            if (response.status=== "401"){
                setErrorMessage("No active sessions. A session has been created automatically for you, you can start filling the form out and save.");
                setLoading(false);
                return;
            }
            if (response.status=== "404"){
                setErrorMessage("No PDF not generated yet. Compile first.");
                setLoading(false);
                return;
            }
            if (response.status=== "500" || !response.blob){
                setErrorMessage("Unknown Error happened.");
                setLoading(false);
                return;
            }

            // Set this back to null when everything is alright
            // In the PdfComponent, error message gets displayed anytime it is non-null
            // So forgetting the next line would prevent any future succesful fetches from showing up
            setErrorMessage(null);

            const blob= response.blob;

            const objectUrl= URL.createObjectURL(blob);
            // console.log("OBJ URL : ", objectUrl);
            setObjUrl(objectUrl);
            setLoading(false);
        }
        const runFetch= async ()=> {
            try{
                await doTheFetch(path);
            } catch (error: unknown) {
                setErrorMessage((error as any).message || String(error));
                setLoading(false);
            }
        };
        runFetch();

        return ()=> {
            if (objUrl)
                URL.revokeObjectURL(objUrl);
        }
    }, [path, version]);

    return {objUrl, loading, errorMessage, setErrorMessage};
};