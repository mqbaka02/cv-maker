"use client";

import "@/app/styles.css";
import { templateIdType } from "@/app/types/templates";
import { saveAndCompileRemote } from "@/latex_commands/save";
import { Tabs } from "@/untitledui/application/tabs/tabs";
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
import useValues from "../hooks/useValues";
import validateValues from "../validation/molecules";
import { FileEyeIcon, HammerIcon, SaveIcon } from "./icons";
import BasicInfoForm from "./subforms/BasicInfoForm";
import EducationForm from "./subforms/EducationForm";
import ExperienceForm from "./subforms/ExperienceForm";
import LangForm from "./subforms/LangForm";
import OthersForm from "./subforms/OthersForm";
import PortfolioForm from "./subforms/PortfolioForm";
import ReferencesForm from "./subforms/ReferencesForm";
import SkillsForm from "./subforms/SkillsForm";
import { initialValues, TabLabel, tabs, TabType } from "./Tabs";
import TabSwitcher from "./tabs/TabSwitcher";
import AppIcon from "./ui/AppIcon";
import CompileButton from "./ui/CompileButton";
import HeaderMenu from "./ui/HeaderMenu";
import ResponsiveButton from "./ui/ReponsiveButton";
import ThemeToggle from "./ui/ThemeToggle";


export default function MainForm() {

    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    
    const { values, setter }= useValues(initialValues, {useDraft: true, storageName:"TempData"});

    const {addNotification}= useNotifications();

    const {refreshPDF}= usePdfVersionContext();
    const [saving, setSaving]= useState(false);
    const [compiling, setCompiling]= useState(false);
    const [templateId, setTemplateId]= useState<templateIdType>("default");
    const saveValuesRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});
    const compileRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});

    const saveValues= async (nextTemplateId: templateIdType= templateId)=> {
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
    const {setOn}= useFloatingPdfContext();
    const displayDocument= ()=> {
        setOn(true);
    };

    return <div className="w-full flex gap-8 flex-col @container overflow-y-hidden relative h-full row-start-1 col-start-1">
        <SignupModalContextProvider>
        <SigninModalContextProvider>
            <div className="flex flex-col gap-6 bg-app-surface-30 backdrop-blur-sm z-[90] py-2 px-4 grow-0 shadow-sm">
                <div className="flex justify-between items-center">
                    <AppIcon />
                    <div className="flex gap-2 items-center ml-auto">
                        <div className="flex gap-2 items-center">
                            <CompileButton
                                label="Compile"
                                onClick={()=> compile()}
                                loading={compiling}
                                icon={<HammerIcon addCLSname="w-6 h-6" />}
                                templateId={templateId}
                                onTemplateSelect={changeTemplate}
                            />
                            <div className="@2xl:flex hidden gap-2 items-center">
                                <ResponsiveButton
                                    label="Save"
                                    onClick={()=> saveValues()}
                                    loading={saving}
                                    icon={<SaveIcon addCLSname="w-6 h-6"  />}
                                />
                            </div>
                            <HeaderMenu
                                label="Actions"
                                triggerCls="inline-flex @2xl:hidden"
                                loading={saving || compiling}
                                items={[
                                    { id: "save", label: "Save", icon: <SaveIcon addCLSname="h-5 w-5" />, variant: "primary", onSelect: ()=> saveValues() },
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
                
                <Tabs selectedKey={selectedTabKey} onSelectionChange={setSelectedTabKey} className={"overflow-parent grow-0"}>
                    <Tabs.List type="button-border" items={tabs} className={"w-full overflow-x-auto overflow-indicator"}>
                        {
                            (tab)=> <Tabs.Item id={tab.id}>
                                {
                                ({isSelected})=> 
                                    <TabLabel text={(tab as unknown as TabType).text} icon={(tab as unknown as TabType).icon} isActive={isSelected} />
                                }
                            </Tabs.Item>
                        }
                    </Tabs.List>
                </Tabs>
            </div>
            <div className="h-full overflow-y-auto pb-8">
                <TabSwitcher
                    activeKey={selectedTabKey}
                    tabContents={[
                        {element: <BasicInfoForm values={values} setter={setter}/>, key:"thing1"},
                        {element: <SkillsForm values={values} setter={setter}/>, key:"thing3"},
                        {element: <ExperienceForm values={values} setter={setter}/>, key:"thing2"},
                        {element: <EducationForm values={values} setter={setter}/>, key:"thing4"},
                        {element: <LangForm values={values} setter={setter}/>, key:"thing5"},
                        {element: <PortfolioForm values={values} setter={setter}/>, key:"thing6"},
                        {element: <ReferencesForm values={values} setter={setter}/>, key:"thing7"},
                        {element: <OthersForm values={values} setter={setter}/>, key:"thing8"},
                    ]}
                />
            </div>
        </SigninModalContextProvider>
        </SignupModalContextProvider>
    </div>;
};

const AccountButtons= ()=> {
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
        />
        <ResponsiveButton
            label="Sign Up"
            onClick={openSignUpModal}
            icon={<UserPlusIcon className="w-6 h-6" />}
        />
    </div>;
};