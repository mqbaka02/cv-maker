import { includedSectionsType, SetterMap } from "@/app/types/data";
import React from "react";
import { Key } from "react-aria-components";
import TabTitle from "./TabTitle";
import { Checkbox } from "@/untitledui/base/checkbox/checkbox";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import FormSegmentWrapper from "./FormSegmentWrapper";
import { formStyles } from "../ui/formStyles";
import AddButton from "../ui/AddButton";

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
    return <section className={formStyles.section}>
        <TabTitle title={title} icon={icon} />
        {
            !!optional &&
            <div className={formStyles.optionRow}>
                <Checkbox label="Include this section" onChange={optional.setter} isSelected={optional.checkboxVakue} />
            </div>
        }
        {
            paragraph&&
            <div className={formStyles.infoCallout}>
                <InformationCircleIcon className="size-5 shrink-0 text-[var(--color-fg-quaternary)]" />
                <p className="text-sm leading-relaxed">{paragraph}</p>
            </div>
        }
        <div className="flex flex-col gap-4">
            {
                values.map((s)=>
                    <React.Fragment key={s.key} >
                        <FormSegmentWrapper>
                            <SingleForm value={s} setter={setter} currentValues={values} />
                        </FormSegmentWrapper>
                    </React.Fragment>
                )
            }
            <AddButton onClick={addOne}>{addText}</AddButton>
        </div>
    </section>;
};

export default ExtensibleFormArray;
