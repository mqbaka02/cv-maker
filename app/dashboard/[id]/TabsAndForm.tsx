"use client";

import "@/app/styles.css";
import BasicInfoForm from "@/app/components/subforms/BasicInfoForm";
import EducationForm from "@/app/components/subforms/EducationForm";
import ExperienceForm from "@/app/components/subforms/ExperienceForm";
import LangForm from "@/app/components/subforms/LangForm";
import OthersForm from "@/app/components/subforms/OthersForm";
import PortfolioForm from "@/app/components/subforms/PortfolioForm";
import ReferencesForm from "@/app/components/subforms/ReferencesForm";
import SkillsForm from "@/app/components/subforms/SkillsForm";
import { TabLabel, tabs, TabType } from "@/app/components/Tabs";
import TabSwitcher from "@/app/components/tabs/TabSwitcher";
import { Id } from "@/convex/_generated/dataModel";
import { Tabs } from "@/untitledui/application/tabs/tabs";
import { useState } from "react";
import { Key } from "react-aria-components";
import ResumeDataLoader from "./ResumeDataLoader";


const TabAndForm= ({id}: {id: Id<"resumes">})=> {

    const [selectedTabKey, setSelectedTabKey]= useState<Key>("thing1");

    return <div className="flex flex-col w-full h-full overflow-hidden relative @container">
        <ResumeDataLoader id={id}>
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
                <div className="pb-8">
                    <TabSwitcher
                        activeKey={selectedTabKey}
                        tabContents={[
                            {element: <BasicInfoForm />, key:"thing1"},
                            {element: <SkillsForm />, key:"thing3"},
                            {element: <ExperienceForm />, key:"thing2"},
                            {element: <EducationForm />, key:"thing4"},
                            {element: <LangForm />, key:"thing5"},
                            {element: <PortfolioForm />, key:"thing6"},
                            {element: <ReferencesForm />, key:"thing7"},
                            {element: <OthersForm />, key:"thing8"},
                        ]}
                    />
                </div>
            </div>
        </ResumeDataLoader>
    </div>;

};

export default TabAndForm;
