import { Button } from "@/untitledui/base/buttons/button";
import { DocumentPlusIcon } from "@heroicons/react/24/outline";
import { Metadata } from "next";
import ContainerWrapper from "../components/ContainerWrapper";
import DashboardHeader from "./parts/DashboardHeader";
import { Table01DividerLine } from "./parts/Resumetable";

export const metadata: Metadata= {
    title: "My Resumes",
    description: "Create and manage your resumes here."
};

export default function Page() {
    return <div className="flex flex-col gap-0 h-full overflow-hidden">
        <DashboardHeader />
        <ContainerWrapper additionalClsName="bg-[#fbf9fa] grow-1 self-stretch overflow-y-auto">
            <div className="flex flex-col gap-8 items-center py-12 @container" id="resume-page-container">
                <MainContentTitle />
                <Table01DividerLine />
            </div>
        </ContainerWrapper>
    </div>;
};

const MainContentTitle= ()=> {
    return <div className="flex items-end justify-between w-full">
        <div className="flex flex-col gap-0">
            <h1 className="font-semibold text-[2rem]">My Resumes</h1>
            <p className="text-black/40">
                Create and manage your resumes here.
            </p>
        </div>
        <Button
            iconLeading={<DocumentPlusIcon className="w-6 h-6" />}
        >
            New Resume
        </Button>
    </div>;
};