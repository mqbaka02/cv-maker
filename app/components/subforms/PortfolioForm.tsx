import "@/app/styles.css";
import { langType, portfolioItemType, SetterMap, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { FolderOpenIcon } from "lucide-react";
import ExtensibleFormArray from "./ExtensibleFormArray";


const PortfolioForm = ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>}) => {

    const addItem= ()=> {
        const newPortfolio= [...values.portfolio];
        newPortfolio.push({
            portfolioType: "",
            portfolioLink: "",
            key: String(Date.now()),
        });
        setter["portfolio"](newPortfolio);
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.portfolio= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addItem}
        title="Portfolio and Links"
        SingleForm={SinglePortfolioForm}
        values={values.portfolio}
        addText="Add an Item"
        setter={setter}
        icon={<FolderOpenIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.portfolio
        }}
        paragraph="Include your social links and personal website(s) if there are some."
    />;
};

const SinglePortfolioForm= ({value, currentValues, setter}: {
    value: portfolioItemType,
    currentValues: portfolioItemType[],
    setter: SetterMap<valuesType>
})=> {
    const onTypeChange= (v: string)=> {
        const newValues= currentValues.map(v_=>
            v_.key=== value.key?
            {...v_, portfolioType: v}:
            v_
        );
        setter["portfolio"](newValues);
    };
    const onLinkChange= (v: string)=> {
        const newValues= currentValues.map(v_=>
            v_.key=== value.key?
            {...v_, portfolioLink: v}:
            v_
        );
        setter["portfolio"](newValues);
    };
    return <div className="flex flex-col gap-2">
        <Input label="Type" placeholder="Ex: Github, Linkedin..." value={value.portfolioType} onChange={onTypeChange} />
        <Input label="Link" value={value.portfolioLink} onChange={onLinkChange} />
    </div>;
};

export default PortfolioForm;