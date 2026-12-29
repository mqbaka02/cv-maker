import "@/app/styles.css";
import { IdentificationIcon } from "@heroicons/react/24/outline";
import FormSegmentWrapper from "./FormSegmentWrapper";
import { formStyles } from "../ui/formStyles";
import TabTitle from "./TabTitle";
import { PhoneField, SummaryField, TextInputField } from "./BoundFields";
import { memo } from "react";

const BasicInfoForm = ()=> {
    return <div className={formStyles.section}>
        <TabTitle title="Basic Info" icon={<IdentificationIcon className="w-10 h-10" />} />
        <FormSegmentWrapper additionalClsName={formStyles.itemBody}>
            <div className={formStyles.fieldRow}>
                <TextInputField fieldKey="firstname" label="First name" />
                <TextInputField fieldKey="lastname" label="Last name" />
            </div>
            <div className={formStyles.fieldRow}>
                <TextInputField fieldKey="jobTitle" label="Job Title" />
            </div>
            <div className={formStyles.fieldRow}>
                <TextInputField fieldKey="country" label="Country" />
            </div>
            <div className={formStyles.fieldRow}>
                <TextInputField fieldKey="city" label="Current City" />
                <TextInputField fieldKey="county" label="County" />
                <TextInputField fieldKey="zipcode" label="Postal code" />
            </div>
            <div className={formStyles.fieldRow}>
                <TextInputField fieldKey="email" label="Email" className="flex-1/3" />
                <PhoneField fieldKey="number1" id="phone1" label="Primary Phone Number" />
                <PhoneField fieldKey="number2" id="phone2" label="Secondary Phone Number" />
            </div>
            <SummaryField />
        </FormSegmentWrapper>
    </div>;
};

export default memo(BasicInfoForm);
