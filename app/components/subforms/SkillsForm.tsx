import "@/app/styles.css";
import { SetterMap, singleSkillsetType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { InputTagsOuter } from "@/untitledui/base/input/input-tags-outer";
import { TrashIcon } from "lucide-react";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import { useValidationResultsContext } from "@/app/context/useValidationResults";


const SkillsForm = ({values, setter}: {
    values: valuesType,
    setter: SetterMap<valuesType>
}) => {
    const addSkillSet= ()=> {
        const newSkillsets= [...values.skillsets];
        newSkillsets.push({
            skills: [],
            skillsetName: "",
            key: String(Date.now()),
        });
        setter["skillsets"](newSkillsets);
    };

    return <ExtensibleFormArray
        addOne={addSkillSet}
        title="Skills"
        SingleForm={SingleSkillsetForm}
        values={values.skillsets}
        addText="Add Skillset"
        setter={setter}
        icon={<WrenchScrewdriverIcon className="w-10 h-10" />}
        paragraph="In this section, incude all your skills. Group them by skillset (ex: Hard skills and soft skills, or you can be more specific when grouping your skills). you can add as many skillset as you want."
    />;
};

const SingleSkillsetForm= ({value, setter, currentValues}: {
    value: singleSkillsetType,
    setter: SetterMap<valuesType>,
    currentValues: singleSkillsetType[]
})=> {
    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    const onSkillSetNameChange= (v: string)=> {
        const newSkillsets= currentValues.map(s=>
            s.key===value.key ?
            {...s, skillsetName: v}
            : s
        );
        setter["skillsets"](newSkillsets);
        
        const newValidationResults= {...validationResults};
        newValidationResults.skillsets= newValidationResults.skillsets?.map(s=>
            s.key===value.key ?
            {...s, skillsetName: {valid: true, message: undefined}}
            : s
        );
        validationSetter(newValidationResults);
    };
    const onSkillChange= (v: string[])=> {
        const newSkillsets= currentValues.map(s=>
            s.key===value.key ?
            {...s, skills: v}
            : s
        );
        setter["skillsets"](newSkillsets);
        
        const newValidationResults= {...validationResults};
        newValidationResults.skillsets= newValidationResults.skillsets?.map(s=>
            s.key===value.key ?
            {...s, skills: {valid: true, message: undefined}}
            : s
        );
        validationSetter(newValidationResults);
    };
    const deleteThisSkillSet= ()=> {
        const newSkillsets= currentValues.filter(s=> s.key!== value.key);
        setter["skillsets"](newSkillsets);
        
        const newValidationResults= {...validationResults};
        newValidationResults.skillsets= newValidationResults.skillsets?.map(s=>
            s.key===value.key ?
            {...s, skillsetName: {valid: true, message: undefined}}
            : s
        );
        validationSetter(newValidationResults);
    };
    return <div className="flex flex-col gap-2">
        <div className="flex flex-row gap-2">
            <Input
                label="Skillset
                Name" value={value.skillsetName}
                placeholder="Enter skillset name"
                onChange={onSkillSetNameChange}
                className={"grow w-full"}

                isInvalid={validationResults.skillsets?.find(s=> s.key===value.key)?.skillsetName?.valid===false}
                hint={validationResults.skillsets?.find(s=> s.key===value.key)?.skillsetName?.message || undefined}
            />
            <button className="active:bg-white text-black bg-red-500 p-2 px-2 rounded-sm self-start cursor-pointer" onClick={deleteThisSkillSet}><TrashIcon className="w-5 h-5" /></button>
        </div>
        <InputTagsOuter
            label="Skills"
            value={value.skills}
            onChange={onSkillChange}
            placeholder="Enter a skill"

            isInvalid={validationResults.skillsets?.find(s=> s.key===value.key)?.skills?.valid===false}
            hint={validationResults.skillsets?.find(s=> s.key===value.key)?.skills?.message || undefined}
        />
    </div>;
};

export default SkillsForm;