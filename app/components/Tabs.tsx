import { AcademicCapIcon, BriefcaseIcon, FolderOpenIcon, GlobeEuropeAfricaIcon, IdentificationIcon, TrophyIcon, UsersIcon, WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import { valuesType } from "../types/data";


export type TabType= typeof tabs[number];

export const TabLabel= ({text, icon, isActive= false}:{text: string, icon: React.ReactElement, isActive?: boolean})=> {
    return <div className={`items-center sss gap-1 grid ${isActive? 'grid-cols-[auto_1fr]' : 'grid-cols-[auto_0fr]'} transition-all duration-300 overflow-hidden`}>
        {icon}
        <div className="hidden xl:block">{text}</div>
        <div className="block xl:hidden">{isActive && text}</div>
    </div>;
};

export const tabs= [
    {id: "thing1", label: <TabLabel text="Basic Info" icon={<IdentificationIcon className="h-5 w-5" />} />, text: "Basic Info", icon: <IdentificationIcon className="h-5 w-5" />},
    {id: "thing3", label: <TabLabel text="Basic Info" icon={<WrenchScrewdriverIcon className="h-5 w-5" />} />, text: "Skills", icon: <WrenchScrewdriverIcon className="h-5 w-5" />},
    {id: "thing2", label: <TabLabel text="Experience" icon={<BriefcaseIcon className="h-5 w-5" />} />, text: "Experience", icon: <BriefcaseIcon className="h-5 w-5" />},
    {id: "thing4", label: <TabLabel text="Education" icon={<AcademicCapIcon className="h-5 w-5" />} />, text: "Education", icon: <AcademicCapIcon className="h-5 w-5" />},
    {id: "thing5", label: <TabLabel text="Languages" icon={<GlobeEuropeAfricaIcon className="h-5 w-5" />} />, text: "Languages", icon: <GlobeEuropeAfricaIcon className="h-5 w-5" />},
    {id: "thing6", label: <TabLabel text="Portfolio" icon={<FolderOpenIcon className="h-5 w-5" />} />, text: "Portfolio", icon: <FolderOpenIcon className="h-5 w-5" />},
    {id: "thing7", label: <TabLabel text="References" icon={<UsersIcon className="h-5 w-5" />} />, text: "References", icon: <UsersIcon className="h-5 w-5" />},
    {id: "thing8", label: <TabLabel text="Others" icon={<TrophyIcon className="h-5 w-5" />} />, text: "Others", icon: <TrophyIcon className="h-5 w-5" />},
];


export const initialValues: valuesType= {
    firstname: "",
    lastname: "",
    jobTitle: "",
    city: "",
    country: "",
    county: "",
    zipcode: "",
    number1: "",
    number2: "",
    email: "",
    summary: "",
    skillsets: [],
    experiences: [],
    education: [],
    languages: [],
    includedSections: {
        info: true,
        skills: true,
        experience: false,
        education: true,
        lang: false,
        portfolio: false,
        extra: false,
        references: false,
    },
    portfolio: [],
    references: [],
    extras: [],
};