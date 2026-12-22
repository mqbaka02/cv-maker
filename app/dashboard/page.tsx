import { Metadata } from "next";
import ContainerWrapper from "../components/ContainerWrapper";
import { MainContentTitle } from "./MainContentTitle";
import DashboardHeader from "./parts/DashboardHeader";
import ModalProviders from "./parts/Modals";
import { Table01DividerLine } from "./parts/Resumetable";

export const metadata: Metadata= {
    title: "My Resumes",
    description: "Create and manage your resumes here."
};

export default function Page() {
    return <div className="flex flex-col gap-0 h-full overflow-hidden">
        <DashboardHeader />
        <ContainerWrapper additionalClsName="bg-app-background grow-1 self-stretch overflow-y-auto">
            <div className="flex flex-col gap-8 items-center py-12 @container" id="resume-page-container">
                <ModalProviders >
                    <MainContentTitle />
                    <Table01DividerLine />
                </ModalProviders>
            </div>
        </ContainerWrapper>
    </div>;
};
