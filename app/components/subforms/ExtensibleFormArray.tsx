import { includedSectionsType, SetterMap } from "@/app/types/data";
import React from "react";
import { Key } from "react-aria-components";
import TabTitle from "./TabTitle";
import { Checkbox } from "@/untitledui/base/checkbox/checkbox";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import FormSegmentWrapper from "./FormSegmentWrapper";

function ExtensibleFormArray<T extends {key: Key}, S> ({addOne, title, SingleForm, values, addText, setter, icon, optional, paragraph}: {
    addOne: ()=> void,
    title: string,
    SingleForm: React.FC<{setter: SetterMap<S>, value: T, currentValues: T[]}>,
    values: T[],
    addText: string,
    setter: SetterMap<S>,
    icon: React.ReactNode,
    optional?: {
        setter: (v: boolean)=> void,
        checkboxVakue: boolean,
    },
    paragraph?: string,
}) {
    return <div className="flex flex-col gap-6 py-2 sm:px-4 px-2">
        <TabTitle title={title} icon={icon} />
        {!!optional && <Checkbox label="Include this section" onChange={optional.setter} isSelected={optional.checkboxVakue} />}
        {
            paragraph&&
            <div className="flex gap-1 items-start text-app-text-55">
                <InformationCircleIcon className="w-6 h-6 shrink-0" />
                <p className="">{paragraph}</p>
            </div>
        }
        <div className="flex flex-col gap-4">
            {
                values.map((s, i)=>
                    <React.Fragment key={s.key} >
                        {/* {i> 0 && <hr />} */}
                        <FormSegmentWrapper>
                            <SingleForm value={s} setter={setter} currentValues={values} />
                        </FormSegmentWrapper>
                    </React.Fragment>
                )
            }
            <button className="bg-app-button text-app-button-text active:bg-app-danger p-1 px-2 rounded-sm" onClick={addOne}>+ {addText}</button>
        </div>
    </div>;
};

export default ExtensibleFormArray;