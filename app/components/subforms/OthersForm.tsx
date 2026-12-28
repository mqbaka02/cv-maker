import "@/app/styles.css";
import { SetterMap, singleExtraType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { TrashIcon, TrophyIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { useValidationResultsContext } from "@/app/context/useValidationResults";


const OthersForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addItem= ()=> {
        const newExtras= [...values.extras];
        newExtras.push({
            key: String(Date.now()),
            description: "",
            title: "",
        });
        setter["extras"](newExtras);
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

const SingleExtraForm= ({value, currentValues, setter}: {
    value: singleExtraType,
    currentValues: singleExtraType[],
    setter: SetterMap<valuesType>
})=> {
    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    const deleteThisItem= ()=> {
        const newValues= currentValues.filter(l=> l.key!== value.key);
        setter["extras"](newValues);
        
        const newValidationResults= {...validationResults};
        newValidationResults.extras= newValidationResults.extras?.filter(s=>
            s.key!==value.key
        );
        validationSetter(newValidationResults);
    };
    const onTitleChange= (v: string)=> {
        const newValues= currentValues.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, title: v}
            : c_v
        );
        setter["extras"](newValues);
    };
    const onDescChange= (v: string)=> {
        const newValues= currentValues.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, description: v}
            : c_v
        );
        setter["extras"](newValues);
        
        const newValidationResults= {...validationResults};
        newValidationResults.extras= newValidationResults.extras?.map(s=>
            s.key===value.key ?
            {...s, description: {valid: true, message: ""}}
            : s
        );
        validationSetter(newValidationResults);
    };
    return <div className="flex flex-col gap-2">
        <div className="flex gap-2">
            <Input label="Title" value={value.title} placeholder="Ex: Gold medal, First place, Event name..." onChange={onTitleChange} />
            <button className="active:bg-app-surface active:text-app-text text-app-danger-foreground bg-app-danger p-2 px-2 rounded-sm self-start cursor-pointer" onClick={deleteThisItem}><TrashIcon className="w-5 h-5" /></button>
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
};

export default OthersForm;