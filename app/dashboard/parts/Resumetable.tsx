"use client";

import Loader from "@/app/components/Loader";
import PopUpConfirm from "@/app/components/ui/PopUpConfirm";
import "@/app/styles.css";
import { resumeType } from "@/convex/types";
import { EmptyState } from "@/untitledui/application/empty-state/empty-state";
import { Button } from "@/untitledui/base/buttons/button";
import { ButtonUtility } from "@/untitledui/base/buttons/button-utility";
import { DocumentDuplicateIcon, DocumentPlusIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { Edit01, Trash01 } from "@untitledui/icons";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { useThreeModalContext } from "./Modals";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import useAuthContext from "@/app/context/useAuthContext";

type responseType= {
    id: string,
    name: string,
    data: resumeType,
    createdAt: string,
};

export const Table01DividerLine = () => {

    const [resumes, setResumes]= useState<responseType[]>([]);
    const [loading, setLoading]= useState<boolean>(true);
    const [reloader, setReloader]= useState<boolean>(false);
    useEffect(()=> {
        setLoading(true);
        fetch("/api/resumes/get")
        .then(r=> r.json())
        .then(obj=> {
            console.log("RESPONSE: ", obj);
            setResumes(obj.data);
            setLoading(false);
        })
        .catch((error)=>{
            console.log(error);
            setLoading(false);
        });
    }, [reloader]);

    const editResume= (id: string)=> {
        redirect(`/dashboard/${id}`);
    };

    const userContext= useAuthContext();

    const resumesData= useQuery(api.resumes.getResumesOfCurrentUser, {ownerId: userContext.user!.id});

    const {rename, duplicate, create}= useThreeModalContext();

    return (
        <div className="w-full @xl:overflow-x-visible @xl:overflow-y-visible overflow-x-auto">
        {
            !resumesData ?
            <Loader />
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
            <table aria-label="Team members" className="w-full lcm-table">
                <thead>
                    <tr>
                        <th className="text-left">Name</th>
                        <th className="text-left">Creation Date</th>
                        <th className="text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white">
                    {
                        resumesData.map(resume=>
                            <tr key={resume.id}>
                                <td className="truncate">
                                    <p className="text-md font-medium text-primary">{resume.name}</p>
                                </td>
                                <td>
                                    {resume.createdAt}
                                </td>
                                <td>
                                    <div className="flex justify-end gap-0.5">
                                        <ButtonUtility
                                            size="sm"
                                            color="tertiary"
                                            tooltip="Duplicate"
                                            icon={DocumentDuplicateIcon}
                                            onClick={()=> duplicate.setOpen(true)}
                                        />
                                        <ButtonUtility
                                            size="sm"
                                            color="tertiary"
                                            tooltip="Rename"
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
                                            icon={PencilSquareIcon}
                                            onClick={()=> editResume(resume.id)}
                                        />
                                        <PopUpConfirm
                                            command={async ()=> {await new Promise((resolve) => setTimeout(resolve, 5000)); return}}
                                            portalContainerId="resume-page-container"
                                            identifier={resume.id}
                                        >
                                            <ButtonUtility size="sm" color="tertiary" tooltip="Delete" icon={Trash01} className="text-red-500/70 hover:text-red-500/100" onClick={()=> console.log("ButtonClicked!")} />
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