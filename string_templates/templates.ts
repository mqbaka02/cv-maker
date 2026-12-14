import { includedSectionsType, infoType, langType, portfolioItemType, singleEducationType, singleExperienceType, singleExtraType, singleReferenceType, singleSkillsetType } from "@/app/types/data";
import getWorkspaceDir from "@/lib/getWorkspaceDir";

// very important:
// Escape those:
// %, &, $, #, _, { and }


//There would be a risk of seg fault for invalid pĥone numbers
//Need to be improved because this only works for 3 digit country codes
const formatPhoneNumberForLatex= (phoneNumber?: string)=> {
    if (!phoneNumber) return undefined;
    //We want to format the number like this +261 00 00 000 00 or 000 00 000 00
    //Which is 3, 2, 2, 3, 2 or 3, 2, 3, 2
    if (phoneNumber.length=== 13)
        return `${phoneNumber.slice(0, 4)} ${phoneNumber.slice(4, 6)} ${phoneNumber.slice(6, 8)} ${phoneNumber.slice(8, 11)} ${phoneNumber.slice(11)}`;
    else if (phoneNumber.length=== 10)
        return `${phoneNumber.slice(0, 3)} ${phoneNumber.slice(3, 5)} ${phoneNumber.slice(5, 8)} ${phoneNumber.slice(8)}`;
    else
        return `${phoneNumber.slice(0, -7)} ${phoneNumber.slice(-7, -5)} ${phoneNumber.slice(-5, -2)} ${phoneNumber.slice(-2)}`;
};

const formatIsoDateToSrting= (dateString: string)=> {
    const t= new Date(dateString);
    return t.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
};

const buildMainSnippet= (sections: includedSectionsType, sessionId: string)=> {
    let snippet= `
\\documentclass{article}
\\usepackage[margin=0.4in,top=0.3in]{geometry} % reduced margins
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{titlesec}
\\usepackage[scaled]{helvet} % Helvetica font
\\renewcommand{\\familydefault}{\\sfdefault}
\\usepackage{xcolor}
\\pagestyle{empty}
\\hypersetup{pdfstartview={}}

% Compact lists with 2em indent
\\setlist[itemize]{leftmargin=2em, nosep}

\\def\\Vhrulefill{\\leavevmode\\leaders\\hrule height 1ex depth \\dimexpr0.4pt-0.7ex\\hfill\\kern0pt}

\\titlespacing*{\\subsection}{0pt}{1em}{0.5em}

% Custom section title with horizontal line
\\newcommand{\\sectionline}[1]{%
  \\vspace{3ex} % more space above section
  \\noindent
  \\raisebox{0.4ex}{\\textbf{\\large #1}}%
  \\hspace{0.5em}%
  \\color{gray}\\Vhrulefill
  \\color{black}%
  \\vspace{0ex}
  
}

\\begin{document}
`;
    // console.log("SECTIONS :", sections);
    const sectionsMap= Object.entries(sections.includedSections) as unknown as [keyof includedSectionsType["includedSections"], boolean][]; //Forcing that conversion because I need the types
    // console.log(sections);

    console.log("SECTIONS_MAP: ", sectionsMap);
    const SECTION_KEYS: (keyof includedSectionsType["includedSections"])[]= [
        "info",
        "skills",
        "experience",
        "education",
        "lang",
        "portfolio",
        "references",
        "extra",
    ];

    SECTION_KEYS.forEach(k=> {
        if(sections.includedSections[k]){
            snippet+= `
\\input{${getWorkspaceDir()}/${sessionId}/${templateMappings[k].slice(1)}}
`;
            console.log("INCLUDING: ", k);
            if (k=== "info"){
                //Input summary after the info section
                snippet+= `
\\input{${getWorkspaceDir()}/${sessionId}/${templateMappings["summary"].slice(1)}}
`;
            }
        }
    });

    snippet+= `
\\end{document}
`;
    return snippet;
};

const buildInfoSnipet= (info: infoType)=> {
    return `

%----------------------%
% Title & Contact Info
%----------------------%
\\begin{center}
    {\\LARGE \\textbf{${info.firstname} ${info.lastname}}} \\\\[6pt]
    {\\Large{${info.jobTitle}}}\\\\
    ${info.county} ${info.city}, ${info.country} ${info.zipcode} \\\\
    ${formatPhoneNumberForLatex(info.number1) || ''}  ${formatPhoneNumberForLatex(info.number2)? '| ' + formatPhoneNumberForLatex(info.number2) : ''} \\\\
    \\href{mailto:${info.email}}{${info.email}} \\\\[6pt]
    \\rule{\\textwidth}{0.4pt} % horizontal separation line
\\end{center}

    `;
};

