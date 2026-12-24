import {
    activeProjects,
    certifications,
    education,
    experiences,
    selectedWork,
} from "@/lib/profile-data";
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
        "## Core Pages",
        "",
        `- [Home & Table of Contents](${baseUrl}/): Interactive cosmic editorial portfolio of Asif Faisal.`,
        `- [About](${baseUrl}/about/): Founder background, Finance & Banking foundation, teaching, skills, and credentials.`,
        `- [Work & Ventures](${baseUrl}/work/): CloudSnow leadership, shipped SaaS/FinTech/GovTech systems, and career history.`,
        `- [Thoughts (Backend & System Design)](${baseUrl}/thoughts/): In-depth technical essays on distributed systems, databases, and backend architecture.`,
        `- [Archive](${baseUrl}/archive/): Portfolio editions, systems experiments, technical colophon, and milestones.`,
        `- [Resume (CV)](${baseUrl}/resume/): Print-ready A4 curriculum vitae.`,
        `- [RSS Feed](${baseUrl}/feed.xml): XML feed of technical essays.`,
        "",
        "## Experience & Leadership",
        "",
        ...experiences.map(
            (exp) =>
                `- **${exp.role}** at ${exp.company} (${exp.period}, ${exp.location}): ${exp.summary}`,
        ),
        "",
        "## Selected Production Systems",
        "",
        ...selectedWork.map(
            (proj) =>
                `- **${proj.title}** (${proj.period} · ${proj.context}): ${proj.summary} [${proj.stack.join(", ")}]`,
        ),
        "",
        "## Active 2026 Initiatives",
        "",
        ...activeProjects.map(
            (proj) =>
                `- **${proj.title}** (${proj.status} · ${proj.context}): ${proj.summary} [${proj.stack.join(", ")}]`,
        ),
        "",
        "## Backend & System Design Essays",
        "",
        ...essays.map(
            (essay) =>
                `- [${essay.title}](${baseUrl}/thoughts/${essay.slug}/) (${essay.date}): ${essay.summary}`,
        ),
        "",
        "## Education & Credentials",
        "",
        ...education.map(
            (edu) => `- ${edu.degree} — ${edu.institution} (${edu.period})`,
        ),
        ...certifications.map(
            (cert) =>
                `- ${cert.title} — ${cert.issuer}${cert.period ? ` (${cert.period})` : ""}`,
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
