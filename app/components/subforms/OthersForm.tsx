import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import { TrophyIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { memo, useCallback } from "react";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useIncludedSection, useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";


const OthersForm= memo(function OthersForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("extras");
    const included= useIncludedSection("extra");

    const addItem= useCallback(()=> {
        store.update("extras", (prev)=> [
            ...prev,
            {
                key: String(Date.now()),
                description: "",
                title: "",
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addItem}
        title="Extras"
        SingleForm={SingleExtraForm}
        itemKeys={itemKeys}
        addText="Add an Item"
        icon={<TrophyIcon className="w-10 h-10" />}
        optional={{
            setter: included.setValue,
            checked: included.value,
        }}
        paragraph="This is the part where you can add everything that didn't fit in all the other sections. Add any accomplishment that you are proud of, any extra-curricular activity that you practice, other things that you are good at. Basically anything that makes you stand up as an individual."
    />;
});

const SingleExtraForm= memo(function SingleExtraForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const title= useListItemField("extras", itemKey, (item)=> item.title ?? "");
    const description= useListItemField("extras", itemKey, (item)=> item.description);
    const {updateItem, deleteItem}= useListItemActions("extras", itemKey);
    const result= validationResults.extras?.find(s=> s.key===itemKey);

    const onTitleChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, title: v}));
    }, [updateItem]);
    const onDescChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, description: v}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input label="Title" value={title} placeholder="Ex: Gold medal, First place, Event name..." onChange={onTitleChange} className="min-w-0 grow w-full" />
            <DeleteButton onClick={deleteItem} />
        </div>
        <Input
            label="Achievement Description"
            value={description}
            placeholder="Ex: Got first place at banana eating contest..."
            onChange={onDescChange}

            isInvalid={result?.description?.valid===false}
            hint={result?.description?.message || undefined}
        />
    </div>;
});

export default OthersForm;
