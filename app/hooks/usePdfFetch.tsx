import { useState, useEffect } from "react";

export default function usePdfFetch(path: string) {
    const [objUrl, setObjUrl]= useState<string | null>(null);
    const [loading, setLoading]= useState(false);
    const [errorMessage, setErrorMessage]= useState<string | null>(null);

    useEffect(()=> {
        setLoading(true);
        fetch(path)
            .then(res=> res.blob())
            .then(blob=> {
                setObjUrl(URL.createObjectURL(blob));
                console.log("URL TAY: ", URL.createObjectURL(blob));
                setLoading(false);
            })
            .catch(err=> {
                setErrorMessage(err.message);
                setLoading(false);
            });
    }, [path]);

    return {objUrl, loading, errorMessage, setErrorMessage};
};