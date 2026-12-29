import "@/app/styles.css";
import { portfolioItemType, SetterMap, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import { FolderOpenIcon } from "lucide-react";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";
import { memo } from "react";


const PortfolioForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addItem= ()=> {
        setter["portfolio"]((prev)=> [
            ...prev,
            {
                portfolioType: "",
                portfolioLink: "",
                key: String(Date.now()),
            },
        ]);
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

const SinglePortfolioForm= memo(({value, setter}: {
    value: portfolioItemType,
    setter: SetterMap<valuesType>
})=> {
    const {validationResults}= useValidationResultsContext();
    
    const deleteThisItem= ()=> {
        setter["portfolio"]((prev)=> prev.filter(l=> l.key!== value.key));
    };
    const onTypeChange= (v: string)=> {
        setter["portfolio"]((prev)=> prev.map(v_=>
            v_.key=== value.key?
            {...v_, portfolioType: v}:
            v_
        ));
    };
    const onLinkChange= (v: string)=> {
        setter["portfolio"]((prev)=> prev.map(v_=>
            v_.key=== value.key?
            {...v_, portfolioLink: v}:
            v_
        ));
    };
    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Type"
                placeholder="Ex: Github, Linkedin..."
                value={value.portfolioType}
                onChange={onTypeChange}
                className="min-w-0 grow w-full"
            />
            <DeleteButton onClick={deleteThisItem} />
        </div>
        <Input
            label="Link"
            value={value.portfolioLink}
            onChange={onLinkChange}
                
            isInvalid={validationResults.portfolio?.find(s=> s.key===value.key)?.portfolioLink?.valid===false}
            hint={validationResults.portfolio?.find(s=> s.key===value.key)?.portfolioLink?.message || undefined}
        />
    </div>;
});

export default memo(PortfolioForm);
