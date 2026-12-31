"use client";

import { ComponentLoader } from "@/app/components/Loader";
import PopUpConfirm from "@/app/components/ui/PopUpConfirm";
import "@/app/styles.css";
import { api } from "@/convex/_generated/api";
import { EmptyState } from "@/untitledui/application/empty-state/empty-state";
import { Button } from "@/untitledui/base/buttons/button";
import { ButtonUtility } from "@/untitledui/base/buttons/button-utility";
import { DocumentDuplicateIcon, DocumentPlusIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { Edit01, Trash01 } from "@untitledui/icons";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useThreeModalContext } from "./Modals";

export const Table01DividerLine = () => {

    const router= useRouter();

    const editResume= (id: string)=> {
        router.push(`/dashboard/${id}`);
    };

    const resumesData= useQuery(api.resumes.getResumesOfCurrentUser, {});

    const {rename, duplicate, create}= useThreeModalContext();

    const deleteResume= useMutation(api.resumes.deleteResume);

    return (
        <div className="w-full @xl:overflow-x-visible @xl:overflow-y-visible overflow-x-auto flex flex-col justify-start">
        {
            !resumesData ?
            <div className="py-8">
                <ComponentLoader />
            </div>
            :
            resumesData.length=== 0
            ?
            <EmptyState size="sm">
                <EmptyState.Content>
                    <EmptyState.Title>You don't have any resumes yet</EmptyState.Title>
                    <EmptyState.Description>
                        Your can create your first resume to get started.
                    </EmptyState.Description>
                </EmptyState.Content>

                <EmptyState.Footer>
                    <Button
                        size="sm"
                        iconLeading={DocumentPlusIcon}
                        onClick={()=> create.setOpen(true)}
                    >
                        Create your First Resume
                    </Button>
                </EmptyState.Footer>
            </EmptyState>
            :
            <table aria-label="Team members" className="w-full lcm-table sm:text-[1rem] text-[.8rem]">
                <thead>
                    <tr>
                        <th className="text-left">Name</th>
                        <th className="text-left">Creation Date</th>
                        <th className="text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-app-surface">
                    {
                        resumesData.map(resume=>
                            <tr key={resume.id}>
                                <td className="max-w-[10rem]">
                                    <p className="text-md font-medium text-primary truncate">{resume.name}</p>
                                </td>
                                <td className="truncate">
                                    {
                                    (new Date(resume.createdAt))
                                        .toLocaleDateString(
                                            undefined,
                                            {year: "numeric", month: "short", day: "numeric"}
                                        )
                                    }
                                </td>
                                <td>
                                    <div className="flex justify-end gap-0.5">
                                        <ButtonUtility
                                            size="sm"
                                            color="tertiary"
                                            tooltip="Duplicate"
                                            className="dark:text-neutral-400 dark:hover:text-neutral-100"
                                            icon={DocumentDuplicateIcon}
                                            onClick={()=> {
                                                duplicate.setName(resume.name);
                                                duplicate.setResumeId(resume.id);
                                                duplicate.setOpen(true);
                                            }}
                                        />
                                        <ButtonUtility
                                            size="sm"
                                            color="tertiary"
                                            tooltip="Rename"
                                            className="dark:text-neutral-400 dark:hover:text-neutral-100"
                                            icon={Edit01}
                                            onClick={()=> {
                                                rename.setOldname(resume.name);
                                                rename.setResumeId(resume.id);
                                                rename.setOpen(true);
                                            }}
                                        />
                                        <ButtonUtility
                                            size="sm"
                                            color="tertiary"
                                            tooltip="Edit"
                                            className="dark:text-neutral-400 dark:hover:text-neutral-100"
                                            icon={PencilSquareIcon}
                                            onClick={()=> editResume(resume.id)}
                                        />
                                        <PopUpConfirm
                                            command={async ()=> {
                                                await deleteResume({id: resume.id});
                                            }}
                                            portalContainerId="resume-page-container"
                                            identifier={resume.id}
                                        >
                                            <ButtonUtility size="sm" color="tertiary" tooltip="Delete" icon={Trash01} className="text-red-500/70 hover:text-red-500/100" />
                                        </PopUpConfirm>
                                    </div>
                                </td>
                            </tr>
                        )
                    }
                </tbody>
            </table>
        }
        </div>
    );
};