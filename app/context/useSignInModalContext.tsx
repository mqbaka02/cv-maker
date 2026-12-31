import { createContext, SetStateAction, useContext, useState } from "react";
import Modal from "../components/ui/Modal";
import { SignInForm } from "../components/AuthForms";

type signinModalContextType= {
    open: boolean,
    setOpen: React.Dispatch<SetStateAction<boolean>>,
};

const SignInModalContext= createContext<signinModalContextType|null>(null);

export default function useSigninModalContext() {
    const context= useContext(SignInModalContext);

    if (!context) throw new Error("Context used outside provider!");

    return context;
};

export function SigninModalContextProvider({children}: {children: React.ReactNode}) {
    const [open, setOpen]= useState<boolean>(false);
    const close= ()=> {
        setOpen(false);
    };

    return <SignInModalContext.Provider value={{open, setOpen}}>
        <Modal title={"Log into your account"} open={open} setOpen={setOpen}>
            <SignInForm variant="modal" onDone={close} onCancel={close} />
        </Modal>
        {children}
    </SignInModalContext.Provider>;
};
