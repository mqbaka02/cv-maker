import "@/app/styles.css";
import { SetterMap, singleReferenceType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { UsersIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import LabelAndField from "./LabelAndField";
import { PhoneInput } from "@/components/reui/phone-input";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";


const ReferencesForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addReference= ()=> {
        const newReferences= [...values.references];
        newReferences.push({
            key: String(Date.now()),
            companyName: "",
            email: "",
            phoneNumber: "",
            referenceName: "",
            referenceTitle: "",
        });
        setter["references"](newReferences);
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.references= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addReference}
        title="References"
        SingleForm={SingleReferenceForm}
        values={values.references}
        addText="Add an Item"
        setter={setter}
        icon={<UsersIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.references
        }}
        paragraph="Here you can add all the people that you can use as references. They can be co-workers, hyerarchical superiors, upperclassmen... You can add as many as you want."
    />;
};


const SingleReferenceForm= ({value, currentValues, setter}: {
    value: singleReferenceType,
    currentValues: singleReferenceType[],
    setter: SetterMap<valuesType>
})=> {
    const {validationResults, setter: validationSetter}= useValidationResultsContext();
    
    const deleteThisItem= ()=> {
        const newValues= currentValues.filter(l=> l.key!== value.key);
        setter["references"](newValues);
        
        const newValidationResults= {...validationResults};
        newValidationResults.references= newValidationResults.references?.filter(s=>
            s.key!==value.key
        );
        validationSetter(newValidationResults);
    };
    const genericReferenceChange= (v: string, property: keyof singleReferenceType)=> {
        const newValues= currentValues.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, [property]: v}
            : c_v
        );
        setter["references"](newValues);
        
        const newValidationResults= {...validationResults};
        newValidationResults.references= newValidationResults.references?.map(s=>
            s.key===value.key ?
            {...s, [property]: {valid: true, message: ""}}
            : s
        );
        validationSetter(newValidationResults);
    };
    const onNameChange= (v: string)=> {
        genericReferenceChange(v, "referenceName");
    };
    const onEmailChange= (v: string)=> {
        genericReferenceChange(v, "email");
    };
    const onNumberChange= (v: string)=> {
        genericReferenceChange(v, "phoneNumber");
    };
    const onTitleChange= (v: string)=> {
        genericReferenceChange(v, "referenceTitle");
    };
    const onCompanyChange= (v: string)=> {
        genericReferenceChange(v, "companyName");
    };
    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Reference Name"
                value={value.referenceName}
                onChange={onNameChange}
                className="min-w-0 grow w-full"
                
                isInvalid={validationResults.references?.find(s=> s.key===value.key)?.referenceName?.valid===false}
                hint={validationResults.references?.find(s=> s.key===value.key)?.referenceName?.message || undefined}
            />
            <DeleteButton onClick={deleteThisItem} />
        </div>
        <div className={formStyles.fieldRow}>
            <Input
                label="Title"
                value={value.referenceTitle}
                placeholder="Mr/Mrs/Ms..."
                onChange={onTitleChange}
            />
            <Input
                label="Company"
                value={value.companyName}
                onChange={onCompanyChange}
                    
                isInvalid={validationResults.references?.find(s=> s.key===value.key)?.companyName?.valid===false}
                hint={validationResults.references?.find(s=> s.key===value.key)?.companyName?.message || undefined}
            />
        </div>
        <div className={formStyles.fieldRow}>
            <LabelAndField identifier="ref-phone" label="Phone number">
                <PhoneInput
                    value={value.phoneNumber}
                    onChange={onNumberChange}
                    id="ref-phone"
                    name="ref-phone"
                    variant="lg"

                    className={`${validationResults.references?.find(s=> s.key===value.key)?.phoneNumber?.valid===false ? 'invalid-number': ''}`}
                />
            </LabelAndField>
            <Input
                label="Email adress"
                value={value.email}
                onChange={onEmailChange}
                    
                isInvalid={validationResults.references?.find(s=> s.key===value.key)?.email?.valid===false}
                hint={validationResults.references?.find(s=> s.key===value.key)?.email?.message || undefined}
            />
        </div>
    </div>;
};

export default ReferencesForm;