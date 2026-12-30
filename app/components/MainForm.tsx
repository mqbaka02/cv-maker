"use client";

import "@/app/styles.css";
import { templateIdType } from "@/app/types/templates";
import { saveAndCompileRemote } from "@/latex_commands/save";
import { Button } from "@/untitledui/base/buttons/button";
import { ArrowRightEndOnRectangleIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { Key } from "react-aria-components";
import useFloatingPdfContext from "../context/useFloatingPdfViewer";
import { useNotifications } from "../context/useNotificationContext";
import { usePdfVersionContext } from "../context/usePdfVersionContext";
import useSigninModalContext, { SigninModalContextProvider } from "../context/useSignInModalContext";
import useSignupModalContext, { SignupModalContextProvider } from "../context/useSignUpModalContext";
import { useValidationResultsContext } from "../context/useValidationResults";
import { FormStoreProvider, useCreateFormStore } from "../context/useFormStore";
import validateValues from "../validation/molecules";
import { FileEyeIcon, HammerIcon, SaveIcon } from "./icons";
import { FORM_COMPONENTS } from "./subforms/formTabs";
import { initialValues } from "./Tabs";
import TabBar from "./tabs/TabBar";
import BreveModal from "./BreveModal";
import AppIcon from "./ui/AppIcon";
import CompileButton from "./ui/CompileButton";
import HeaderMenu from "./ui/HeaderMenu";
import ResponsiveButton from "./ui/ReponsiveButton";
import ThemeToggle from "./ui/ThemeToggle";


export default function MainForm() {

    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    
    const store= useCreateFormStore(initialValues, {useDraft: true, storageName:"TempData"});

    const {addNotification}= useNotifications();

    const {refreshPDF}= usePdfVersionContext();
    const [saving, setSaving]= useState(false);
    const [compiling, setCompiling]= useState(false);
    const [templateId, setTemplateId]= useState<templateIdType>("default");
    const saveValuesRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});
    const compileRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});

    const saveValues= async (nextTemplateId: templateIdType= templateId)=> {
        const values= store.getValues();
        const validation_results= validateValues(values);
        validationSetter(validation_results);
        // console.log("VALIDATION :", validation_results);

        if (!validation_results.allvalid) {
            addNotification({
                title: "Some of the fields are invalid",
                message: "Validation failed. Please check the form for errors.",
                type: "error",
                duration: 0,
            });
            return;
        }

        setSaving(true);
        try {
            // Mandatory sections: skills, education
            if (values.skillsets.length=== 0){
                addNotification({
                    title: "The Skills section is empty",
                    message: "Your changes has been saved but you need to add some skills before compiling.",
                    type: "error",
                    duration: 0,
                });
            }
            if (values.education.length=== 0){
                addNotification({
                    title: "The Education section is empty",
                    message: "Your changes has been saved but you need to indicate your cursus before compiling.",
                    type: "error",
                    duration: 0,
                });
            }

            try {
                await saveAndCompileRemote(values, nextTemplateId);
                addNotification({
                    title: "Saved",
                    message: "Your resume has been saved and compiled",
                    type: "success",
                    duration: 5_000,
                });
            } catch (error) {
                addNotification({
                    title: "Error",
                    message: String(error),
                    type: "error",
                    duration: 5_000,
                });
            } finally {
                refreshPDF();
            }
        } finally {
            setSaving(false);
        }
    };

    const compile= async (nextTemplateId: templateIdType= templateId)=> {
        if (nextTemplateId!== templateId)
            setTemplateId(nextTemplateId);
        setCompiling(true);
        try {
            await saveValues(nextTemplateId);
            const values= store.getValues();
            if (!validationResults.allvalid) {
                addNotification({
                    title: "Some fields are invalid",
                    message: "Please correct the mistakes before compiling",
                    type: "error",
                    duration: 5_000
                });
                return;
            }

            // Mandatory sections: skills, education
            if (values.skillsets.length=== 0){
                addNotification({
                    title: "The Skills section is empty",
                    message: "Please add some skills before compiling.",
                    type: "error",
                    duration: 0,
                });
                return;
            }
            if (values.education.length=== 0){
                addNotification({
                    title: "The Education section is empty",
                    message: "Please indicate your cursus before compiling.",
                    type: "error",
                    duration: 0,
                });
                return;
            }
        } finally {
            setCompiling(false);
        }
    };

    const changeTemplate= (nextTemplateId: templateIdType)=> {
        setTemplateId(nextTemplateId);
        compile(nextTemplateId);
    };

    saveValuesRef.current= saveValues;
    compileRef.current= compile;

    useEffect(()=> {
        const handler= (e: KeyboardEvent)=> {
            if (!(e.ctrlKey || e.metaKey))
                return;
            if (e.key === "s" || e.key === "S") {
                e.preventDefault();
                saveValuesRef.current();
            } else if (e.key === "Enter") {
                e.preventDefault();
                compileRef.current();
            }
        };
        window.addEventListener("keydown", handler);
        return ()=> window.removeEventListener("keydown", handler);
    }, []);

    useEffect(()=> {
        (async function initSession () {
            await fetch("/api/public_session/");
        }) ();
    }, []);

    const [selectedTabKey, setSelectedTabKey]= useState<Key>("thing1");
    const ActiveForm= FORM_COMPONENTS[String(selectedTabKey)];
    const {setOn}= useFloatingPdfContext();
    const displayDocument= ()=> {
        setOn(true);
    };

    return <FormStoreProvider store={store} ><div className="w-full flex gap-8 flex-col @container overflow-y-hidden relative h-full row-start-1 col-start-1">
        <SignupModalContextProvider>
        <SigninModalContextProvider>
            <div className="flex flex-col gap-6 bg-app-surface-30 backdrop-blur-sm z-[90] py-2 px-4 grow-0 shadow-sm">
                <div className="flex justify-between items-center">
                    <AppIcon />
                    <div className="flex gap-2 items-center ml-auto">
                        <div className="flex gap-2 items-center">
                            <div className="@2xl:flex hidden gap-2 items-center">
                                <ResponsiveButton
                                    label="Save"
                                    onClick={()=> saveValues()}
                                    loading={saving}
                                    icon={<SaveIcon addCLSname="w-6 h-6"  />}
                                    variant="tertiary"
                                />
                            </div>
                            <CompileButton
                                label="Compile"
                                onClick={()=> compile()}
                                loading={compiling}
                                icon={<HammerIcon addCLSname="w-6 h-6" />}
                                templateId={templateId}
                                onTemplateSelect={changeTemplate}
                            />
                            <HeaderMenu
                                label="Actions"
                                triggerCls="inline-flex @2xl:hidden"
                                loading={saving || compiling}
                                items={[
                                    { id: "save", label: "Save", icon: <SaveIcon addCLSname="h-5 w-5" />, variant: "tertiary", onSelect: ()=> saveValues() },
                                ]}
                            >
                                <ThemeToggle />
                                <AccountButtons />
                            </HeaderMenu>
                            <div className="lg:hidden block">
                                <Button iconLeading={<FileEyeIcon addCLSname="w-6 h-6" />} onClick={displayDocument}>
                                </Button>
                            </div>
                        </div>
                        <div className="@2xl:flex hidden items-center gap-2">
                            <ThemeToggle />
                            <AccountButtons />
                        </div>
                    </div>
                </div>
                
                <TabBar selectedKey={selectedTabKey} onSelectionChange={setSelectedTabKey} />
            </div>
            <div className="h-full overflow-y-auto pb-8">
                <div className="w-full tab-fade-in" key={String(selectedTabKey)}>
                    {ActiveForm && <ActiveForm />}
                </div>
            </div>
            <BreveModal />
        </SigninModalContextProvider>
        </SignupModalContextProvider>
    </div></FormStoreProvider>;
};

const AccountButtons= ({responsive= false}: {responsive?: boolean})=> {
    const signUpContext= useSignupModalContext();
    const signInContext= useSigninModalContext();
    const openSignUpModal= ()=> {
        signUpContext.setOpen(true);
    };
    const openSignInModal= ()=> {
        signInContext.setOpen(true);
    };
    return <div className="flex gap-2">
        <ResponsiveButton
            label="Sign In"
            onClick={openSignInModal}
            icon={<ArrowRightEndOnRectangleIcon className="w-6 h-6" />}
            responsive={responsive}
            variant="tertiary"
        />
        <ResponsiveButton
            label="Sign Up"
            onClick={openSignUpModal}
            icon={<UserPlusIcon className="w-6 h-6" />}
            responsive={responsive}
        />
    </div>;
};