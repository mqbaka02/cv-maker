"use server";

import { valuesType } from "@/app/types/data";
import { createMainLatexFile, saveEducation, saveExperiences, saveExtras, saveInfo, saveLang, savePortfolio, saveReferences, saveSkills, saveSummary } from "@/lib/saverSnippets";

export default async function save(data: valuesType) {
    
    try{
        await createMainLatexFile(data);
        await saveInfo(data);
        await saveSummary(data.summary);
        await saveSkills(data.skillsets);
        await saveExperiences(data.experiences);
        await saveEducation(data.education);
        await saveLang(data.languages);
        await savePortfolio(data.portfolio);
        await saveReferences(data.references);
        await saveExtras(data.extras);

        return {success: true, message: "Info have been saved!"};
    } catch (error: any) {
        return {success: false, message: "Error while saving: " + (error.stdout || error.message || error)};
  }
};