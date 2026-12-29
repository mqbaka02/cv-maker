import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import { UsersIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import LabelAndField from "./LabelAndField";
import { PhoneInput } from "@/components/reui/phone-input";
import { memo, useCallback } from "react";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useIncludedSection, useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";


const ReferencesForm= memo(function ReferencesForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("references");
    const included= useIncludedSection("references");

    const addReference= useCallback(()=> {
        store.update("references", (prev)=> [
            ...prev,
            {
                key: String(Date.now()),
                companyName: "",
                email: "",
                phoneNumber: "",
                referenceName: "",
                referenceTitle: "",
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addReference}
        title="References"
        SingleForm={SingleReferenceForm}
        itemKeys={itemKeys}
        addText="Add an Item"
        icon={<UsersIcon className="w-10 h-10" />}
        optional={{
            setter: included.setValue,
            checked: included.value
        }}
        paragraph="Here you can add all the people that you can use as references. They can be co-workers, hyerarchical superiors, upperclassmen... You can add as many as you want."
    />;
});


const SingleReferenceForm= memo(function SingleReferenceForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const referenceName= useListItemField("references", itemKey, (item)=> item.referenceName);
    const referenceTitle= useListItemField("references", itemKey, (item)=> item.referenceTitle ?? "");
    const companyName= useListItemField("references", itemKey, (item)=> item.companyName);
    const phoneNumber= useListItemField("references", itemKey, (item)=> item.phoneNumber);
    const email= useListItemField("references", itemKey, (item)=> item.email);
    const {updateItem, deleteItem}= useListItemActions("references", itemKey);
    const result= validationResults.references?.find(s=> s.key===itemKey);

    const onNameChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, referenceName: v}));
    }, [updateItem]);
    const onEmailChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, email: v}));
    }, [updateItem]);
    const onNumberChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, phoneNumber: v || ""}));
    }, [updateItem]);
    const onTitleChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, referenceTitle: v}));
    }, [updateItem]);
    const onCompanyChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, companyName: v}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Reference Name"
                value={referenceName}
                onChange={onNameChange}
                className="min-w-0 grow w-full"

                isInvalid={result?.referenceName?.valid===false}
                hint={result?.referenceName?.message || undefined}
            />
            <DeleteButton onClick={deleteItem} />
        </div>
        <div className={formStyles.fieldRow}>
            <Input
                label="Title"
                value={referenceTitle}
                placeholder="Mr/Mrs/Ms..."
                onChange={onTitleChange}
            />
            <Input
                label="Company"
                value={companyName}
                onChange={onCompanyChange}

                isInvalid={result?.companyName?.valid===false}
                hint={result?.companyName?.message || undefined}
            />
        </div>
        <div className={formStyles.fieldRow}>
            <LabelAndField identifier="ref-phone" label="Phone number">
                <PhoneInput
                    value={phoneNumber}
                    onChange={onNumberChange}
                    id="ref-phone"
                    name="ref-phone"
                    variant="lg"

                    className={`${result?.phoneNumber?.valid===false ? 'invalid-number': ''}`}
                />
            </LabelAndField>
            <Input
                label="Email adress"
                value={email}
                onChange={onEmailChange}

                isInvalid={result?.email?.valid===false}
                hint={result?.email?.message || undefined}
            />
        </div>
    </div>;
});

export default ReferencesForm;
