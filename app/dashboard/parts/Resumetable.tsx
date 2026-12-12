"use client";

import { api } from "@/convex/_generated/api";
import { resumeType } from "@/convex/types";
import { PaginationPageMinimalCenter } from "@/untitledui/application/pagination/pagination";
import { Table, TableCard } from "@/untitledui/application/table/table";
import { ButtonUtility } from "@/untitledui/base/buttons/button-utility";
import { DocumentDuplicateIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { Edit01, Trash01 } from "@untitledui/icons";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { type SortDescriptor } from "react-aria-components";

type responseType= {
    id: string,
    name: string,
    data: resumeType,
    createdAt: string,
};

export const Table01DividerLine = () => {
    // const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    //     column: "status",
    //     direction: "ascending",
    // });

    // const sortedItems = useMemo(() => {
    //     return teamMembers.items.sort((a, b) => {
    //         const first = a[sortDescriptor.column as keyof typeof a];
    //         const second = b[sortDescriptor.column as keyof typeof b];

    //         // Compare numbers or booleans
    //         if ((typeof first === "number" && typeof second === "number") || (typeof first === "boolean" && typeof second === "boolean")) {
    //             return sortDescriptor.direction === "descending" ? second - first : first - second;
    //         }

    //         // Compare strings
    //         if (typeof first === "string" && typeof second === "string") {
    //             let cmp = first.localeCompare(second);
    //             if (sortDescriptor.direction === "descending") {
    //                 cmp *= -1;
    //             }
    //             return cmp;
    //         }

    //         return 0;
    //     });
    // }, [sortDescriptor]);

    const [resumes, setResumes]= useState<responseType[]>([]);
    useEffect(()=> {
        fetch("api/resumes/get")
        .then(r=> r.json())
        .then(obj=> {
            console.log("RESPONSE: ", obj);
            setResumes(obj.data);
        });
    }, []);

    return (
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

const teamMembers= {
    "items": [
        {
            "name": "Olivia Rhye",
            "username": "@olivia",
            "status": "active",
            "role": "Product Designer",
            "email": "olivia@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" },
                { "name": "Engineering", "color": "warning" },
                { "name": "Finance", "color": "orange" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/olivia-rhye?fm=webp&q=80&w=100"
        },
        {
            "name": "Phoenix Baker",
            "username": "@phoenix",
            "status": "active",
            "role": "Product Manager",
            "email": "phoenix@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" },
                { "name": "Engineering", "color": "warning" },
                { "name": "Finance", "color": "orange" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/phoenix-baker?fm=webp&q=80&w=100"
        },
        {
            "name": "Lana Steiner",
            "username": "@lana",
            "status": "active",
            "role": "Frontend Developer",
            "email": "lana@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/lana-steiner?fm=webp&q=80&w=100"
        },
        {
            "name": "Demi Wilkinson",
            "username": "@demi",
            "status": "active",
            "role": "Backend Developer",
            "email": "demi@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Support", "color": "success" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/demi-wilkinson?fm=webp&q=80&w=100"
        },
        {
            "name": "Candice Wu",
            "username": "@candice",
            "status": "active",
            "role": "Fullstack Developer",
            "email": "candice@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/candice-wu"
        },
        {
            "name": "Natali Craig",
            "username": "@natali",
            "status": "active",
            "role": "UX Designer",
            "email": "natali@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/natali-craig?fm=webp&q=80&w=100"
        },
        {
            "name": "Drew Cano",
            "username": "@drew",
            "status": "active",
            "role": "UX Copywriter",
            "email": "drew@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" },
                { "name": "Engineering", "color": "warning" },
                { "name": "Finance", "color": "orange" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/drew-cano"
        },
        {
            "name": "Orlando Diggs",
            "username": "@orlando",
            "status": "active",
            "role": "UI Designer",
            "email": "orlando@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" },
                { "name": "Engineering", "color": "warning" },
                { "name": "Finance", "color": "orange" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/orlando-diggs?fm=webp&q=80&w=100"
        },
        {
            "name": "Andi Lane",
            "username": "@andi",
            "status": "active",
            "role": "Product Manager",
            "email": "andi@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" },
                { "name": "Engineering", "color": "warning" },
                { "name": "Finance", "color": "orange" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/andi-lane?fm=webp&q=80&w=100"
        },
        {
            "name": "Kate Morrison",
            "username": "@kate",
            "status": "active",
            "role": "QA Engineer",
            "email": "kate@untitledui.com",
            "teams": [
                { "name": "Design", "color": "purple" },
                { "name": "Product", "color": "sky" },
                { "name": "Marketing", "color": "indigo" },
                { "name": "Sales", "color": "error" },
                { "name": "Support", "color": "success" }
            ],
            "avatarUrl": "https://www.untitledui.com/images/avatars/kate-morrison?fm=webp&q=80&w=100"
        }
    ],
    "total": 10
}