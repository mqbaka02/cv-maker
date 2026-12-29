import "@/app/styles.css";
import { SetterMap, singleExtraType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { TrophyIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { memo } from "react";


const OthersForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addItem= ()=> {
        setter["extras"]((prev)=> [
            ...prev,
            {
                key: String(Date.now()),
                description: "",
                title: "",
            },
        ]);
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.extra= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addItem}
        title="Extras"
        SingleForm={SingleExtraForm}
        values={values.extras}
        addText="Add an Item"
        setter={setter}
        icon={<TrophyIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.extra,
        }}
        paragraph="This is the part where you can add everything that didn't fit in all the other sections. Add any accomplishment that you are proud of, any extra-curricular activity that you practice, other things that you are good at. Basically anything that makes you stand up as an individual."
    />;
};

const SingleExtraForm= memo(({value, setter}: {
    value: singleExtraType,
    setter: SetterMap<valuesType>
})=> {
    const {validationResults}= useValidationResultsContext();
    const deleteThisItem= ()=> {
        setter["extras"]((prev)=> prev.filter(l=> l.key!== value.key));
    };
    const onTitleChange= (v: string)=> {
        setter["extras"]((prev)=> prev.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, title: v}
            : c_v
        ));
    };
    const onDescChange= (v: string)=> {
        setter["extras"]((prev)=> prev.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, description: v}
            : c_v
        ));
    };
    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input label="Title" value={value.title} placeholder="Ex: Gold medal, First place, Event name..." onChange={onTitleChange} className="min-w-0 grow w-full" />
            <DeleteButton onClick={deleteThisItem} />
        </div>
        <Input
            label="Achievement Description"
            value={value.description}
            placeholder="Ex: Got first place at banana eating contest..."
            onChange={onDescChange}
                
            isInvalid={validationResults.extras?.find(s=> s.key===value.key)?.description?.valid===false}
            hint={validationResults.extras?.find(s=> s.key===value.key)?.description?.message || undefined}
        />
    </div>;
});

export default memo(OthersForm);
