import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import ExtensibleFormArray from "./ExtensibleFormArray";
import LabelAndField from "./LabelAndField";
import { DatePicker } from "@/untitledui/application/date-picker/date-picker";
import { memo, useCallback, useState } from "react";
import { DateValue } from "react-aria-components";
import { AcademicCapIcon } from "@heroicons/react/24/outline";
import { parseDate } from "@internationalized/date";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { cx } from "@/utils/cx";


const EducationForm= memo(function EducationForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("education");
    const addEducation= useCallback(()=> {
        store.update("education", (prev)=> [
            ...prev,
            {
                key: String(Date.now()),
                date: "",
                degree: "",
                location: "",
                school: "",
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addEducation}
        title="Education"
        SingleForm={SingleEducationForm}
        itemKeys={itemKeys}
        addText="Add Education"
        icon={<AcademicCapIcon className="w-10 h-10" />}
    />;
});

const SingleEducationForm= memo(function SingleEducationForm({itemKey}: {itemKey: string}) {

    const {validationResults}= useValidationResultsContext();
    const degree= useListItemField("education", itemKey, (item)=> item.degree);
    const school= useListItemField("education", itemKey, (item)=> item.school);
    const location= useListItemField("education", itemKey, (item)=> item.location);
    const {updateItem, deleteItem}= useListItemActions("education", itemKey);
    const result= validationResults.education?.find(s=> s.key===itemKey);

    const onShcoolChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, school: v}));
    }, [updateItem]);
    const onDegreeChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, degree: v}));
    }, [updateItem]);
    const onLocationChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, location: v}));
    }, [updateItem]);

    const savedDate= useListItemField("education", itemKey, (item)=> item.date);
    const [date, setDate]= useState<DateValue|null>(()=> savedDate ? parseDate(savedDate) : null);

    const onDateChange= useCallback((v: DateValue|null)=> {
        setDate(v);
        updateItem((item)=> ({...item, date: v?.toString()|| ""}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <div className={cx(formStyles.actionRow, formStyles.itemHeaderRow)}>
                <Input
                    label="Degree"
                    value={degree}
                    onChange={onDegreeChange}
                    className={"grow w-full"}

                    isInvalid={result?.degree?.valid===false}
                    hint={result?.degree?.message || undefined}
                />
                <LabelAndField label="Graduation Date" identifier="date" >
                    <DatePicker name="date" id="date" size="md" className="w-full" value={date} onChange={onDateChange} />
                </LabelAndField>
            </div>
            <DeleteButton onClick={deleteItem} />
        </div>
        <div className={formStyles.fieldRow}>
            <Input
                label="School/Institution Name"
                value={school}
                onChange={onShcoolChange}
                className={"grow w-full"}

                isInvalid={result?.school?.valid===false}
                hint={result?.school?.message || undefined}
            />
            <Input
                label="Location"
                value={location}
                onChange={onLocationChange}
                className={"grow w-full"}

                isInvalid={result?.location?.valid===false}
                hint={result?.location?.message || undefined}
            />
        </div>
    </div>;
});

export default EducationForm;
