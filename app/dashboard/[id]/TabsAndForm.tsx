"use client";

import "@/app/styles.css";
import TabBar from "@/app/components/tabs/TabBar";
import { FORM_COMPONENTS } from "@/app/components/subforms/formTabs";
import { Id } from "@/convex/_generated/dataModel";
import { useState } from "react";
import { Key } from "react-aria-components";
import ResumeDataLoader from "./ResumeDataLoader";


const TabAndForm= ({id}: {id: Id<"resumes">})=> {

    const [selectedTabKey, setSelectedTabKey]= useState<Key>("thing1");
    const ActiveForm= FORM_COMPONENTS[String(selectedTabKey)];

    return <div className="flex flex-col w-full h-full overflow-hidden relative @container">
        <ResumeDataLoader id={id}>
            <div className="pb-4 shadow-md">
                <TabBar selectedKey={selectedTabKey} onSelectionChange={setSelectedTabKey} />
            </div>
            <div className="h-full overflow-y-auto pb-8">
                <div className="pb-8">
                    <div className="w-full tab-fade-in" key={String(selectedTabKey)}>
                        {ActiveForm && <ActiveForm />}
                    </div>
                </div>
            </div>
        </ResumeDataLoader>
    </div>;

};

export default TabAndForm;
