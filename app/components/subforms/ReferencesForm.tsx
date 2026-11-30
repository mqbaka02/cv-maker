import "@/app/styles.css";
import { SetterMap, singleReferenceType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { TrashIcon, UsersIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";
import LabelAndField from "./LabelAndField";
import { PhoneInput } from "@/components/reui/phone-input";


const ReferencesForm = ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>}) => {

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
    const deleteThisItem= ()=> {
        const newValues= currentValues.filter(l=> l.key!== value.key);
        setter["references"](newValues);
    };
    const genericReferenceChange= (v: string, property: keyof singleReferenceType)=> {
        const newValues= currentValues.map(c_v=>
            c_v.key=== value.key
            ? {...c_v, [property]: v}
            : c_v
        );

        setter["references"](newValues);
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
    return <div className="flex flex-col gap-2">
        <div className="flex gap-2">
            <Input label="Reference Name" value={value.referenceName} onChange={onNameChange} />
            <button className="active:bg-white text-black bg-red-500 p-2 px-2 rounded-sm self-start cursor-pointer" onClick={deleteThisItem}><TrashIcon className="w-5 h-5" /></button>
        </div>
        <Input label="Title" value={value.referenceTitle} placeholder="Mr/Mrs/Ms..." onChange={onTitleChange} />
        <Input label="Company" value={value.companyName} onChange={onCompanyChange} />
        <LabelAndField identifier="ref-phone" label="Phone number">
            <PhoneInput
                value={value.phoneNumber}
                onChange={onNumberChange}
                id="ref-phone"
                name="ref-phone"
                variant="lg"
            />
        </LabelAndField>
        <Input label="Email adress" value={value.email} onChange={onEmailChange} />
    </div>;
};

export default ReferencesForm;