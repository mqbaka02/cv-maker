"use client";

import { memo } from "react";
import { PhoneInput } from "@/components/reui/phone-input";
import { Input, InputProps } from "@/untitledui/base/input/input";
import { TextArea } from "@/untitledui/base/textarea/textarea";
import { useField } from "@/app/context/useFormStore";
import { useValidationResultsContext } from "@/app/context/useValidationResults";
import LabelAndField from "./LabelAndField";

type BasicInfoKey = "firstname" | "lastname" | "jobTitle" | "country" | "city" | "county" | "zipcode" | "email";

/** Text input bound to one top-level key of the form store. */
export const TextInputField = memo(function TextInputField({ fieldKey, label, className, size = "sm" }: {
    fieldKey: BasicInfoKey;
    label: string;
    className?: string;
    size?: InputProps["size"];
}) {
    const { value, setValue } = useField(fieldKey);
    const { validationResults } = useValidationResultsContext();
    const result = validationResults[fieldKey];
    return <Input
        label={label}
        value={value}
        onChange={setValue}
        name={fieldKey}
        size={size}
        className={className}
        isInvalid={result?.valid === false}
        hint={result?.message || undefined}
    />;
});

/** Summary textarea bound to the `summary` key. */
export const SummaryField = memo(function SummaryField() {
    const { value, setValue } = useField("summary");
    const { validationResults } = useValidationResultsContext();
    const result = validationResults.summary;
    return <TextArea
        rows={5}
        value={value}
        onChange={setValue}
        label="Summary"
        placeholder="Describe yourself in a paragraph"
        isInvalid={result?.valid === false}
        hint={result?.message || undefined}
    />;
});

/** Phone input bound to one of the phone keys. */
export const PhoneField = memo(function PhoneField({ fieldKey, id, label }: {
    fieldKey: "number1" | "number2";
    id: string;
    label: string;
}) {
    const { value, setValue } = useField(fieldKey);
    return <LabelAndField label={label} identifier={id}>
        <PhoneInput
            value={value}
            onChange={setValue}
            id={id}
            name={id}
            variant="lg"
        />
    </LabelAndField>;
});
