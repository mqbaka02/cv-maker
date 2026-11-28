"use server";

import { valuesType } from "@/app/types/data";
import { createMainLatexFile, saveEducation, saveExperiences, saveInfo, saveLang, savePortfolio, saveSkills, saveSummary } from "@/lib/saverSnippets";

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

        return {success: true, message: "Info have been saved!"};
    } catch (error: any) {
        return {success: false, message: "Error while saving: " + (error.stdout || error.message || error)};
  }
};