const buildSummarySnippet= (summary: string)=> {
    return `

%----------------------%
% Personal Summary (no section title)
%----------------------%
${summary}

    `;
};

const buildSkillsSnippet= (skillsets: singleSkillsetType[])=> {

    let snippetString= `

%----------------------%
\\sectionline{Compétences}
\\begin{itemize}
`;
    skillsets.forEach(skillSet=> {
        snippetString+= `

\\item \\textbf{${skillSet.skillsetName} :} ${skillSet.skills.join(", ")}

`
    });

    snippetString+= "\\end{itemize}";

    return snippetString;
};

const buildExperienceSnippet= (experience: singleExperienceType[])=> {
    let snippetString= `

%----------------------%
\\sectionline{Experience}
`;
    experience.forEach(exp=> {
        const startDateString= formatIsoDateToSrting(exp.startDate);
        const endDateString= exp.endDate
            ?exp.isCurrent
                ?'Current'
                :formatIsoDateToSrting(exp.endDate)
            :'Current';
        snippetString+= `
\\subsection*{\\textbf{${exp.positionName}} -- \\textit{${exp.companyName}, ${exp.location.city}, ${exp.location.country}} \\hfill ${startDateString} -- ${endDateString}}
\\begin{itemize}

`;
        exp.descriptions.forEach(desc=> {
            snippetString+= `
    \\item ${desc.mission}
`;
        });
        snippetString+= `
\\end{itemize}

`;
    });

    return snippetString;
};

const buildEducationSnippet= (education: singleEducationType[])=> {
    let snippetString= `

%----------------------%
\\begin{samepage}
    \\sectionline{\\'Education}\\nopagebreak

    `;

    education.forEach(educ=> {
        snippetString+= `
    \\subsection*{\\textbf{${educ.degree}} -- \\textit{${educ.school}, ${educ.location}} \\hfill ${formatIsoDateToSrting(educ.date)}}

        `;
    });

    snippetString+= `
\\end{samepage}
`;

    return snippetString;
};

const buildLangSnippet= (languages: langType[])=> {
    let snippetString= `

%----------------------%
\\sectionline{Languages}
\\begin{itemize}
`;
    languages.forEach(lang=> {
        snippetString+= `
        \\item ${lang.lang} -- ${lang.level.charAt(0).toUpperCase() + lang.level.slice(1)}
`;
    });
    snippetString+= `

\\end{itemize}
`;
    return snippetString;
};

const buildPortfolioSnippet= (portfolio: portfolioItemType[])=> {
    let snippetString= `

%----------------------%
\\sectionline{Portfolio}
\\begin{itemize}
`;
    portfolio.forEach(item=> {
        snippetString+= `
        \\item \\textbf{${item.portfolioType&& item.portfolioType + ":"}} \\href{${item.portfolioLink}}{${item.portfolioLink}}
`;
    });

    snippetString+= `
\\end{itemize}

`;

    return snippetString;
};

const buildReferencesSnippet= (references: singleReferenceType[])=> {
    let snippetString= `

%----------------------%
\\sectionline{R\\'eferences}
\\begin{itemize}

`;
    references.forEach(ref=> {
        snippetString+= `
\\item ${ref.companyName} (${ref.referenceName}${ref.referenceTitle&& ', ' + ref.referenceTitle}) -- ${formatPhoneNumberForLatex(ref.phoneNumber)}, \\href{mailto:${ref.email}}{${ref.email}}

`;
    });
    snippetString+= `
    \\end{itemize}

`;
    return snippetString;
};

const buildExtraSnippets= (extras: singleExtraType[])=> {
    let snippetString= `

%----------------------%
\\sectionline{Autres}
\\begin{itemize}

    `;
    
    extras.forEach(ext=> {
        snippetString+= `
\\item ${ext.title&& ext.title + ' -- '}${ext.description}

`;
    });

    snippetString+= `
\\end{itemize}

`;
    return snippetString;
};

//This maps the templates to the files in which they should be written
const templateMappings= {
    info: "/parts/info.tex",
    summary: "/parts/summary.tex",
    experience: "/parts/experience.tex",
    education: "/parts/education.tex",
    lang: "/parts/lang.tex",
    portfolio: "/parts/portfolio.tex",
    references: "/parts/ref.tex",
    skills: "/parts/skills.tex",
    extra: "/parts/extra.tex",
};

export {
    buildMainSnippet,
    buildInfoSnipet,
    buildSummarySnippet,
    buildSkillsSnippet,
    buildExperienceSnippet,
    buildEducationSnippet,
    buildLangSnippet,
    buildPortfolioSnippet,
    buildReferencesSnippet,
    buildExtraSnippets,
    templateMappings,
};