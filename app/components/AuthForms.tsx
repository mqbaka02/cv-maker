"use client";

import {
    ArrowRightEndOnRectangleIcon,
    AtSymbolIcon,
    EnvelopeIcon,
    IdentificationIcon,
    LockClosedIcon,
    UserIcon,
    UserPlusIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Input } from "@/untitledui/base/input/input";
import { loginAction, registerAction } from "../actions/auth";
import { LoadingIcon } from "./icons";
import Button from "./ui/Button";
import { buttonVariantCls } from "./ui/ReponsiveButton";

const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

type AuthFormVariant= "modal" | "inline";

type AuthFormProps= {
    /** "modal" keeps the compact dialog buttons. "inline" uses the welcome modal button style. */
    variant?: AuthFormVariant;
    /** Called when the submit succeeds. */
    onDone?: ()=> void;
    /** Used with the "modal" variant. */
    onCancel?: ()=> void;
};

const inlineSubmitCls= `flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 disabled:cursor-default disabled:opacity-70 ${buttonVariantCls.primary} ${focusCls}`;

function SubmitButton ({variant, loading, label, icon}: {
    variant: AuthFormVariant,
    loading: boolean,
    label: string,
    icon: React.ReactNode,
}) {
    if (variant=== "inline") {
        return <button type="submit" disabled={loading} className={inlineSubmitCls}>
            {loading
                ? <LoadingIcon addCLSname="h-5 w-5 animate-spin" />
                : icon}
            {label}
        </button>;
    }

    return <Button loading={loading} type="submit">
        {icon}
        {label}
    </Button>;
}

export function SignInForm({variant= "modal", onDone, onCancel}: AuthFormProps) {
    const [passwordError, setPasswordError]= useState<string|null>(null);
    const [state, formAction, isPending]= useActionState(loginAction, {});
    const submitted= useRef(false);

    useEffect(()=> {
        if (!submitted.current || isPending)
            return;
        submitted.current= false;
        if (!state.error)
            onDone?.();
    }, [state, isPending, onDone]);

    const handleSubmit= (event: React.SubmitEvent<HTMLFormElement>)=> {
        event.preventDefault();
        setPasswordError(null);

        const formData= new FormData(event.currentTarget);
        const password= String(formData.get("password") ?? "");

        if (!password) {
            setPasswordError("Passwords is required");
            return;
        }

        submitted.current= true;
        startTransition(()=> {
            formAction(formData);
        });
    };

    const onChangePass= ()=> {
        setPasswordError(null);
    };

    return <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            hint={passwordError ?? undefined}
            onChange={onChangePass}
        />

        {state.error && (
            <p role="alert" className="text-sm text-red-600">
                {state.error}
            </p>
        )}

        <div className={variant=== "inline" ? "" : "flex justify-between w-full gap-2"}>
            {variant=== "modal" && onCancel &&
                <Button onClick={onCancel}>
                    <XMarkIcon className="w-5 h-5" />
                    Cancel
                </Button>
            }
            <SubmitButton
                variant={variant}
                loading={isPending}
                label="Sign In"
                icon={<ArrowRightEndOnRectangleIcon className="h-5 w-5" aria-hidden="true" />}
            />
        </div>
    </form>;
}

export function SignUpForm({variant= "modal", onDone, onCancel}: AuthFormProps) {
    const [passwordError, setPasswordError]= useState<string|null>(null);
    const [state, formAction, isPending]= useActionState(registerAction, {});
    const submitted= useRef(false);

    useEffect(()=> {
        if (!submitted.current || isPending)
            return;
        submitted.current= false;
        if (!state.error)
            onDone?.();
    }, [state, isPending, onDone]);

    const handleSubmit= (event: React.SubmitEvent<HTMLFormElement>)=> {
        event.preventDefault();
        setPasswordError(null);

        const formData= new FormData(event.currentTarget);
        const password= String(formData.get("password") ?? "");
        const confirmPassword= String(formData.get("confirmPassword") ?? "");

        if (password!== confirmPassword) {
            setPasswordError("Passwords do not match.");
            return;
        }

        submitted.current= true;
        startTransition(()=> {
            formAction(formData);
        });
    };

    const onChangePass= ()=> {
        setPasswordError(null);
    };

    return <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            hint={passwordError ?? undefined}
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
            hint={passwordError ?? undefined}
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

        <div className={variant=== "inline" ? "" : "flex justify-between w-full gap-2"}>
            {variant=== "modal" && onCancel &&
                <Button onClick={onCancel}>
                    <XMarkIcon className="w-5 h-5" />
                    Cancel
                </Button>
            }
            <SubmitButton
                variant={variant}
                loading={isPending}
                label="Sign Up"
                icon={<UserPlusIcon className="h-5 w-5" aria-hidden="true" />}
            />
        </div>
    </form>;
};
