"use client";

import {
    ArrowLeftIcon,
    ArrowRightEndOnRectangleIcon,
    ArrowRightIcon,
    CheckIcon,
    UserPlusIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { SignInForm, SignUpForm } from "./AuthForms";
import { buttonVariantCls } from "./ui/ReponsiveButton";

export const BREVE_STORAGE_KEY= "lcm-breve-seen";
const focusCls= "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

type BreveView= "choice" | "signin" | "signup";

export default function BreveModal({ onResolved }: { onResolved: () => void }) {
    const dialogRef= useRef<HTMLDialogElement>(null);
    const startButtonRef= useRef<HTMLButtonElement>(null);
    const signInButtonRef= useRef<HTMLButtonElement>(null);
    const signUpButtonRef= useRef<HTMLButtonElement>(null);
    const backButtonRef= useRef<HTMLButtonElement>(null);
    const titleId= useId();
    const [open, setOpen]= useState(false);
    const [view, setView]= useState<BreveView>("choice");
    const previousView= useRef<BreveView>(view);

    useEffect(()=> {
        let seen= false;
        try {
            seen= window.localStorage.getItem(BREVE_STORAGE_KEY)=== "1";
        } catch {
            // Storage can be blocked by the browser. Show the modal in that case.
        }
        if (seen)
            onResolved();
        else
            setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

    useEffect(()=> {
        const previous= previousView.current;
        previousView.current= view;
        if (previous=== view)
            return;
        if (view!== "choice") {
            backButtonRef.current?.focus();
        } else if (previous=== "signin") {
            signInButtonRef.current?.focus();
        } else if (previous=== "signup") {
            signUpButtonRef.current?.focus();
        }
    }, [view]);

    const markSeen= ()=> {
        try {
            window.localStorage.setItem(BREVE_STORAGE_KEY, "1");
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
        onResolved();
    };

    const onDialogClose= ()=> {
        markSeen();
        setOpen(false);
        onResolved();
    };

    const onDialogClick= (event: MouseEvent<HTMLDialogElement>)=> {
        // A click on the backdrop targets the dialog element itself.
        if (event.target=== dialogRef.current)
            close();
    };

    return <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onDialogClose}
        onClick={onDialogClick}
        className="breve-dialog m-auto w-[92%] max-w-4xl md:max-w-6xl overflow-hidden rounded-2xl border border-app-text-10 p-0 text-app-text shadow-2xl backdrop:bg-app-overlay-50 backdrop:backdrop-blur-xl z-[9999]"
    >
        <div className="breve-grid relative grid max-h-[90dvh] grid-cols-1 overflow-y-auto md:h-[min(90dvh,52rem)] md:max-h-[90dvh] md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] md:overflow-hidden">
            <button
                type="button"
                aria-label="Close"
                onClick={close}
                className={`absolute right-4 top-4 z-10 flex cursor-pointer items-center justify-center rounded-lg p-2 text-app-text opacity-50 transition-opacity duration-300 hover:opacity-100 ${focusCls}`}
            >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex flex-col justify-start gap-5 px-6 py-8 sm:px-10 md:min-h-0 md:flex-1 md:overflow-y-auto md:py-10">
                <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-sm md:aspect-[2/1]">
                    <Image
                        src="/resumes.jpg"
                        alt="Printed resume templates laid out on a desk"
                        fill
                        priority
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                    />
                </div>
                <div className="flex flex-col gap-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-app-text-55">
                        <span className="h-2 w-2 rounded-full bg-app-accent" aria-hidden="true" />
                        Breve · LaTeX CV Maker
                    </div>
                    <h2 id={titleId} className="text-display-sm font-semibold tracking-tight text-balance sm:text-display-md">
                        Build a polished resume in minutes.
                    </h2>
                    <p className="max-w-md text-md text-app-text-60">
                        Breve turns a simple form into a clean LaTeX resume and an ATS-friendly PDF. Write your details once and get a resume that is ready to send. You don't need to write any LaTeX code, Breve generates everything for you.
                    </p>
                    <ul className="flex flex-col gap-2 text-sm text-app-text-80">
                        <li className="flex items-center gap-2">
                            <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                            Fill the form. We write the LaTeX.
                        </li>
                        <li className="flex items-center gap-2">
                            <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                            Get an ATS-friendly PDF ready to send.
                        </li>
                        <li className="flex items-center gap-2">
                            <CheckIcon className="h-5 w-5 shrink-0 text-app-accent" aria-hidden="true" />
                            Pick a template that fits you.
                        </li>
                    </ul>
                </div>
            </div>

            <div className="breve-side flex flex-col justify-center gap-3 border-t border-app-text-10 p-6 sm:p-10 md:min-h-0 md:grow md:overflow-y-auto md:border-l md:border-t-0 md:[justify-content:safe_center]">
                {view=== "choice" &&
                    <>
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
                            ref={signUpButtonRef}
                            type="button"
                            onClick={()=> setView("signup")}
                            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 ${buttonVariantCls.secondary} ${focusCls}`}
                        >
                            <UserPlusIcon className="h-5 w-5" aria-hidden="true" />
                            Sign Up
                        </button>
                        <button
                            ref={signInButtonRef}
                            type="button"
                            onClick={()=> setView("signin")}
                            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-300 ${buttonVariantCls.tertiary} ${focusCls}`}
                        >
                            <ArrowRightEndOnRectangleIcon className="h-5 w-5" aria-hidden="true" />
                            Sign In
                        </button>
                        <p className="pt-1 text-center text-xs text-app-text-55">
                            Create an account to save your resumes, manage them from your dashboard, and open them again on any device.
                        </p>
                    </>
                }

                {view=== "signin" &&
                    <>
                        <button
                            ref={backButtonRef}
                            type="button"
                            onClick={()=> setView("choice")}
                            className={`flex w-max cursor-pointer items-center gap-1.5 rounded-lg py-1 pr-2 text-sm font-medium text-app-text-60 transition-colors duration-300 hover:text-app-text ${focusCls}`}
                        >
                            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                            Back
                        </button>
                        <div className="flex flex-col gap-1 pb-2">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-text-55">
                                Welcome back
                            </p>
                            <h3 className="text-xl font-semibold tracking-tight">
                                Sign in to your account
                            </h3>
                        </div>
                        <SignInForm variant="inline" onDone={close} />
                    </>
                }

                {view=== "signup" &&
                    <>
                        <button
                            ref={backButtonRef}
                            type="button"
                            onClick={()=> setView("choice")}
                            className={`flex w-max cursor-pointer items-center gap-1.5 rounded-lg py-1 pr-2 text-sm font-medium text-app-text-60 transition-colors duration-300 hover:text-app-text ${focusCls}`}
                        >
                            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                            Back
                        </button>
                        <div className="flex flex-col gap-1 pb-2">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-text-55">
                                Join Breve
                            </p>
                            <h3 className="text-xl font-semibold tracking-tight">
                                Create your account
                            </h3>
                        </div>
                        <SignUpForm variant="inline" onDone={close} />
                    </>
                }
            </div>
        </div>
    </dialog>;
};
