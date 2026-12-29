import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import { GlobeEuropeAfricaIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { Select } from "@/untitledui/base/select/select";
import { Key } from "react-aria-components";
import { memo, useCallback } from "react";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useIncludedSection, useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { cx } from "@/utils/cx";

const LEVEL_ITEMS= [
    {id: "beginner", label: "Beginner"},
    {id: "intermediate", label: "Intermediate"},
    {id: "fluent", label: "Fluent"},
    {id: "native/bilingual", label: "Native/Bilingual"},
];

const LangForm= memo(function LangForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("languages");
    const included= useIncludedSection("lang");
    const addLang= useCallback(()=> {
        store.update("languages", (prev)=> [
            ...prev,
            {
                lang: "",
                level: "beginner",
                key: String(Date.now()),
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addLang}
        title="Languages"
        SingleForm={SingleLangForm}
        itemKeys={itemKeys}
        addText="Add Language"
        icon={<GlobeEuropeAfricaIcon className="w-10 h-10" />}
        optional={{
            setter: included.setValue,
            checked: included.value
        }}
    />;
});

const SingleLangForm= memo(function SingleLangForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const lang= useListItemField("languages", itemKey, (item)=> item.lang);
    const level= useListItemField("languages", itemKey, (item)=> item.level);
    const {updateItem, deleteItem}= useListItemActions("languages", itemKey);
    const result= validationResults.languages?.find(s=> s.key===itemKey);

    const onLevelChange= useCallback((v: Key|null)=> {
        updateItem((item)=> ({...item, level: v as "beginner"| "intermediate"| "fluent"| "native/bilingual"}));
    }, [updateItem]);
    const onLangChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, lang: v}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <div className={cx(formStyles.actionRow, formStyles.itemHeaderRow)}>
                <Input
                    label="Language"
                    placeholder="Ex: English, French, etc..."
                    value={lang}
                    onChange={onLangChange}

                    isInvalid={result?.lang?.valid===false}
                    hint={result?.lang?.message || undefined}
                />
                <Select
                    label="Level"
                    items={LEVEL_ITEMS}
                    value={level}
                    onChange={onLevelChange}
                >
                    {(item)=> (
                        <Select.Item id={item.id}>
                            {item.label}
                        </Select.Item>
                    )}
                </Select>
            </div>
            <DeleteButton onClick={deleteItem} />
        </div>
    </div>;
});

export default LangForm;
