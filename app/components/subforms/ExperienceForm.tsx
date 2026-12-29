import "@/app/styles.css";
import { SetterMap, singleExperienceType, valuesType } from "@/app/types/data";
import { Input } from "@/untitledui/base/input/input";
import ExtensibleFormArray from "./ExtensibleFormArray";
import { BriefcaseIcon } from "@heroicons/react/24/outline";
import { DatePicker } from "@/untitledui/application/date-picker/date-picker";
import LabelAndField from "./LabelAndField";
import { Checkbox } from "@/untitledui/base/checkbox/checkbox";
import { memo, useState } from "react";
import { DateValue, Key } from "react-aria-components";
import { parseDate } from "@internationalized/date";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import DeleteButton from "../ui/DeleteButton";
import AddButton from "../ui/AddButton";
import { formStyles } from "../ui/formStyles";



const ExperienceForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const addExperience= ()=> {
        setter["experiences"]((prev)=> [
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
    };

    const onIncludeChange= (v: boolean)=> {
        const newIncludedSections= values.includedSections;
        newIncludedSections.experience= v;
        setter["includedSections"](newIncludedSections);
    };

    return <ExtensibleFormArray
        addOne={addExperience}
        title="Experiences"
        SingleForm={SingleExperienceForm}
        values={values.experiences}
        addText="Add Experience"
        setter={setter}
        icon={<BriefcaseIcon className="w-10 h-10" />}
        optional={{
            setter: onIncludeChange,
            checkboxVakue: values.includedSections.experience
        }}
    />;
};

const SingleExperienceForm= memo(({value, setter}: {
    value: singleExperienceType,
    setter: SetterMap<valuesType>,
})=> {
    const {validationResults}= useValidationResultsContext();
    const deleteThisExperience= ()=> {
        setter["experiences"]((prev)=> prev.filter(s=> s.key!== value.key));
    };

    const expChangeGeneric= (v: string, prop: keyof singleExperienceType)=> {
        setter["experiences"]((prev)=> prev.map(exp=>
            exp.key===value.key?
            {...exp, [prop]: v}:
            exp
        ));
    };

    const onJobChange= (v: string)=> {
        expChangeGeneric(v, "positionName");
    };

    const onCompanyChange= (v: string)=> {
        expChangeGeneric(v, "companyName");
    };

    const onCityChange= (v: string)=> {
        setter["experiences"]((prev)=> prev.map(exp=>
            exp.key===value.key?
            {...exp, location: {...exp.location, city: v}}:
            exp
        ));
    };

    const onCountryChange= (v: string)=> {
        setter["experiences"]((prev)=> prev.map(exp=>
            exp.key===value.key?
            {...exp, location: {...exp.location, country: v}}:
            exp
        ));
    };

    const onIsCurrentChange= (v: boolean)=> {
        setter["experiences"]((prev)=> prev.map(exp=>
            exp.key===value.key?
            {...exp, isCurrent: v}
            :
            exp
        ));
    };

    const addDesc= ()=> {
        setter["experiences"]((prev)=> prev.map(exp=> {
            if (exp.key!== value.key) return exp;
            return {
                ...exp,
                descriptions: [
                    ...exp.descriptions,
                    {
                        key: String(Date.now()),
                        mission: "",
                    },
                ],
            };
        }));
    };

    const deleteDesc= (key: Key)=> {
        setter["experiences"]((prev)=> prev.map(exp=> {
            if (exp.key!== value.key) return exp;
            const descList= exp.descriptions.filter(desc=> desc.key!== key);
            return {...exp, descriptions: descList};
        }));
    };

    const onEditDesc= (v: string, key: Key)=> {
        setter["experiences"]((prev)=> prev.map(exp=> {
            if (exp.key!== value.key) return exp;
            const descList= exp.descriptions.map(desc=>
                desc.key=== key?
                {...desc, mission: v}
                : desc
            );
            return {...exp, descriptions: descList};
        }));
    };
    
    const [dates, setDates]= useState<{start: DateValue|null, end: DateValue|null}>({
        start: value.startDate? parseDate(value.startDate): null,
        end : value.endDate? parseDate(value.endDate): null
    });
    const onStartDateChange= (v: DateValue|null)=> {
        setDates((d)=> ({...d, start: v}));
        expChangeGeneric(v?.toString()|| "", "startDate");
    };
    const onEndDateChange= (v: DateValue|null)=> {
        setDates((d)=> ({...d, end: v}));
        expChangeGeneric(v?.toString()|| "", "endDate");
    };

    return <div className={formStyles.itemBody}>
        <div className={formStyles.itemHeader}>
            <Input
                label="Position or Job Title"
                value={value.positionName}
                placeholder="Job title"
                onChange={onJobChange}
                className={"min-w-0 grow w-full"}

                isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.positionName?.valid===false}
                hint={validationResults.experiences?.find(s=> s.key===value.key)?.positionName?.message || undefined}
            />
            <DeleteButton onClick={deleteThisExperience} />
        </div>
        <Input label="Company Name" value={value.companyName} placeholder="Company name" onChange={onCompanyChange} className={"grow w-full"}/>
        <div className={formStyles.fieldRow}>
            <Input
                label="City"
                value={value.location.city}
                placeholder="City"
                onChange={onCityChange}
                className={"grow w-full"}

                isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.location?.city?.valid===false}
                hint={validationResults.experiences?.find(s=> s.key===value.key)?.location?.city?.message || undefined}
            />
            <Input
                label="Country"
                value={value.location.country}
                placeholder="Country"
                onChange={onCountryChange}
                className={"grow w-full"}

                isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.location?.country?.valid===false}
                hint={validationResults.experiences?.find(s=> s.key===value.key)?.location?.country?.message || undefined}
            />
        </div>
        <div className={formStyles.actionRow}>
            <LabelAndField label="Start Date" identifier="startdate">
                <DatePicker
                    size="md"
                    className={"w-full"}
                    value={dates.start}
                    onChange={onStartDateChange}

                    isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.startDate?.valid===false}
                />
            </LabelAndField>
            <div className="flex h-10 w-full items-center">
                <Checkbox label="Current Position" isSelected={value.isCurrent} onChange={onIsCurrentChange} />
            </div>
        </div>
        {
            !value.isCurrent &&
            <LabelAndField label="End Date" identifier="enddate">
                <DatePicker
                    size="md"
                    className={"w-full"}
                    value={dates.end}
                    onChange={onEndDateChange}

                    isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.endDate?.valid===false}
                />
            </LabelAndField>
        }
        <LabelAndField label="Missions" identifier="missions" >
            <div className={formStyles.nestedList}>
                {
                    value.descriptions.map(desc=>
                        <div className={formStyles.fieldWithAction} key={desc.key}>
                            <Input
                                value={desc.mission}
                                onChange={(v: string)=> {onEditDesc(v, desc.key)}}
                                className={"grow w-full"}
                                placeholder="Add a description"

                                isInvalid={validationResults.experiences?.find(s=> s.key===value.key)?.descriptions.find(d=> d.key===desc.key)?.mission.valid===false}
                                hint={validationResults.experiences?.find(s=> s.key===value.key)?.descriptions.find(d=> d.key===desc.key)?.mission.valid || undefined}
                            />
                            <DeleteButton onClick={()=>{deleteDesc(desc.key)}} />
                        </div>
                    )
                }
                <AddButton variant="inline" onClick={addDesc}>Add Description</AddButton>
            </div>
        </LabelAndField>
    </div>;
});

export default memo(ExperienceForm);
