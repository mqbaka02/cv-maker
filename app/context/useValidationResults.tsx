"use client";

import { createContext, SetStateAction, useContext, useMemo, useState } from "react";
import { valuesValidationResultType } from "../types/errorTypes";

type contextType= {
    validationResults: valuesValidationResultType;
    setter: React.Dispatch<SetStateAction<valuesValidationResultType>>;
};

const ValidationResultsContext= createContext<contextType | null>(null);

export function useValidationResultsContext() {
    const context= useContext(ValidationResultsContext);
    if (!context) {
        throw new Error("useValidationResultsContext must be used within a ValidationResultsProvider");
    }
    return context;
};

export function ValidationResultsProvider({children}: {children: React.ReactNode}) {
    const [validationResults, setValidationResults]= useState<valuesValidationResultType>({allvalid: true});
    const value= useMemo(()=> ({
        validationResults,
        setter: setValidationResults,
    }), [validationResults]);
    return (
        <ValidationResultsContext.Provider value={value}>
            {children}
        </ValidationResultsContext.Provider>
    );
}