import "@/app/styles.css";
import { SetterMap, singleSkillsetType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { InputTagsOuter } from "@/untitledui/base/input/input-tags-outer";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { memo } from "react";


const SkillsForm= ({values, setter}: {
    values: valuesType,
    setter: SetterMap<valuesType>
})=> {
    const addSkillSet= ()=> {
        setter["skillsets"]((prev)=> [
            ...prev,
            {
                skills: [],
                skillsetName: "",
                key: String(Date.now()),
            },
        ]);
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

const SingleSkillsetForm= memo(({value, setter}: {
    value: singleSkillsetType,
    setter: SetterMap<valuesType>,
})=> {
    const {validationResults}= useValidationResultsContext();
    const onSkillSetNameChange= (v: string)=> {
        setter["skillsets"]((prev)=> prev.map(s=>
            s.key===value.key ?
            {...s, skillsetName: v}
            : s
        ));
    };
    const onSkillChange= (v: string[])=> {
        setter["skillsets"]((prev)=> prev.map(s=>
            s.key===value.key ?
            {...s, skills: v}
            : s
        ));
    };
    const deleteThisSkillSet= ()=> {
        setter["skillsets"]((prev)=> prev.filter(s=> s.key!== value.key));
    };
    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Skillset Name" value={value.skillsetName}
                placeholder="Enter skillset name"
                onChange={onSkillSetNameChange}
                className={"min-w-0 grow w-full"}

                isInvalid={validationResults.skillsets?.find(s=> s.key===value.key)?.skillsetName?.valid===false}
                hint={validationResults.skillsets?.find(s=> s.key===value.key)?.skillsetName?.message || undefined}
            />
            <DeleteButton onClick={deleteThisSkillSet} />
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
});

export default memo(SkillsForm);
