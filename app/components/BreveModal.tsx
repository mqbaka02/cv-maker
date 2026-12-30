"use client";

import {
    ArrowRightEndOnRectangleIcon,
    ArrowRightIcon,
    CheckIcon,
    UserPlusIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent } from "react";
import useSigninModalContext from "../context/useSignInModalContext";
import useSignupModalContext from "../context/useSignUpModalContext";
import { buttonVariantCls } from "./ui/ReponsiveButton";

const STORAGE_KEY= "lcm-breve-seen";
const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

export default function BreveModal() {
    const dialogRef= useRef<HTMLDialogElement>(null);
    const startButtonRef= useRef<HTMLButtonElement>(null);
    const titleId= useId();
    const [open, setOpen]= useState(false);
    const signInContext= useSigninModalContext();
    const signUpContext= useSignupModalContext();

    useEffect(()=> {
        let seen= false;
        try {
            seen= window.localStorage.getItem(STORAGE_KEY)=== "1";
        } catch {
            // Storage can be blocked by the browser. Show the modal in that case.
        }
        if (!seen)
            setOpen(true);
    }, []);

    useEffect(()=> {
        const dialog= dialogRef.current;
        if (!dialog)
            return;
        if (open && !dialog.open) {
            dialog.showModal();
            startButtonRef.current?.focus();
        }
        if (!open && dialog.open)
            dialog.close();
    }, [open]);

    const markSeen= ()=> {
        try {
            window.localStorage.setItem(STORAGE_KEY, "1");
        } catch {
            // Ignore storage errors. The modal just shows again on the next load.
        }
    };

    const close= ()=> {
        markSeen();
        const dialog= dialogRef.current;
        if (dialog?.open)
            dialog.close();
        setOpen(false);
    };

    const onDialogClose= ()=> {
        markSeen();
        setOpen(false);
    };

    const onDialogClick= (event: MouseEvent<HTMLDialogElement>)=> {
        // A click on the backdrop targets the dialog element itself.
        if (event.target=== dialogRef.current)
            close();
    };

    const openSignIn= ()=> {
        close();
        signInContext.setOpen(true);
    };

    const openSignUp= ()=> {
        close();
        signUpContext.setOpen(true);
    };

    return <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onDialogClose}
        onClick={onDialogClick}
        className="breve-dialog m-auto w-[92%] max-w-4xl overflow-hidden rounded-2xl border border-app-text-10 bg-app-surface p-0 text-app-text shadow-2xl backdrop:bg-app-overlay-50 backdrop:backdrop-blur-xl"
    >
        <div className="relative grid max-h-[90dvh] grid-cols-1 overflow-y-auto md:grid-cols-2">
            <button
                type="button"
                aria-label="Close"
                onClick={close}
                className={`absolute right-4 top-4 z-10 flex cursor-pointer items-center justify-center rounded-lg p-2 text-app-text opacity-50 transition-opacity duration-300 hover:opacity-100 ${focusCls}`}
            >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative flex flex-col justify-center gap-5 overflow-hidden px-6 py-12 sm:px-10 md:py-14">
                <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-app-accent/20 blur-3xl" aria-hidden="true" />
                <div className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-app-text-55">
                    <span className="h-2 w-2 rounded-full bg-app-accent" aria-hidden="true" />
                    LCM · LaTeX CV Maker
                </div>
                <h2 id={titleId} className="relative text-display-sm font-semibold tracking-tight text-balance sm:text-display-md">
                    Build a polished resume in minutes.
                </h2>
                <p className="relative max-w-md text-md text-app-text-60">
                    LCM turns a simple form into a clean LaTeX resume and PDF. Write your details once and preview the result as you go. No LaTeX code. No setup.
                </p>
                <ul className="relative flex flex-col gap-2 text-sm text-app-text-80">
                    <li className="flex items-center gap-2">
                        <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                        Fill the form. We write the LaTeX.
                    </li>
                    <li className="flex items-center gap-2">
                        <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                        Preview your PDF while you type.
                    </li>
                    <li className="flex items-center gap-2">
                        <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                        Pick a template that fits you.
                    </li>
                </ul>
            </div>

            <div className="flex flex-col justify-center gap-3 border-t border-app-text-10 bg-app-background p-6 sm:p-10 md:border-l md:border-t-0">
                <p className="pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-app-text-55">
                    What do you want to do?
                </p>
                <button
                    ref={startButtonRef}
                    type="button"
                    onClick={close}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 ${buttonVariantCls.primary} ${focusCls}`}
                >
                    Start creating right away
                    <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={openSignUp}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 ${buttonVariantCls.secondary} ${focusCls}`}
                >
                    <UserPlusIcon className="h-5 w-5" aria-hidden="true" />
                    Sign Up
                </button>
                <button
                    type="button"
                    onClick={openSignIn}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 ${buttonVariantCls.tertiary} ${focusCls}`}
                >
                    <ArrowRightEndOnRectangleIcon className="h-5 w-5" aria-hidden="true" />
                    Sign In
                </button>
                <p className="pt-1 text-center text-xs text-app-text-55">
                    Sign in or sign up only if you want to save your resumes to your account.
                </p>
            </div>
        </div>
    </dialog>;
};
