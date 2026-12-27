import {
    activeProjects,
    certifications,
    education,
    experiences,
    selectedWork,
} from "@/lib/profile-data";
import { SERVICES, serviceHref } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays } from "@/lib/thoughts";

export const dynamic = "force-static";

/**
 * Static `/llms.txt` endpoint following the open llms.txt convention so AI
 * search engines (Perplexity, ChatGPT Search, Gemini, Claude) accurately index
 * Asif Faisal's founder credentials, engineering work, essays, and portfolio.
 */
export function GET(): Response {
    const baseUrl = siteConfig.canonicalBaseUrl;
    const essays = getAllEssays();

    const lines: string[] = [
        `# ${siteConfig.name} — ${siteConfig.subtitle}`,
        "",
        `> ${siteConfig.headline}`,
        "",
        `- Portfolio: ${baseUrl}/`,
        `- Company: CloudSnow (https://cloudsnow.ca) — Co-Founder`,
        `- Location: ${siteConfig.location}`,
        `- Email: ${siteConfig.email}`,
        ...siteConfig.socials.map((s) => `- ${s.label}: ${s.href}`),
        "",
        "## Services (open to new clients)",
        "",
        ...SERVICES.map(
            (service) =>
                `- [${service.heading}](${baseUrl}${serviceHref(service.slug)}): ${service.short}`
        ),
        "",
        "## Core Pages",
        "",
        `- [Home & Table of Contents](${baseUrl}/): Start here.`,
        `- [About](${baseUrl}/about/): Who Asif is, skills, education, and contact.`,
        `- [Work](${baseUrl}/work/): Experience and projects.`,
        `- [Thoughts](${baseUrl}/thoughts/): Short notes on building software.`,
        `- [Archive](${baseUrl}/archive/): Milestones, experiments, and how the site is made.`,
        `- [Resume (CV)](${baseUrl}/resume/): Resume, ready to print.`,
        `- [RSS Feed](${baseUrl}/feed.xml): Feed of new notes.`,
        "",
        "## Experience",
        "",
        ...experiences.map(
            (exp) =>
                `- **${exp.role}** at ${exp.company} (${exp.period}, ${exp.location}): ${exp.summary}`
        ),
        "",
        "## Projects",
        "",
        ...selectedWork.map(
            (proj) =>
                `- **${proj.title}** (${proj.period} · ${proj.context}): ${proj.summary} [${proj.stack.join(", ")}]`
        ),
        "",
        "## Now Building",
        "",
        ...activeProjects.map(
            (proj) => `- **${proj.title}** (${proj.context}): ${proj.summary}`
        ),
        "",
        "## Notes",
        "",
        ...essays.map(
            (essay) =>
                `- [${essay.title}](${baseUrl}/thoughts/${essay.slug}/) (${essay.date}): ${essay.summary}`
        ),
        "",
        "## Education and Certificates",
        "",
        ...education.map(
            (edu) => `- ${edu.degree} — ${edu.institution} (${edu.period})`
        ),
        ...certifications.map(
            (cert) =>
                `- ${cert.title} — ${cert.issuer}${cert.period ? ` (${cert.period})` : ""}`
        ),
        "",
    ];

    return new Response(lines.join("\n"), {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
