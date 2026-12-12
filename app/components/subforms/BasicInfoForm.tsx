import "@/app/styles.css";
import { SetterMap, valuesType } from "@/app/types/data";
import { PhoneInput } from "@/components/reui/phone-input";
import { Input } from "@/untitledui/base/input/input";
import { TextArea } from "@/untitledui/base/textarea/textarea";
import TabTitle from "./TabTitle";
import LabelAndField from "./LabelAndField";
import { IdentificationIcon } from "@heroicons/react/24/outline";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import FormSegmentWrapper from "./FormSegmentWrapper";

type keysType= "firstname" | "lastname" | "jobTitle" | "country" | "city" | "county" | "zipcode" | "email" | "summary";

const BasicInfoForm= ({values, setter}: {values: valuesType, setter: SetterMap<valuesType>})=> {

    const {validationResults, setter: validationSetter}= useValidationResultsContext();

    const onChange= (key: keysType, value: string)=> {
        setter[key](value);
        const newValidationResults= {...validationResults};
        newValidationResults[key]= {valid: true, message: undefined};
        validationSetter(newValidationResults);
    }

    return <div className="flex flex-col gap-6 py-2 sm:px-4 px-2">
        <TabTitle title="Basic Info" icon={<IdentificationIcon className="w-10 h-10" />} />
        <FormSegmentWrapper additionalClsName="flex flex-col gap-6">
            <div className="flex flex-col @2xl:flex-row gap-1">
                <Input
                    label="First name"
                    value={values.firstname}
                    onChange={(value)=> onChange("firstname", value)}
                    name="firstname"
                    size="sm"

                    isInvalid={validationResults.firstname?.valid===false}
                    hint={validationResults.firstname?.message || undefined}
                />
                <Input
                    label="Last name"
                    value={values.lastname}
                    onChange={(value)=> onChange("lastname", value)}
                    name="lastname"
                    size="sm"

                    isInvalid={validationResults.lastname?.valid===false}
                    hint={validationResults.lastname?.message || undefined}
                />
            </div>
            <div className="flex flex-col @2xl:flex-row gap-1">
                <Input
                    label="Job Title"
                    value={values.jobTitle}
                    onChange={(value)=> onChange("jobTitle", value)}
                    name="jobTitle"
                    size="sm"

                    isInvalid={validationResults.jobTitle?.valid===false}
                    hint={validationResults.jobTitle?.message || undefined}
                />
            </div>
            <div className="flex flex-col @2xl:flex-row gap-1">
                <Input
                    label="Country"
                    value={values.country}
                    onChange={(value)=> onChange("country", value)}
                    name="country"
                    size="sm"
                    
                    isInvalid={validationResults.country?.valid===false}
                    hint={validationResults.country?.message || undefined}
                />
            </div>
            <div className="flex flex-col @2xl:flex-row gap-1">
                <Input
                    label="Current City"
                    value={values.city}
                    onChange={(value)=> onChange("city", value)}
                    name="city"
                    size="sm"
                    
                    isInvalid={validationResults.city?.valid===false}
                    hint={validationResults.city?.message || undefined}
                />
                <Input
                    label="County"
                    value={values.county}
                    onChange={(value)=> onChange("county", value)}
                    name="county"
                    size="sm"

                    isInvalid={validationResults.county?.valid===false}
                    hint={validationResults.county?.message || undefined}
                />
                <Input
                    label="Postal code"
                    value={values.zipcode}
                    onChange={(value)=> onChange("zipcode", value)}
                    name="zipcode"
                    size="sm"

                    isInvalid={validationResults.zipcode?.valid===false}
                    hint={validationResults.zipcode?.message || undefined}
                />
            </div>
            <div className="flex flex-col @2xl:flex-row gap-1 items-stretch">
                <Input
                    label="Email"
                    value={values.email}
                    onChange={(value)=> onChange("email", value)}
                    name="email"
                    className={"flex-1/3"}
                    size="sm"

                    isInvalid={validationResults.email?.valid===false}
                    hint={validationResults.email?.message || undefined}
                />
                <LabelAndField
                    label="Primary Phone Number"
                    identifier="phone1"
                >
                    <PhoneInput
                        value={values.number1}
                        onChange={setter["number1"]}
                        id="phone1"
                        name="phone1"
                        variant="lg"
                    />
                </LabelAndField>
                <LabelAndField
                    label="Secondary Phone Number"
                    identifier="phone2"
                >
                    <PhoneInput
                        value={values.number2}
                        onChange={setter["number2"]}
                        id="phone2"
                        name="phone2"
                        variant="lg"
                    />
                </LabelAndField>
            </div>
            <TextArea
                rows={5}
                value={values.summary}
                onChange={(value)=> onChange("summary", value)}
                label="Summary"
                placeholder="Describe yourself in a paragraph"
                isInvalid={validationResults.summary?.valid===false}
                hint={validationResults.summary?.message || undefined}
            />
        </FormSegmentWrapper>
    </div>;
};


export default BasicInfoForm;