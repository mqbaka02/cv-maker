import "@/app/styles.css";
import { Input } from "@/untitledui/base/input/input";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { BriefcaseIcon } from "@heroicons/react/24/outline";
import { DatePicker } from "@/untitledui/application/date-picker/date-picker";
import LabelAndField from "./LabelAndField";
import { Checkbox } from "@/untitledui/base/checkbox/checkbox";
import { memo, useCallback, useState } from "react";
import { DateValue } from "react-aria-components";
import { parseDate } from "@internationalized/date";
import { useFormStore } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import { sameKeys, useIncludedSection, useListKeys, useListItemActions, useListItemField } from "@/app/hooks/useListItem";
import DeleteButton from "../ui/DeleteButton";
import AddButton from "../ui/AddButton";
import { formStyles } from "../ui/formStyles";



const ExperienceForm= memo(function ExperienceForm() {
    const store= useFormStore();
    const itemKeys= useListKeys("experiences");
    const included= useIncludedSection("experience");

    const addExperience= useCallback(()=> {
        store.update("experiences", (prev)=> [
            ...prev,
            {
                companyName: "",
                descriptions: [],
                key: String(Date.now()),
                location: {city: "", country: ""},
                positionName: "",
                startDate: "",
                endDate: undefined,
                isCurrent: true,
            },
        ]);
    }, [store]);

    return <ExtensibleFormArray
        addOne={addExperience}
        title="Experiences"
        SingleForm={SingleExperienceForm}
        itemKeys={itemKeys}
        addText="Add Experience"
        icon={<BriefcaseIcon className="w-10 h-10" />}
        optional={{
            setter: included.setValue,
            checked: included.value
        }}
    />;
});

