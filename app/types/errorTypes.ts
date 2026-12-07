type validationResultType= {message?: string, valid: boolean};

type infoTypeValidationResult= {
    firstname?: validationResultType;
    lastname?: validationResultType;
    jobTitle?: validationResultType;
    country?: validationResultType;
    city?: validationResultType;
    county?: validationResultType;
    zipcode?: validationResultType;
    number1?: validationResultType;
    number2?: validationResultType;
    email?: validationResultType;
};

type summaryTypeValidationResult= {
    summary?: validationResultType;
};

type singleSkillsetTypeValidationResult= {
    key: string;
    skillsetName: validationResultType;
    skills: validationResultType;
};

type skillsTypeValidationResult= {
    skillsets?: singleSkillsetTypeValidationResult[];
};

type singleExperienceTypeValidationResult= {
    key: string;
    positionName: validationResultType;
    companyName: validationResultType;
    location: {
        city: validationResultType;
        country: validationResultType;
    };
    startDate: validationResultType;
    endDate?: validationResultType;
    descriptions: {key: string, mission: validationResultType}[];
    isCurrent: validationResultType;
};

type experienceTypeValidationResult= {
    experiences?: singleExperienceTypeValidationResult[];
};

type singleEducationTypeValidationResult= {
    key: string;
    degree: validationResultType;
    school: validationResultType;
    location: validationResultType;
    date: validationResultType;
};

type educationTypeValidationResult= {
    education?: singleEducationTypeValidationResult[];
};

type langValidationResultType= {
    key: string;
    lang: validationResultType;
};

type languagesValidationResultType= {
    languages?: langValidationResultType[];
};

type portfollioItemValidationResultType= {
    key: string;
    portfolioType: validationResultType;
    portfolioLink: validationResultType;
};

type portfolioValidationResultType= {
    portfolio?: portfollioItemValidationResultType[];
};

type singleReferenceValidationResultType= {
    key: string,
    companyName: validationResultType,
    referenceName: validationResultType,
    referenceTitle?: validationResultType,
    phoneNumber: validationResultType,
    email: validationResultType,
};

type referencesValidationResultType= {
    references?: singleReferenceValidationResultType[];
};

type singleExtraValidationResultType= {
    key: string;
    title: validationResultType;
    description: validationResultType;
};

type extrasValidationResultType= {
    extras?: singleExtraValidationResultType[];
};

type valuesValidationResultType= 
infoTypeValidationResult
& summaryTypeValidationResult
& skillsTypeValidationResult
& experienceTypeValidationResult
& educationTypeValidationResult
& languagesValidationResultType
& portfolioValidationResultType
& referencesValidationResultType
& extrasValidationResultType
& {
    allvalid: boolean;
};

export type {
    valuesValidationResultType,
    infoTypeValidationResult,
    summaryTypeValidationResult,
    skillsTypeValidationResult,
    experienceTypeValidationResult,
    educationTypeValidationResult,
    languagesValidationResultType,
    portfolioValidationResultType,
    referencesValidationResultType,
    extrasValidationResultType,
    validationResultType,
    singleSkillsetTypeValidationResult,
    singleExperienceTypeValidationResult,
    singleEducationTypeValidationResult,
    langValidationResultType,
    portfollioItemValidationResultType,
    singleReferenceValidationResultType,
    singleExtraValidationResultType,
}