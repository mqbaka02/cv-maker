"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import { FileEyeIcon, HammerIcon, SaveIcon, TEXicon } from "@/app/components/icons";
import AppIcon from "@/app/components/ui/AppIcon";
import AvatarButton from "@/app/components/ui/AvatarButton";
import CompileButton from "@/app/components/ui/CompileButton";
import HeaderMenu from "@/app/components/ui/HeaderMenu";
import ResponsiveButton from "@/app/components/ui/ReponsiveButton";
import ThemeToggle from "@/app/components/ui/ThemeToggle";
import useAuthContext from "@/app/context/useAuthContext";
import useFloatingPdfContext from "@/app/context/useFloatingPdfViewer";
import { useNotifications } from "@/app/context/useNotificationContext";
import { usePdfVersionContext } from "@/app/context/usePdfVersionContext";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { SetterMap, valuesType } from "@/app/types/data";
import { templateIdType } from "@/app/types/templates";
import validateValues from "@/app/validation/molecules";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { downloadLatexFiles } from "@/latex_commands/downloadLatex";
import { saveAndCompileRemote } from "@/latex_commands/save";
import { Button } from "@/untitledui/base/buttons/button";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { error } from "console";
import { useMutation } from "convex/react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

const EditorHeader= ({valuesBundle, resumeId}: {
    valuesBundle: {
        values: valuesType;
        setValues: Dispatch<SetStateAction<valuesType>>;
        setter: SetterMap<valuesType>;
    },
    resumeId: Id<"resumes">,
})=> {

    const authContext= useAuthContext();

    const {setOn}= useFloatingPdfContext();
    const showDocument= ()=> {
        setOn(true);
    };

    const handleBack= (e: ReactMouseEvent<HTMLAnchorElement>)=> {
        if (hasUnsavedChanges && !window.confirm("You have unsaved changes. Leave this page anyway?")) {
            e.preventDefault();
        }
    };

    const {addNotification}= useNotifications();

    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    const {refreshPDF}= usePdfVersionContext();
    const {values,}= valuesBundle;
    const [hasUnsavedChanges, setHasUnsavedChanges]= useState<boolean>(false);
    // const savedValuesRef= useRef<string>(JSON.stringify(values));
    const saveValuesRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});
    const compileRef= useRef<(nextTemplateId?: templateIdType)=> void>(()=> {});

    useEffect(()=> {
        // const current= JSON.stringify(values);
        // if (current !== savedValuesRef.current)
        if (!hasUnsavedChanges)
            setHasUnsavedChanges(true);
    }, [values]);

    useEffect(()=> {
        const handler= (e: BeforeUnloadEvent)=> {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue= "";
            }
        };
        window.addEventListener("beforeunload", handler);
        return ()=> window.removeEventListener("beforeunload", handler);
    }, [hasUnsavedChanges]);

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
    const [downloading, setDownloading]= useState<boolean>(false);
    const [saving, setSaving]= useState<boolean>(false);
    const [compiling, setCompiling]= useState<boolean>(false);
    const [templateId, setTemplateId]= useState<templateIdType>("default");
    const editResume= useMutation(api.resumes.editResume);

    if (!authContext.user)
        redirect("/");

    const saveValues= async (nextTemplateId: templateIdType= templateId)=> {
        setSaving(true);
        try {
            await editResume({
                id: resumeId,
                resumeData: values,
            }).then(()=> {
                addNotification({
                    message: "Changes have been saved to the database.",
                    title: "Saved",
                    type: "success",
                    duration: 2_000
                });
            }).catch((error: unknown)=> {
                addNotification({
                    message: String(error),
                    title: "Error",
                    type: "error",
                    duration: 2_000
                });
            });

            await saveAndCompileRemote(values, nextTemplateId)
            .then(()=> {
                addNotification({
                    title: "Saved",
                    message: "Your resume has been saved and compiled",
                    type: "success",
                    duration: 5_000,
                });
                // savedValuesRef.current = JSON.stringify(values);
                setHasUnsavedChanges(false);
            })
            .catch((error)=> {
                addNotification({
                    title: "Error",
                    message: String(error),
                    type: "error",
                    duration: 5_000,
                });
            })
            .finally(()=> {
                refreshPDF();
            });

            const validation_results= validateValues(values);
            validationSetter(validation_results);
            console.log("VALIDATION :", validation_results);

            if (!validation_results.allvalid) {
                addNotification({
                    title: "Some of the fields are invalid",
                    message: "Validation failed. Please check the form for errors.",
                    type: "error",
                    duration: 0,
                });
                return;
            }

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

    saveValuesRef.current= saveValues;
    compileRef.current= compile;

    const changeTemplate= (nextTemplateId: templateIdType)=> {
        setTemplateId(nextTemplateId);
        compile(nextTemplateId);
    };

    const downloadLatex= ()=> {
        setDownloading(true);
        downloadLatexFiles()
        .then((obj)=>{
            const url= window.URL.createObjectURL(obj);
            const link = document.createElement('a');
            
            link.href = url;
            link.download = 'project.tar.gz';
            document.body.appendChild(link);
            link.click();
            
            // Clean up memory
            link.remove();
            window.URL.revokeObjectURL(url);
            setDownloading(false);
        })
        .catch((error)=> {
            console.log(error);
            setDownloading(false);
        });
    };

    return <ContainerWrapper additionalClsName="bg-app-surface border-b border-app-text-10">
        <div className="flex items-center justify-between py-4 gap-4 @container">
            <Link href={"/dashboard"} onClick={handleBack} className="">
                <ArrowLeftIcon className="w-6 h-6" />
            </Link>
            <AppIcon />
            <div className="ml-auto flex gap-2 items-center">
                <div className="lg:hidden block">
                    <Button iconLeading={<FileEyeIcon addCLSname="w-6 h-6" />} onClick={showDocument}>
                    </Button>
                </div>
                <CompileButton
                    label="Compile"
                    onClick={()=> compile()}
                    loading={compiling}
                    icon={<HammerIcon addCLSname="w-6 h-6" />}
                    variant="primary"
                    templateId={templateId}
                    onTemplateSelect={changeTemplate}
                />
                <div className="@3xl:flex hidden gap-2 items-center">
                    <ResponsiveButton
                        label={hasUnsavedChanges ? "Save *" : "Save"}
                        onClick={()=> saveValues()}
                        loading={saving}
                        icon={<SaveIcon addCLSname="w-6 h-6"  />}
                        variant="tertiary"
                    />
                    <ResponsiveButton
                        label="Get LaTeX files"
                        onClick={()=> downloadLatex()}
                        loading={downloading}
                        icon={<TEXicon addCLSname="w-6 h-6"  />}
                        variant="tertiary"
                    />
                </div>
                <HeaderMenu
                    label="Actions"
                    triggerCls="inline-flex @3xl:hidden"
                    loading={saving || downloading}
                    items={[
                        { id: "save", label: hasUnsavedChanges ? "Save *" : "Save", icon: <SaveIcon addCLSname="h-5 w-5" />, variant: "tertiary", onSelect: ()=> saveValues() },
                        { id: "download-latex", label: "Download Latex files", icon: <TEXicon addCLSname="h-5 w-5" />, variant: "tertiary", onSelect: ()=> downloadLatex() },
                    ]}
                >
                    <ThemeToggle />
                    <AvatarButton
                        title={
                            authContext.user.firstname && authContext.user.lastname
                            ? [authContext.user.firstname, authContext.user.lastname]
                            : [authContext.user.username]
                        }
                        subtitle={authContext.user.username}
                    />
                </HeaderMenu>
            </div>
            <div className="@3xl:flex hidden items-center gap-2">
                <ThemeToggle />
                <AvatarButton
                    title={
                        authContext.user.firstname && authContext.user.lastname
                        ? [authContext.user.firstname, authContext.user.lastname]
                        : [authContext.user.username]
                    }
                    subtitle={authContext.user.username}
                />
            </div>
        </div>
    </ContainerWrapper>;
};

export default EditorHeader;
