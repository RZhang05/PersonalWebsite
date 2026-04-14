"use client";

import styles from "./ProjectsWindowContent.module.css";

export const RESUME_PATH = "/Raymond_Zhang_resume.pdf";

type ProjectRow =
    | {
        kind: "link";
        name: string;
        description: string;
        href: string;
        linkLabel: string;
        icon: string;
    }
    | {
        kind: "resume";
        name: string;
        description: string;
        icon: string;
    };

const PROJECTS: ProjectRow[] = [
    {
        kind: "resume",
        name: "resume.pdf",
        description: "One-page CV — open in browser",
        icon: "📄",
    },
    {
        kind: "link",
        name: "Daily Journey (HTN 2021)",
        description: "Walking path generator for the Hack the North 2021 hackathon.",
        href: "https://github.com/q-ata/daily-journey",
        linkLabel: "GitHub",
        icon: "📦",
    },
    {
        kind: "link",
        name: "Serve Bot",
        description: "A for fun automated sign up script for the University of Waterloo's Serve club.",
        href: "https://github.com/RZhang05/serve-bot",
        linkLabel: "GitHub",
        icon: "📁",
    },
    {
        kind: "link",
        name: "ElectionForm",
        description: "Auto generate and tally election results from a Google Form.",
        href: "https://github.com/RZhang05/ElectionForm",
        linkLabel: "Github",
        icon: "📝",
    },
    {
        kind: "link",
        name: "Competitive Programming Soluuations",
        description: "Personal collection of competitive programming solutions.",
        href: "https://github.com/RZhang05/cp_solutions",
        linkLabel: "Github",
        icon: "🏅",
    }
];

export function ProjectsWindowContent() {
    return (
        <div className={styles.root}>
            <div className={styles.listShell}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.thIcon} scope="col" aria-hidden />
                            <th className={styles.thName} scope="col">
                                Name
                            </th>
                            <th className={styles.thDesc} scope="col">
                                Description
                            </th>
                            <th className={styles.thLink} scope="col">
                                Link
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {PROJECTS.map((p) => (
                            <tr key={p.name} className={styles.dataRow}>
                                <td className={styles.tdIcon}>
                                    <span className={styles.fileGlyph} aria-hidden>
                                        {p.icon}
                                    </span>
                                </td>
                                <td className={styles.name} title={p.name}>
                                    {p.name}
                                </td>
                                <td className={styles.description} title={p.description}>
                                    {p.description}
                                </td>
                                <td className={styles.linkCell}>
                                    {p.kind === "resume" ? (
                                        <a
                                            href={RESUME_PATH}
                                            className={styles.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View
                                        </a>
                                    ) : (
                                        <a
                                            href={p.href}
                                            className={styles.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {p.linkLabel}
                                        </a>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
