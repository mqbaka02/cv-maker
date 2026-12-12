"use client";

import ContainerWrapper from "@/app/components/ContainerWrapper";
import { FileEyeIcon, HammerIcon, SaveIcon, TEXicon } from "@/app/components/icons";
import PdfComponent from "@/app/components/pdf/PdfComponent";
import BasicInfoForm from "@/app/components/subforms/BasicInfoForm";
import EducationForm from "@/app/components/subforms/EducationForm";
import ExperienceForm from "@/app/components/subforms/ExperienceForm";
import LangForm from "@/app/components/subforms/LangForm";
import OthersForm from "@/app/components/subforms/OthersForm";
import PortfolioForm from "@/app/components/subforms/PortfolioForm";
import ReferencesForm from "@/app/components/subforms/ReferencesForm";
import SkillsForm from "@/app/components/subforms/SkillsForm";
import { initialValues, TabLabel, tabs, TabType } from "@/app/components/Tabs";
import TabSwitcher from "@/app/components/tabs/TabSwitcher";
import AvatarButton from "@/app/components/ui/AvatarButton";
import useAuthContext from "@/app/context/useAuthContext";
import useFloatingPdfContext from "@/app/context/useFloatingPdfViewer";
import { PDFVersionProvider } from "@/app/context/usePdfVersionContext";
import { ValidationResultsProvider } from "@/app/context/useValidationResults";
import useValues from "@/app/hooks/useValues";
import { Tabs } from "@/untitledui/application/tabs/tabs";
import { Button } from "@/untitledui/base/buttons/button";
import { redirect } from "next/navigation";
import { useState } from "react";
import { Key } from "react-aria-components";

export default function MainComponent({ id }: { id: string }) {
    return <PDFVersionProvider>
        <ValidationResultsProvider>
            <div className="flex flex-col gap-0 row-start-1 col-start-1 overflow-hidden relative h-full">
                <EditorHeader />
                <ContainerWrapper additionalClsName="overflow-hidden h-full" innerClassName="overflow-hidden h-full">
                    <>MAIN: {id}</>
                    <TabAndForm />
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
        <div className="flex justify-between py-4 gap-4 @container">
            <div className="font-bold text-[1.2rem]">LCM</div>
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

const TabAndForm= ()=> {

    const [selectedTabKey, setSelectedTabKey]= useState<Key>("thing1");
        
    const { values, setter }= useValues(initialValues);

    return <div className="flex flex-col w-full h-full overflow-hidden">
        <div className="pb-4 shadow-md">
            <Tabs selectedKey={selectedTabKey} onSelectionChange={setSelectedTabKey} className={"overflow-parent grow-0"}>
                <Tabs.List type="button-border" items={tabs} className={"w-full overflow-x-auto overflow-indicator"}>
                    {
                        (tab)=> <Tabs.Item id={tab.id}>
                            {
                            ({isSelected})=> 
                                <TabLabel text={(tab as unknown as TabType).text} icon={(tab as unknown as TabType).icon} isActive={isSelected} />
                            }
                        </Tabs.Item>
                    }
                </Tabs.List>
            </Tabs>
        </div>
        <div className="h-full overflow-y-auto pb-8">
            <TabSwitcher
                activeKey={selectedTabKey}
                tabContents={[
                    {element: <BasicInfoForm values={values} setter={setter}/>, key:"thing1"},
                    {element: <SkillsForm values={values} setter={setter}/>, key:"thing3"},
                    {element: <ExperienceForm values={values} setter={setter}/>, key:"thing2"},
                    {element: <EducationForm values={values} setter={setter}/>, key:"thing4"},
                    {element: <LangForm values={values} setter={setter}/>, key:"thing5"},
                    {element: <PortfolioForm values={values} setter={setter}/>, key:"thing6"},
                    {element: <ReferencesForm values={values} setter={setter}/>, key:"thing7"},
                    {element: <OthersForm values={values} setter={setter}/>, key:"thing8"},
                ]}
            />
        </div>
    </div>;

};