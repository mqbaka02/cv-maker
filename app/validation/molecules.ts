import { infoType, langType, portfolioItemType, singleEducationType, singleExperienceType, singleExtraType, singleReferenceType, skillsType, valuesType } from "../types/data";
import { infoTypeValidationResult } from "../types/errorTypes";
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
        number2: infoType.number2 ? validatePhoneNumber(infoType.number2, "Phone Number 2") : undefined,
        email: validateEmail(infoType.email, "Email"),
    };
    return validationResults;
};

const validateSummary= (summaryType: {summary: string})=> {
    const validationResults= {
        summary: validateString(summaryType.summary, "Summary"),
    };
    return validationResults;
};

const validateSkillsets= (skillsets: skillsType)=> {
    const validationResults= {
        skillsets: skillsets.skillsets.map((skillset)=> {
            return {
                key: skillset.key,
                skillsetName: validateString(skillset.skillsetName, "Skillset Name"),
                skills: skillset.skills.map((skill)=> validateString(skill, "Skill")),
            };
        })
    };
    return validationResults;
};

const validateSingleExperience= (experience: singleExperienceType)=> {
    const validationResults= {
        key: experience.key,
        positionName: validateString(experience.positionName, "Position Name"),
        companyName: validateString(experience.companyName, "Company Name"),
        location: {
            city: validateString(experience.location.city, "City"),
            country: validateString(experience.location.country, "Country"),
        },
        startDate: validateString(experience.startDate, "Start Date"),
        endDate: experience.endDate ? validateString(experience.endDate, "End Date") : undefined,
        descriptions: experience.descriptions.map((description)=> {
            return {
                key: description.key,
                mission: validateString(description.mission, "Mission"),
            };
        }),
        isCurrent: {message: "", valid: true},
    };
    return validationResults;
};

const validateExperiences= (experiences: singleExperienceType[])=> {
    const validationResults= {
        experiences: experiences.map((experience)=> validateSingleExperience(experience)),
    };
    return validationResults;
};

const validateSingleEducation= (education: singleEducationType)=> {
    const validationResults= {
        key: education.key,
        degree: validateString(education.degree, "Degree"),
        school: validateString(education.school, "School"),
        location: validateString(education.location, "Location"),
        date: validateString(education.date, "Date"),
    };
    return validationResults;
};

const validateEducations= (educations: singleEducationType[])=> {
    const validationResults= {
        education: educations.map((education)=> validateSingleEducation(education)),
    };
    return validationResults;
};

const validateLanguages= (languages: langType[])=> {
    const validationResults= {
        languages: languages.map((language)=> {
            return {
                key: language.key,
                lang: validateString(language.lang, "Language"),
            };
        }),
    };
    return validationResults;
};

const validatePortfolio= (portfolio: portfolioItemType[])=> {
    const validationResults= {
        portfolio: portfolio.map((item)=> {
            return {
                key: item.key,
                portfolioType: validateString(item.portfolioType, "Portfolio Type"),
                portfolioLink: validateString(item.portfolioLink, "Portfolio Link"),
            };
        }),
    };
    return validationResults;
};

const validateReferences= (references: singleReferenceType[])=> {
    const validationResults= {
        references: references.map((reference)=> {
            return {
                key: reference.key,
                companyName: validateString(reference.companyName, "Company Name"),
                referenceName: validateString(reference.referenceName, "Reference Name"),
                referenceTitle: reference.referenceTitle ? validateString(reference.referenceTitle, "Reference Title") : undefined,
                phoneNumber: validatePhoneNumber(reference.phoneNumber, "Phone Number"),
                email: validateEmail(reference.email, "Email"),
            };
        }),
    };
    return validationResults;
};

const validateExtras= (extras: singleExtraType[])=> {
    const validationResults= {
        extras: extras.map((extra)=> {
            return {
                key: extra.key,
                title: {message: "", valid: true},
                description: validateString(extra.description, "Extra Description"),
            };
        }),
    };
    return validationResults;
};

const validateValues= (values: valuesType)=> {
    return {
        ...validateInfo(values),
        ...validateSummary({summary: values.summary}),
        ...validateSkillsets(values),
        ...validateExperiences(values.experiences),
        ...validateEducations(values.education),
        ...validateLanguages(values.languages),
        ...validatePortfolio(values.portfolio),
        ...validateReferences(values.references),
        ...validateExtras(values.extras),
    };
};

export default validateValues;