const SingleExperienceForm= memo(function SingleExperienceForm({itemKey}: {itemKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const positionName= useListItemField("experiences", itemKey, (item)=> item.positionName);
    const companyName= useListItemField("experiences", itemKey, (item)=> item.companyName);
    const city= useListItemField("experiences", itemKey, (item)=> item.location.city);
    const country= useListItemField("experiences", itemKey, (item)=> item.location.country);
    const isCurrent= useListItemField("experiences", itemKey, (item)=> item.isCurrent);
    const descriptionKeys= useListItemField(
        "experiences",
        itemKey,
        (item)=> item.descriptions.map((description)=> description.key),
        sameKeys,
    );
    const savedStartDate= useListItemField("experiences", itemKey, (item)=> item.startDate);
    const savedEndDate= useListItemField("experiences", itemKey, (item)=> item.endDate);
    const {updateItem, deleteItem}= useListItemActions("experiences", itemKey);
    const result= validationResults.experiences?.find(s=> s.key===itemKey);

    const onJobChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, positionName: v}));
    }, [updateItem]);

    const onCompanyChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, companyName: v}));
    }, [updateItem]);

    const onCityChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, location: {...item.location, city: v}}));
    }, [updateItem]);

    const onCountryChange= useCallback((v: string)=> {
        updateItem((item)=> ({...item, location: {...item.location, country: v}}));
    }, [updateItem]);

    const onIsCurrentChange= useCallback((v: boolean)=> {
        updateItem((item)=> ({...item, isCurrent: v}));
    }, [updateItem]);

    const addDesc= useCallback(()=> {
        updateItem((item)=> ({
            ...item,
            descriptions: [
                ...item.descriptions,
                {
                    key: String(Date.now()),
                    mission: "",
                },
            ],
        }));
    }, [updateItem]);

    const [dates, setDates]= useState<{start: DateValue|null, end: DateValue|null}>(()=> ({
        start: savedStartDate ? parseDate(savedStartDate): null,
        end: savedEndDate ? parseDate(savedEndDate): null,
    }));
    const onStartDateChange= useCallback((v: DateValue|null)=> {
        setDates((d)=> ({...d, start: v}));
        updateItem((item)=> ({...item, startDate: v?.toString()|| ""}));
    }, [updateItem]);
    const onEndDateChange= useCallback((v: DateValue|null)=> {
        setDates((d)=> ({...d, end: v}));
        updateItem((item)=> ({...item, endDate: v?.toString()|| ""}));
    }, [updateItem]);

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Position or Job Title"
                value={positionName}
                placeholder="Job title"
                onChange={onJobChange}
                className={"min-w-0 grow w-full"}

                isInvalid={result?.positionName?.valid===false}
                hint={result?.positionName?.message || undefined}
            />
            <DeleteButton onClick={deleteItem} />
        </div>
        <Input label="Company Name" value={companyName} placeholder="Company name" onChange={onCompanyChange} className={"grow w-full"}/>
        <div className={formStyles.fieldRow}>
            <Input
                label="City"
                value={city}
                placeholder="City"
                onChange={onCityChange}
                className={"grow w-full"}

                isInvalid={result?.location?.city?.valid===false}
                hint={result?.location?.city?.message || undefined}
            />
            <Input
                label="Country"
                value={country}
                placeholder="Country"
                onChange={onCountryChange}
                className={"grow w-full"}

                isInvalid={result?.location?.country?.valid===false}
                hint={result?.location?.country?.message || undefined}
            />
        </div>
        <div className={formStyles.actionRow}>
            <LabelAndField label="Start Date" identifier="startdate">
                <DatePicker
                    size="md"
                    className={"w-full"}
                    value={dates.start}
                    onChange={onStartDateChange}

                    isInvalid={result?.startDate?.valid===false}
                />
            </LabelAndField>
            <div className="flex h-10 w-full items-center">
                <Checkbox label="Current Position" isSelected={isCurrent} onChange={onIsCurrentChange} />
            </div>
        </div>
        {
            !isCurrent &&
            <LabelAndField label="End Date" identifier="enddate">
                <DatePicker
                    size="md"
                    className={"w-full"}
                    value={dates.end}
                    onChange={onEndDateChange}

                    isInvalid={result?.endDate?.valid===false}
                />
            </LabelAndField>
        }
        <LabelAndField label="Missions" identifier="missions" >
            <div className={formStyles.nestedList}>
                {
                    descriptionKeys.map((descKey)=>
                        <SingleExperienceDescription key={descKey} itemKey={itemKey} descKey={descKey} />
                    )
                }
                <AddButton variant="inline" onClick={addDesc}>Add Description</AddButton>
            </div>
        </LabelAndField>
    </div>;
});

const SingleExperienceDescription= memo(function SingleExperienceDescription({itemKey, descKey}: {itemKey: string, descKey: string}) {
    const {validationResults}= useValidationResultsContext();
    const mission= useListItemField("experiences", itemKey, (item)=>
        item.descriptions.find((description)=> description.key===descKey)?.mission ?? ""
    );
    const {updateItem}= useListItemActions("experiences", itemKey);
    const result= validationResults.experiences?.find(s=> s.key===itemKey)?.descriptions.find(d=> d.key===descKey);

    const onMissionChange= useCallback((v: string)=> {
        updateItem((item)=> ({
            ...item,
            descriptions: item.descriptions.map((description)=>
                description.key===descKey ? {...description, mission: v} : description
            ),
        }));
    }, [updateItem, descKey]);

    const onDelete= useCallback(()=> {
        updateItem((item)=> ({
            ...item,
            descriptions: item.descriptions.filter((description)=> description.key!==descKey),
        }));
    }, [updateItem, descKey]);

    return <div className={formStyles.fieldWithAction}>
        <Input
            value={mission}
            onChange={onMissionChange}
            className={"grow w-full"}
            placeholder="Add a description"

            isInvalid={result?.mission.valid===false}
            hint={result?.mission.message || undefined}
        />
        <DeleteButton onClick={onDelete} />
    </div>;
});

export default ExperienceForm;
