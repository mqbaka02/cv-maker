import { createContext, SetStateAction, startTransition, useActionState, useContext, useState } from "react";
import Modal from "../components/ui/Modal";
import { registerAction } from "../actions/auth";
import { AtSymbolIcon, EnvelopeIcon, IdentificationIcon, LockClosedIcon, UserPlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Button from "../components/ui/Button";
import { Input } from "@/untitledui/base/input/input";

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

    const [passwordError, setPasswordError]= useState<string|null>(null);

    const [state, formAction, isPending]= useActionState(registerAction, {});

    const handleSubmit= (event: React.SubmitEvent<HTMLFormElement>)=> {
        event.preventDefault();
        setPasswordError(null);

        const formData= new FormData(event.currentTarget);
        const password= String(formData.get("password")?? "");
        const confirmPassword= String(formData.get("confirmPassword")?? "");

        if (password!== confirmPassword) {
            setPasswordError("Passwords do not match.");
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

    return <SignUpModalContext.Provider value={{open, setOpen}}>
        <Modal title={"Create your account"} open={open} setOpen={setOpen}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                    label="Username"
                    name="username"
                    placeholder="username"
                    isRequired
                    icon={AtSymbolIcon}
                />
                <Input
                    label="Email Adress"
                    name="email"
                    placeholder="example@domain.com"
                    isRequired
                    icon={EnvelopeIcon}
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
                <Input
                    type="password"
                    label="Confirm Password"
                    name="confirmPassword"
                    placeholder="Retype your password"
                    isRequired
                    icon={LockClosedIcon}
                    isInvalid={!!passwordError}
                    hint={passwordError?? undefined}
                    onChange={onChangePass}
                />
                <Input
                    label="First Name"
                    name="firstname"
                    placeholder="John"
                    icon={IdentificationIcon}
                />
                <Input
                    label="Last Name"
                    name="lastname"
                    placeholder="Doe"
                    icon={IdentificationIcon}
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
                        <UserPlusIcon className="w-5 h-5" />
                        Sign Up
                    </Button>
                </div>
            </form>
        </Modal>
        {children}
    </SignUpModalContext.Provider>;
};