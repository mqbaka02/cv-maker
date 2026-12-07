import { infoType, langType, portfolioItemType, singleEducationType, singleExperienceType, singleExtraType, singleReferenceType, skillsType, valuesType } from "../types/data";
import { infoTypeValidationResult, valuesValidationResultType } from "../types/errorTypes";
import { validateEmail, validatePhoneNumber, validateString } from "./atoms";

const validateInfo= (infoType: infoType)=> {
    const validationResults: infoTypeValidationResult= {
        firstname: validateString(infoType.firstname, "First Name"),
        lastname: validateString(infoType.lastname, "Last Name"),
        jobTitle: validateString(infoType.jobTitle, "Job Title"),
        country: validateString(infoType.country, "Country"),
        city: validateString(infoType.city, "City"),
        county: validateString(infoType.county, "County"),
        zipcode: validateString(infoType.zipcode, "Zipcode"),
        number1: infoType.number1 ? validatePhoneNumber(infoType.number1, "Phone Number 1") : undefined,
        number2: {valid: true, message: ""},
        email: validateEmail(infoType.email, "Email"),
    };
    let validInfo= true;
    for (let prop in validationResults) {
        if (!validationResults[prop as keyof infoTypeValidationResult]?.valid)
            validInfo= false;
    }
    return {validationResults, validInfo};
};

const validateSummary= (summaryType: {summary: string})=> {
    const validationResults= {
        summary: validateString(summaryType.summary, "Summary"),
    };
    return {validationResults, validSummary: validationResults.summary.valid};
};

const validateSkillsets= (skillsets: skillsType)=> {
    let validSkillSets= true;
    const validationResults= {
        skillsets: skillsets.skillsets.map((skillset)=> {
            const validSkillSet= validateString(skillset.skillsetName, "SkillSet Name");
            if (!validSkillSet.valid) validSkillSets= false;
            if (skillset.skills.length=== 0) validSkillSets= false;
            return {
                key: skillset.key,
                skillsetName: validSkillSet,
                skills: skillset.skills.length=== 0
                    ? {valid: false, message: "Add at least one skill in that skillset"}
                    : {valid: true, message: ""},
            };
        })
    };
    return {validationResults, validSkillSets};
};

const validateSingleExperience= (experience: singleExperienceType)=> {
    let validExperience= true;

    const key= experience.key;
    const positionName= validateString(experience.positionName, "Position Name");
    const companyName= validateString(experience.companyName, "Company Name");
    const location= {
        city: validateString(experience.location.city, "City"),
        country: validateString(experience.location.country, "Country"),
    };
    const startDate= validateString(experience.startDate, "Start Date");
    const endDate= experience.endDate ? validateString(experience.endDate, "End Date") : undefined;
    const isCurrent= {message: "", valid: true};
    const descriptions= experience.descriptions.map((description)=> {
        const missionValidation= validateString(description.mission, "Mission");
        if (!missionValidation.valid) validExperience= false;
        return {
            key: description.key,
            mission: missionValidation,
        };
    });

    validExperience= validExperience
    && positionName.valid
    && companyName.valid
    && location.city.valid
    && location.country.valid
    && startDate.valid
    && (endDate ? endDate.valid : true);

    const validationResults= {
        key,
        positionName,
        companyName,
        location,
        startDate,
        endDate,
        descriptions,
        isCurrent,
    };
    return {validationResults, validExperience};
};

const validateExperiences= (experiences: singleExperienceType[])=> {
    let validExperiences= true;
    const validationResults= {
        experiences: experiences.map((experience)=> {
            const {validationResults, validExperience} = validateSingleExperience(experience);
            if (!validExperience) validExperiences= false;
            return validationResults;
        }),
    };
    return {validationResults, validExperiences};
};

const validateSingleEducation= (education: singleEducationType)=> {

    let validEducation= true;

    const key= education.key;
    const degree= validateString(education.degree, "Degree");
    const school= validateString(education.school, "School");
    const location= validateString(education.location, "Location");
    const date= validateString(education.date, "Date");

    validEducation= validEducation
    && degree.valid
    && school.valid
    && location.valid
    && date.valid;

    const validationResults= {
        key,
        degree,
        school,
        location,
        date,
    };
    return {validationResults, validEducation};
};

const validateEducations= (educations: singleEducationType[])=> {
    let validEducations= true;
    const validationResults= {
        education: educations.map((education)=> {
            const {validationResults, validEducation} = validateSingleEducation(education);

            if (!validEducation) validEducations= false;
            return validationResults;

        }),
    };
    return {validationResults, validEducations};
};

const validateLanguages= (languages: langType[])=> {
    let validLanguages= true;
    const validationResults= {
        languages: languages.map((language)=> {

            const lang= validateString(language.lang, "Language");
            if (!lang.valid) validLanguages= false;

            return {
                key: language.key,
                lang,
            };
        }),
    };
    return {validationResults, validLanguages};
};

const validatePortfolio= (portfolio: portfolioItemType[])=> {
    let validPortfolio= true;
    const validationResults= {
        portfolio: portfolio.map((item)=> {
            
            const portfolioLink= validateString(item.portfolioLink, "Portfolio Link");
            if (!portfolioLink.valid) validPortfolio= false;

            return {
                key: item.key,
                portfolioType: {valid: true, message: ""},
                portfolioLink,
            };
        }),
    };
    return {validationResults, validPortfolio};
};

const validateReferences= (references: singleReferenceType[])=> {
    let validReferences= true;
    const validationResults= {
        references: references.map((reference)=> {

            const key= reference.key;
            const companyName= validateString(reference.companyName, "Company Name");
            const referenceName= validateString(reference.referenceName, "Reference Name");
            const referenceTitle= {valid: true, message: ""};
            const phoneNumber= validatePhoneNumber(reference.phoneNumber, "Phone Number");
            const email= validateEmail(reference.email, "Email");

            validReferences= validReferences
            && companyName.valid
            && referenceName.valid
            && phoneNumber.valid
            && email.valid;

            return {
                key,
                companyName,
                referenceName,
                referenceTitle,
                phoneNumber,
                email,
            };
        }),
    };
    return {validationResults, validReferences};
};

const validateExtras= (extras: singleExtraType[])=> {
    let validExtras= true;
    const validationResults= {
        extras: extras.map((extra)=> {

            const description= validateString(extra.description, "Extra Description");
            if (!description.valid) validExtras= false;

            return {
                key: extra.key,
                title: {message: "", valid: true},
                description,
            };
        }),
    };
    return {validationResults, validExtras};
};

const validateValues= (values: valuesType)=> {
    return {
        ...validateInfo(values).validationResults,
        ...validateSummary({summary: values.summary}).validationResults,
        ...validateSkillsets(values).validationResults,
        ...validateExperiences(values.experiences).validationResults,
        ...validateEducations(values.education).validationResults,
        ...validateLanguages(values.languages).validationResults,
        ...validatePortfolio(values.portfolio).validationResults,
        ...validateReferences(values.references).validationResults,
        ...validateExtras(values.extras).validationResults,
        allvalid: validateInfo(values).validInfo
            && validateSummary({summary: values.summary}).validSummary
            && validateSkillsets(values).validSkillSets
            && validateExperiences(values.experiences).validExperiences
            && validateEducations(values.education).validEducations
            && validateLanguages(values.languages).validLanguages
            && validatePortfolio(values.portfolio).validPortfolio
            && validateReferences(values.references).validReferences
            && validateExtras(values.extras).validExtras,
    };
};

export default validateValues;