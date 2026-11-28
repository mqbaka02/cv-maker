import "@/app/styles.css";
import { SetterMap, singleExtraType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { TrophyIcon } from "@heroicons/react/24/outline";
import ExtensibleFormArray from "./ExtensibleFormArray";


const OthersForm = ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>}) => {

    const addItem= ()=> {
        const newExtras= [...values.extras];
        newExtras.push({
            key: String(Date.now()),
            description: "",
            title: "",
        });
        setter["extras"](newExtras);
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.extra= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addItem}
        title="Extras"
        SingleForm={SingleExtraForm}
        values={values.extras}
        addText="Add an Item"
        setter={setter}
        icon={<TrophyIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.extra,
        }}
    />;
};

const SingleExtraForm= ({value, currentValues, setter}: {
    value: singleExtraType,
    currentValues: singleExtraType[],
    setter: SetterMap<valuesType>
})=> {
    return null;
};

export default OthersForm;