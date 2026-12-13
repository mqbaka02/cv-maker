"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import { FileEyeIcon, HammerIcon, SaveIcon } from "@/app/components/icons";
import PdfComponent from "@/app/components/pdf/PdfComponent";
import AvatarButton from "@/app/components/ui/AvatarButton";
import useAuthContext from "@/app/context/useAuthContext";
import useFloatingPdfContext from "@/app/context/useFloatingPdfViewer";
import { PDFVersionProvider } from "@/app/context/usePdfVersionContext";
import { ValidationResultsProvider } from "@/app/context/useValidationResults";
import { Button } from "@/untitledui/base/buttons/button";
import { redirect } from "next/navigation";
import TabAndForm from "./TabsAndForm";
import { ArrowLeftIcon, ChevronLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default function MainComponent({ id }: { id: string }) {
    return <PDFVersionProvider>
        <ValidationResultsProvider>
            <div className="flex flex-col gap-0 row-start-1 col-start-1 overflow-hidden relative h-full">
                <EditorHeader />
                <ContainerWrapper additionalClsName="overflow-hidden h-full" innerClassName="overflow-hidden h-full">
                    <>MAIN: {id}</>
                    <TabAndForm id={id} />
                </ContainerWrapper>
            </div>
            <PdfComponent path={`/api/resume`} />
        </ValidationResultsProvider>
    </PDFVersionProvider>;
};

const EditorHeader= ()=> {

    const authContext= useAuthContext();
    
    if (!authContext.user)
        redirect("/");

    const {setOn}= useFloatingPdfContext();
    const showDocument= ()=> {
        setOn(true);
    };

    return <ContainerWrapper additionalClsName="bg-white border-b border-black/10">
        <div className="flex items-center justify-between py-4 gap-4 @container">
            <Link href={"/dashboard"} className="">
                {/* <ChevronLeftIcon className="w-6 h-6" /> */}
                <ArrowLeftIcon className="w-6 h-6" />
            </Link>
            <div className="font-bold text-[1.2rem] leading-[100%]">LCM</div>
            <div className="ml-auto flex gap-2">
                <div className="lg:hidden block">
                    <Button iconLeading={<FileEyeIcon addCLSname="w-6 h-6" />} onClick={showDocument}>
                    </Button>
                </div>
                <div className="@xl:block hidden">
                    <Button iconLeading={<SaveIcon addCLSname="w-6 h-6" />}>
                        Save
                    </Button>
                </div>
                <div className="@xl:hidden block">
                    <Button iconLeading={<SaveIcon addCLSname="w-6 h-6" />}>
                    </Button>
                </div>
                <div className="@xl:block hidden">
                    <Button iconLeading={<HammerIcon addCLSname="w-6 h-6" />}>
                        Compile
                    </Button>
                </div>
                <div className="@xl:hidden block">
                    <Button iconLeading={<HammerIcon addCLSname="w-6 h-6" />}>
                    </Button>
                </div>
            </div>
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
