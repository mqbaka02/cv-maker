import type { ComponentType } from "react";
import BasicInfoForm from "./BasicInfoForm";
import EducationForm from "./EducationForm";
import ExperienceForm from "./ExperienceForm";
import LangForm from "./LangForm";
import OthersForm from "./OthersForm";
import PortfolioForm from "./PortfolioForm";
import ReferencesForm from "./ReferencesForm";
import SkillsForm from "./SkillsForm";

/** Form component for each tab id. Only the active one is rendered. */
export const FORM_COMPONENTS: Record<string, ComponentType> = {
    thing1: BasicInfoForm,
    thing2: ExperienceForm,
    thing3: SkillsForm,
    thing4: EducationForm,
    thing5: LangForm,
    thing6: PortfolioForm,
    thing7: ReferencesForm,
    thing8: OthersForm,
};
