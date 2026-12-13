"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import AvatarButton from "@/app/components/ui/AvatarButton";
import useAuthContext from "@/app/context/useAuthContext";
import { redirect } from "next/navigation";

export default function DashboardHeader() {

    const authContext= useAuthContext();

    if (!authContext.user)
        redirect("/");

    return <ContainerWrapper additionalClsName="bg-white border-b border-black/10 @container">
        <div className="flex justify-between py-4">
            <div className="font-bold text-[1.2rem]">LCM</div>
            <AvatarButton
                title={
                    authContext.user.firstname && authContext.user.lastname
                    ? [authContext.user.firstname, authContext.user.lastname]
                    : [authContext.user.username]
                }
                subtitle={authContext.user.username}
            />
        </div>
    </ContainerWrapper>;
};