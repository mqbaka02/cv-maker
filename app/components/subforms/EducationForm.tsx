import "@/app/styles.css";
import { SetterMap, singleEducationType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import ExtensibleFormArray from "./ExtensibleFormArray";
import LabelAndField from "./LabelAndField";
import { DatePicker } from "@/untitledui/application/date-picker/date-picker";
import { useState } from "react";
import { DateValue } from "react-aria-components";
import { AcademicCapIcon } from "@heroicons/react/24/outline";
import { parseDate } from "@internationalized/date";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { cx } from "@/utils/cx";


const EducationForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addEducation= ()=> {
        const newEducation= [...values.education];
        newEducation.push({
            key: String(Date.now()),
            date: "",
            degree: "",
            location: "",
            school: "",
        });
        setter["education"](newEducation);
    };

    return <ExtensibleFormArray
        addOne={addEducation}
        title="Education"
        SingleForm={SingleEducationForm}
        values={values.education}
        addText="Add Education"
        setter={setter}
        icon={<AcademicCapIcon className="w-10 h-10" />}
    />;
};

const SingleEducationForm= ({value, setter, currentValues}: {
    value: singleEducationType,
    setter: SetterMap<valuesType>,
    currentValues: singleEducationType[]
})=> {

    const {validationResults, setter: validationSetter}= useValidationResultsContext();

    const educChangeGeneric= (v: string, prop: keyof singleEducationType)=> {
        const newEduc= currentValues.map(exp=>
            exp.key===value.key?
            {...exp, [prop]: v}:
            exp
        );
        setter["education"](newEduc);
        
        const newValidationResults= {...validationResults};
        newValidationResults.education= newValidationResults.education?.map(s=>
            s.key===value.key ?
            {...s, [prop]: {valid: true, message: ""}}
            : s
        );
        validationSetter(newValidationResults);
    };
    const onShcoolChange= (v: string)=> {
        educChangeGeneric(v, "school");
    };
    const onDegreeChange= (v: string)=> {
        educChangeGeneric(v, "degree");
    };
    const onLocationChange= (v: string)=> {
        educChangeGeneric(v, "location");
    };

    const [date, setDate]= useState<DateValue|null>(value.date? parseDate(value.date): null);
    
    const onDateChange= (v: DateValue|null)=> {
        setDate(v);
        educChangeGeneric(v?.toString()|| "", "date");
    };

    const deleteThisEduc= ()=> {
        const newEduc= currentValues.filter(educ=>
            educ.key!== value.key
        );
        setter["education"](newEduc);
        
        const newValidationResults= {...validationResults};
        newValidationResults.education= newValidationResults.education?.filter(s=>
            s.key!==value.key
        );
        validationSetter(newValidationResults);
    };

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <div className={cx(formStyles.actionRow, formStyles.itemHeaderRow)}>
                <Input
                    label="Degree"
                    value={value.degree}
                    onChange={onDegreeChange}
                    className={"grow w-full"}

                    isInvalid={validationResults.education?.find(s=> s.key===value.key)?.degree?.valid===false}
                    hint={validationResults.education?.find(s=> s.key===value.key)?.degree?.message || undefined}
                />
                <LabelAndField label="Graduation Date" identifier="date" >
                    <DatePicker name="date" id="date" size="md" className="w-full" value={date} onChange={onDateChange} />
                </LabelAndField>
            </div>
            <DeleteButton onClick={deleteThisEduc} />
        </div>
        <div className={formStyles.fieldRow}>
            <Input
                label="School/Institution Name"
                value={value.school}
                onChange={onShcoolChange}
                className={"grow w-full"}

                isInvalid={validationResults.education?.find(s=> s.key===value.key)?.school?.valid===false}
                hint={validationResults.education?.find(s=> s.key===value.key)?.school?.message || undefined}
            />
            <Input
                label="Location"
                value={value.location}
                onChange={onLocationChange}
                className={"grow w-full"}

                isInvalid={validationResults.education?.find(s=> s.key===value.key)?.location?.valid===false}
                hint={validationResults.education?.find(s=> s.key===value.key)?.location?.message || undefined}
            />
        </div>
    </div>;
};

export default EducationForm;