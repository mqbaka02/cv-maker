"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import AppIcon from "@/app/components/ui/AppIcon";
import AvatarButton from "@/app/components/ui/AvatarButton";
import ThemeToggle from "@/app/components/ui/ThemeToggle";
import useAuthContext from "@/app/context/useAuthContext";
import { redirect } from "next/navigation";

export default function DashboardHeader() {

    const authContext= useAuthContext();

    if (!authContext.user)
        redirect("/");

    return <ContainerWrapper additionalClsName="bg-app-surface border-b border-app-text-10 @container">
        <div className="flex justify-between items-center py-4">
            <AppIcon />
            <div className="flex items-center gap-3">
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