import { includedSectionsType, infoType, langType, portfolioItemType, singleEducationType, singleExperienceType, singleExtraType, singleReferenceType, singleSkillsetType } from "@/app/types/data";
import { buildEducationSnippet, buildExperienceSnippet, buildExtraSnippets, buildInfoSnipet, buildLangSnippet, buildMainSnippet, buildPortfolioSnippet, buildReferencesSnippet, buildSkillsSnippet, buildSummarySnippet, templateMappings } from "@/string_templates/templates";
import { getSessionId } from "./auth";
import getWorkspaceDir from "./getWorkspaceDir";
import { writeIntoFile } from "./writeFile";

const WORKSPACE_DIR= getWorkspaceDir();

// const getSessionId= async ()=> {
//     const cookieStore= await cookies();

//     const sessionId= cookieStore.get("public_session_id")?.value;
//     if (!sessionId) throw new Error("Missing cookie");

//     return sessionId;
// };

const createMainLatexFile= async (sections: includedSectionsType)=> {
    const sessionId= await getSessionId();

    if (!sessionId) throw new Error("SESSION ID IS MISSING!");
    // Read the content to write from the one in the main folder
    const latex_snippet= buildMainSnippet(sections, sessionId);

    // Write it inside the workspace
    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}/resume.tex`);
};

const saveInfo= async (info: infoType)=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildInfoSnipet(info);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.info}`);
};

const saveSummary= async (summary: string)=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildSummarySnippet(summary);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.summary}`);
};

const saveSkills= async (skillsets: singleSkillsetType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildSkillsSnippet(skillsets);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.skills}`);
};

const saveExperiences= async (experiences: singleExperienceType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildExperienceSnippet(experiences);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.experience}`);
};

const saveEducation= async (education: singleEducationType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildEducationSnippet(education);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.education}`);
};

const saveLang= async (languages: langType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildLangSnippet(languages);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.lang}`);
};

const savePortfolio= async (portfolio: portfolioItemType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildPortfolioSnippet(portfolio);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.portfolio}`);
};

const saveReferences= async (references: singleReferenceType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildReferencesSnippet(references);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.references}`);
};

const saveExtras= async (extras: singleExtraType[])=> {
    const sessionId= await getSessionId();
    const latex_snippet= buildExtraSnippets(extras);

    return await writeIntoFile(latex_snippet, `${WORKSPACE_DIR}/${sessionId}${templateMappings.extra}`);
};

export {
    createMainLatexFile, saveEducation, saveExperiences, saveExtras, saveInfo, saveLang,
    savePortfolio,
    saveReferences, saveSkills, saveSummary
};
