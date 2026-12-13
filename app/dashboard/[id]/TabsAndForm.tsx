"use client";

import Loader from "@/app/components/Loader";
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
import useValues from "@/app/hooks/useValues";
import { resumeType } from "@/convex/types";
import { Tabs } from "@/untitledui/application/tabs/tabs";
import { useEffect, useState } from "react";
import { Key } from "react-aria-components";

type responseType= {
    success: boolean,
    data: {
        name: string,
        createdAt: number,
        data: resumeType,
    },
};

const TabAndForm= ({id}: {id: string})=> {

    const [selectedTabKey, setSelectedTabKey]= useState<Key>("thing1");
        
    const { values, setter, setValues }= useValues(initialValues);
    const [loading, setLoading]= useState<boolean>(true);

    useEffect(()=> {
        setLoading(true);
        fetch(`/api/resumes/${id}`)
        .then(response=> response.json())
        .then((obj: responseType)=> {
            console.log("RESPONSE: ", obj);
            setValues(obj.data.data);
        })
        .catch((error)=> {
            console.log(error);
        })
        .finally(()=>{
            setLoading(false);
        });
    }, []);
    

    return <div className="flex flex-col w-full h-full overflow-hidden relative">
        {loading && <div className="absolute top-0 left-0 right-0 bottom-0 z-[99] flex items-center justify-center text-center text-black/60">
            <div className="p-6 py-4 bg-white rounded-lg shadow-md flex flex-col gap-2 items-center justify-center">
                <div className="loader"></div>
                Loading saved data...
            </div>
        </div>}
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

export default TabAndForm;