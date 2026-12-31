import { createContext, SetStateAction, useContext, useState } from "react";
import Modal from "../components/ui/Modal";
import { SignUpForm } from "../components/AuthForms";

type signupModalContextType= {
    open: boolean,
    setOpen: React.Dispatch<SetStateAction<boolean>>,
};

const SignUpModalContext= createContext<signupModalContextType|null>(null);

export default function useSignupModalContext() {
    const context= useContext(SignUpModalContext);

    if (!context) throw new Error("Context used outside provider!");

    return context;
};

export function SignupModalContextProvider({children}: {children: React.ReactNode}) {
    const [open, setOpen]= useState<boolean>(false);
    const close= ()=> {
        setOpen(false);
    };

    return <SignUpModalContext.Provider value={{open, setOpen}}>
        <Modal title={"Create your account"} open={open} setOpen={setOpen}>
            <SignUpForm variant="modal" onDone={close} onCancel={close} />
        </Modal>
        {children}
    </SignUpModalContext.Provider>;
};
