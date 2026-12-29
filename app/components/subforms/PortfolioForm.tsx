import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import { FolderOpenIcon } from "lucide-react";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { memo, useCallback } from "react";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { useIncludedSection, useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import { formStyles } from "../ui/formStyles";


const PortfolioForm= memo(function PortfolioForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("portfolio");
    const included= useIncludedSection("portfolio");
    const addItem= useCallback(()=> {
        store.update("portfolio", (prev)=> [
            ...prev,
            {
                portfolioType: "",
                portfolioLink: "",
                key: String(Date.now()),
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addItem}
        title="Portfolio and Links"
        SingleForm={SinglePortfolioForm}
        itemKeys={itemKeys}
        addText="Add an Item"
        icon={<FolderOpenIcon className="w-10 h-10" />}
        optional={{
            setter: included.setValue,
            checked: included.value
        }}
        paragraph="Include your social links and personal website(s) if there are some."
    />;
});

const SinglePortfolioForm= memo(function SinglePortfolioForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const portfolioType= useListItemField("portfolio", itemKey, (item)=> item.portfolioType);
    const portfolioLink= useListItemField("portfolio", itemKey, (item)=> item.portfolioLink);
    const {updateItem, deleteItem}= useListItemActions("portfolio", itemKey);
    const result= validationResults.portfolio?.find(s=> s.key===itemKey);

    const onTypeChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, portfolioType: v}));
    }, [updateItem]);
    const onLinkChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, portfolioLink: v}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Type"
                placeholder="Ex: Github, Linkedin..."
                value={portfolioType}
                onChange={onTypeChange}
                className="min-w-0 grow w-full"
            />
            <DeleteButton onClick={deleteItem} />
        </div>
        <Input
            label="Link"
            value={portfolioLink}
            onChange={onLinkChange}

            isInvalid={result?.portfolioLink?.valid===false}
            hint={result?.portfolioLink?.message || undefined}
        />
    </div>;
});

export default PortfolioForm;
