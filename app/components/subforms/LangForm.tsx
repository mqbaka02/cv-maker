import "@/app/styles.css";
import { langType, SetterMap, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { GlobeEuropeAfricaIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { Select } from "@/untitledui/base/select/select";
import { Key } from "react-aria-components";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { cx } from "@/utils/cx";
import { memo } from "react";



const LangForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addLang= ()=> {
        setter["languages"]((prev)=> [
            ...prev,
            {
                lang: "",
                level: "beginner",
                key: String(Date.now()),
            },
        ]);
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.lang= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addLang}
        title="Languages"
        SingleForm={SingleLangForm}
        values={values.languages}
        addText="Add Language"
        setter={setter}
        icon={<GlobeEuropeAfricaIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.lang
        }}
    />;
};

const SingleLangForm= memo(({value, setter}: {
    value: langType,
    setter: SetterMap<valuesType>
})=> {
    const {validationResults}= useValidationResultsContext();

    const deleteThisLang= ()=> {
        setter["languages"]((prev)=> prev.filter(l=> l.key!== value.key));
    };

    const onLevelChange= (v: Key|null)=> {
        setter["languages"]((prev)=> prev.map(l=>
            l.key=== value.key?
            {...l, level: v as "beginner"| "intermediate"| "fluent"| "native/bilingual"}
            :
            l
        ));
    };
    const onLangChange= (v: string)=> {
        setter["languages"]((prev)=> prev.map(l=>
            l.key=== value.key?
            {...l, lang: v}
            :
            l
        ));
    };

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <div className={cx(formStyles.actionRow, formStyles.itemHeaderRow)}>
                <Input
                    label="Language"
                    placeholder="Ex: English, French, etc..."
                    value={value.lang}
                    onChange={onLangChange}
                    
                    isInvalid={validationResults.languages?.find(s=> s.key===value.key)?.lang?.valid===false}
                    hint={validationResults.languages?.find(s=> s.key===value.key)?.lang?.message || undefined}
                />
                <Select
                    label="Level"
                    items={[
                        {id: "beginner", label: "Beginner"},
                        {id: "intermediate", label: "Intermediate"},
                        {id: "fluent", label: "Fluent"},
                        {id: "native/bilingual", label: "Native/Bilingual"},
                    ]}
                    value={value.level}
                    onChange={onLevelChange}
                >
                    {(item)=> (
                        <Select.Item id={item.id}>
                            {item.label}
                        </Select.Item>
                    )}
                </Select>
            </div>
            <DeleteButton onClick={deleteThisLang} />
        </div>
    </div>;
});

export default memo(LangForm);
