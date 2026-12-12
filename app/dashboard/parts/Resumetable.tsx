"use client";

import Loader from "@/app/components/Loader";
import { resumeType } from "@/convex/types";
import { EmptyState } from "@/untitledui/application/empty-state/empty-state";
import { Table, TableCard } from "@/untitledui/application/table/table";
import { Button } from "@/untitledui/base/buttons/button";
import { ButtonUtility } from "@/untitledui/base/buttons/button-utility";
import { DocumentDuplicateIcon, DocumentPlusIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { Edit01, Trash01 } from "@untitledui/icons";
import { useEffect, useState } from "react";

type responseType= {
    id: string,
    name: string,
    data: resumeType,
    createdAt: string,
};

export const Table01DividerLine = () => {

    const [resumes, setResumes]= useState<responseType[]>([]);
    const [loading, setLoading]= useState<boolean>(true);
    useEffect(()=> {
        setLoading(true);
        fetch("api/resumes/get")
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
    }, []);

    return (
        loading ?
        <Loader />
        :
        resumes.length=== 0
        ?
        <EmptyState size="sm">
            <EmptyState.Content>
                <EmptyState.Title>You don't have any resumes yet</EmptyState.Title>
                <EmptyState.Description>
                    Your can create your first resume to get started.
                </EmptyState.Description>
            </EmptyState.Content>

            <EmptyState.Footer>
                <Button size="sm" iconLeading={DocumentPlusIcon}>
                    Create your First Resume
                </Button>
            </EmptyState.Footer>
        </EmptyState>
        :
        <TableCard.Root className="w-full">
            {/* <Table aria-label="Team members" selectionMode="none" sortDescriptor={sortDescriptor} onSortChange={setSortDescriptor}> */}
            <Table aria-label="Team members" selectionMode="none" >
                <Table.Header>
                    <Table.Head id="name" label="Name" isRowHeader className="w-full max-w-1/4" />
                    <Table.Head id="createdAt" label="Creation Date" className="md:hidden xl:table-cell" />
                    <Table.Head id="actions" label="Actions" className={"[&>div]:justify-end"} />
                </Table.Header>
                {
                    resumes &&
                    <Table.Body items={resumes}>
                        {(item) => (
                            <Table.Row id={item.name}>
                                <Table.Cell>
                                    <p className="text-md font-medium text-primary">{item.name}</p>
                                </Table.Cell>
                                <Table.Cell className="whitespace-nowrap md:hidden xl:table-cell">{item.createdAt}</Table.Cell>
                                <Table.Cell className="px-4">
                                    <div className="flex justify-end gap-0.5">
                                        <ButtonUtility size="sm" color="tertiary" tooltip="Duplicate" icon={DocumentDuplicateIcon} />
                                        <ButtonUtility size="sm" color="tertiary" tooltip="Rename" icon={Edit01} />
                                        <ButtonUtility size="sm" color="tertiary" tooltip="Edit" icon={PencilSquareIcon} />
                                        <ButtonUtility size="sm" color="tertiary" tooltip="Delete" icon={Trash01} />
                                    </div>
                                </Table.Cell>
                            </Table.Row>
                        )}
                    </Table.Body>
                }
            </Table>

            {/* <PaginationPageMinimalCenter page={1} total={10} className="px-4 py-3 md:px-6 md:pt-3 md:pb-4" /> */}
        </TableCard.Root>
    );
};