import "@/app/styles.css";
import { SetterMap, singleReferenceType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { UsersIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";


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
    />;
};


const SingleReferenceForm= ({value, currentValues, setter}: {
    value: singleReferenceType,
    currentValues: singleReferenceType[],
    setter: SetterMap<valuesType>
})=> {
    return null;
};

export default ReferencesForm;