type includedSectionsType= {
    includedSections: {
        info: boolean,
        skills: boolean,
        experience: boolean,
        education: boolean,
        lang: boolean,
        portfolio: boolean,
        references: boolean,
        extra: boolean,
    }
};

type infoType= {
    firstname: string;
    lastname: string;
    jobTitle: string;
    country: string;
    city: string;
    county: string;
    zipcode: string;
    number1?: string;
    number2?: string;
    email: string;
};

type summaryType= {
    summary: string
};

type singleSkillsetType= {
    key: string,
    skillsetName: string,
    skills: string[],
};

type skillsType= {
    skillsets: singleSkillsetType[];
};

type singleExperienceType= {
    key: string,
    positionName: string,
    companyName: string,
    location: {
        city: string,
        country: string,
    },
    startDate: string,
    endDate?: string,
    descriptions: {key: string, mission: string}[],
    isCurrent: boolean,
};

type experienceType= {
    experiences: singleExperienceType[],
};

type singleEducationType= {
    key: string,
    degree: string,
    school: string,
    location: string,
    date: string,
};

type educationType= {
    education: singleEducationType[],
};

type langType= {
    key: string,
    lang: string,
    level: "beginner"| "intermediate"| "fluent"| "native/bilingual",
};

type languages= {
    languages: langType[],
};

type portfolioItemType= {
    key: string,
    portfolioType: string,
    portfolioLink: string,
};

type portfolioType= {
    portfolio: portfolioItemType[],
}

type singleReferenceType= {
    key: string,
    companyName: string,
    referenceName: string,
    referenceTitle?: string,
    phoneNumber: string,
    email: string,
};

type referencesType= {
    references: singleReferenceType[],
}

type singleExtraType= {
    key: string,
    description: string,
    title?: string,
};

type extrasType= {
    extras: singleExtraType[],
};

type valuesType=
  infoType
& includedSectionsType
& summaryType
& skillsType
& experienceType
& educationType
& languages
& portfolioType
& referencesType
& extrasType
& {};

type SetValue<T>= T | ((prev: T)=> T);

type SetterMap<T>= {
    [K in keyof T]: (value: SetValue<T[K]>)=> void;
};


export type {
    valuesType,
    SetterMap,
    SetValue,
    includedSectionsType,
    infoType,
    summaryType,
    singleSkillsetType,
    skillsType,
    singleExperienceType,
    experienceType,
    singleEducationType,
    educationType,
    langType,
    portfolioItemType,
    singleReferenceType,
    singleExtraType,
}