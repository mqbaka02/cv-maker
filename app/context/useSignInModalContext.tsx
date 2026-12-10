import { createContext, SetStateAction, startTransition, useActionState, useContext, useState } from "react";
import Modal from "../components/ui/Modal";
import { loginAction, registerAction } from "../actions/auth";
import { ArrowRightEndOnRectangleIcon, AtSymbolIcon, EnvelopeIcon, IdentificationIcon, LockClosedIcon, UserIcon, UserPlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Button from "../components/ui/Button";
import { Input } from "@/untitledui/base/input/input";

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

    const [passwordError, setPasswordError]= useState<string|null>(null);

    const [state, formAction, isPending]= useActionState(loginAction, {});

    const handleSubmit= (event: React.SubmitEvent<HTMLFormElement>)=> {
        event.preventDefault();
        setPasswordError(null);

        const formData= new FormData(event.currentTarget);
        const password= String(formData.get("password")?? "");

        if (!password) {
            setPasswordError("Passwords is required");
            return;
        }

        //Other frontend checks

        startTransition(()=> {
            formAction(formData);
            setOpen(false);
        });
    };

    const onChangePass= ()=> {
        setPasswordError(null);
    };

    return <SignInModalContext.Provider value={{open, setOpen}}>
        <Modal title={"Log into your account"} open={open} setOpen={setOpen}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                    label="Email Adress or Username"
                    name="identifier"
                    placeholder="Username or email"
                    isRequired
                    icon={UserIcon}
                />
                <Input
                    type="password"
                    label="Password"
                    name="password"
                    placeholder="Your password"
                    isRequired
                    icon={LockClosedIcon}
                    isInvalid={!!passwordError}
                    hint={passwordError?? undefined}
                    onChange={onChangePass}
                />

                {state.error && (
                    <p role="alert" className="text-sm text-red-600">
                        {state.error}
                    </p>
                )}

                <div className="flex justify-between w-full gap-2">
                    <Button onClick={close} >
                        <XMarkIcon className="w-5 h-5" />
                        Cancel
                    </Button>
                    <Button loading={isPending} type="submit">
                        <ArrowRightEndOnRectangleIcon className="w-5 h-5" />
                        Sign In
                    </Button>
                </div>
            </form>
        </Modal>
        {children}
    </SignInModalContext.Provider>;
};