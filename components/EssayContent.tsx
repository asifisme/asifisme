import { CodeBlock } from "@/components/CodeBlock";
import type { EssayBlock } from "@/lib/thoughts";

interface EssayContentProps {
    blocks: EssayBlock[];
}

export function EssayContent({ blocks }: EssayContentProps) {
    const firstParagraphIndex = blocks.findIndex(
        (block) => block.type === "paragraph",
    );

    return (
        <div className="text-[1.14rem] leading-[1.78] sm:text-[1.2rem]">
            {blocks.map((block, index) => {
                switch (block.type) {
                    case "paragraph": {
                        const isLead = index === firstParagraphIndex;
                        return (
                            <p
                                key={index}
                                className={
                                    isLead ? "drop-cap mb-6" : "mb-6"
                                }
                            >
                                {block.text}
                            </p>
                        );
                    }

                    case "heading":
                        return (
                            <h2
                                key={index}
                                className="mt-11 mb-4 font-serif text-[1.42rem] leading-snug font-medium tracking-[0.01em] sm:text-[1.58rem]"
                            >
                                {block.text}
                            </h2>
                        );

                    case "subheading":
                        return (
                            <h3
                                key={index}
                                className="mt-8 mb-3 font-serif text-[1.2rem] leading-snug font-medium italic sm:text-[1.3rem]"
                            >
                                {block.text}
                            </h3>
                        );

                    case "quote":
                        return (
                            <blockquote
                                key={index}
                                className="my-8 rounded-r-md border-l-2 border-[var(--primary)]/60 bg-[var(--surface-subtle)] py-4 pr-5 pl-5 italic"
                            >
                                <p className="leading-[1.72]">{block.text}</p>
                                {block.attribution && (
                                    <footer className="mt-2 font-serif text-sm not-italic text-[var(--ink-muted)]">
                                        — {block.attribution}
                                    </footer>
                                )}
                            </blockquote>
                        );

                    case "code":
                        return (
                            <CodeBlock
                                key={index}
                                language={block.language}
                                content={block.content}
                                filename={block.filename}
                                caption={block.caption}
                            />
                        );

                    case "list":
                        if (block.ordered) {
                            return (
                                <ol
                                    key={index}
                                    className="my-6 space-y-3 pl-1 text-[1.08rem] leading-[1.72] sm:text-[1.14rem]"
                                >
                                    {block.items.map((item, itemIdx) => (
                                        <li
                                            key={itemIdx}
                                            className="flex gap-3"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="min-w-[1.5ch] shrink-0 font-serif text-[var(--ink-muted)]"
                                            >
                                                {itemIdx + 1}.
                                            </span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ol>
                            );
                        }

                        return (
                            <ul
                                key={index}
                                className="my-6 space-y-3 pl-1 text-[1.08rem] leading-[1.72] sm:text-[1.14rem]"
                            >
                                {block.items.map((item, itemIdx) => (
                                    <li key={itemIdx} className="flex gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="shrink-0 select-none text-[var(--ink-muted)]"
                                        >
                                            —
                                        </span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        );
                }
            })}
        </div>
    );
}
