import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import { InputTagsOuter } from "@/untitledui/base/input/input-tags-outer";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import { memo, useCallback } from "react";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import ExtensibleFormArray from "./ExtensibleFormArray";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";

const SkillsForm= memo(function SkillsForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("skillsets");
    const addSkillSet= useCallback(()=> {
        store.update("skillsets", (prev)=> [
            ...prev,
            {
                skills: [],
                skillsetName: "",
                key: String(Date.now()),
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addSkillSet}
        title="Skills"
        SingleForm={SingleSkillsetForm}
        itemKeys={itemKeys}
        addText="Add Skillset"
        icon={<WrenchScrewdriverIcon className="w-10 h-10" />}
        paragraph="In this section, incude all your skills. Group them by skillset (ex: Hard skills and soft skills, or you can be more specific when grouping your skills). you can add as many skillset as you want."
    />;
});

const SingleSkillsetForm= memo(function SingleSkillsetForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const skillsetName= useListItemField("skillsets", itemKey, (item)=> item.skillsetName);
    const skills= useListItemField("skillsets", itemKey, (item)=> item.skills);
    const {updateItem, deleteItem}= useListItemActions("skillsets", itemKey);
    const result= validationResults.skillsets?.find(s=> s.key===itemKey);

    const onSkillSetNameChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, skillsetName: v}));
    }, [updateItem]);
    const onSkillChange= useCallback((v: string[])=> {
        updateItem((item)=> ({...item, skills: v}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Skillset Name" value={skillsetName}
                placeholder="Enter skillset name"
                onChange={onSkillSetNameChange}
                className={"min-w-0 grow w-full"}

                isInvalid={result?.skillsetName?.valid===false}
                hint={result?.skillsetName?.message || undefined}
            />
            <DeleteButton onClick={deleteItem} />
        </div>
        <InputTagsOuter
            label="Skills"
            value={skills}
            onChange={onSkillChange}
            placeholder="Enter a skill"

            isInvalid={result?.skills?.valid===false}
            hint={result?.skills?.message || undefined}
        />
    </div>;
});

export default SkillsForm;
