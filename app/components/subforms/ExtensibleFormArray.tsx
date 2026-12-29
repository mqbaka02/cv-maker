import React from "react";
import TabTitle from "./TabTitle";
import { Checkbox } from "@/untitledui/base/checkbox/checkbox";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import FormSegmentWrapper from "./FormSegmentWrapper";
import { formStyles } from "../ui/formStyles";
import AddButton from "../ui/AddButton";

function ExtensibleFormArray({addOne, title, SingleForm, itemKeys, addText, icon, optional, paragraph}: {
    addOne: ()=> void,
    title: string,
    SingleForm: React.ComponentType<{itemKey: string}>,
    itemKeys: string[],
    addText: string,
    icon: React.ReactNode,
    optional?: {
        setter: (v: boolean)=> void,
        checked: boolean,
    },
    paragraph?: string,
}) {
    return <section className={formStyles.section}>
        <TabTitle title={title} icon={icon} />
        {
            !!optional &&
            <div className={formStyles.optionRow}>
                <Checkbox label="Include this section" onChange={optional.setter} isSelected={optional.checked} />
            </div>
        }
        {
            paragraph&&
            <div className={formStyles.infoCallout}>
                <InformationCircleIcon className="size-5 shrink-0 text-app-text-60" />
                <p className="text-sm leading-relaxed">{paragraph}</p>
            </div>
        }
        <div className="flex flex-col gap-4">
            {
                itemKeys.map((itemKey)=>
                    <React.Fragment key={itemKey} >
                        <FormSegmentWrapper>
                            <SingleForm itemKey={itemKey} />
                        </FormSegmentWrapper>
                    </React.Fragment>
                )
            }
            <AddButton onClick={addOne}>{addText}</AddButton>
        </div>
    </section>;
};

export default React.memo(ExtensibleFormArray);
