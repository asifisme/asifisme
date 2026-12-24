"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { tokenizeCodeLines, type TokenType } from "@/lib/syntax-highlight";

interface CodeBlockProps {
    language: string;
    content: string;
    filename?: string;
    caption?: string;
}

const TOKEN_CLASS: Record<TokenType, string> = {
    plain: "tok-plain",
    keyword: "tok-keyword",
    function: "tok-function",
    builtin: "tok-builtin",
    type: "tok-type",
    string: "tok-string",
    number: "tok-number",
    comment: "tok-comment",
    decorator: "tok-decorator",
    operator: "tok-operator",
    diagram: "tok-diagram",
};

export function CodeBlock({
    language,
    content,
    filename,
    caption,
}: CodeBlockProps) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isDiagram =
        language.toLowerCase() === "architecture" ||
        language.toLowerCase() === "diagram";

    const tokenizedLines = useMemo(
        () => tokenizeCodeLines(content, language),
        [content, language],
    );

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    async function handleCopy() {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(content);
            } else {
                const ta = document.createElement("textarea");
                ta.value = content;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            setCopied(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    }

    return (
        <figure className="my-8">
            <div className="vscode-frame overflow-hidden rounded-[6px] border border-[var(--border)] bg-[#100f0e] shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
                {/* VS Code–style editor top bar */}
                <div className="flex items-center justify-between gap-3 border-b border-[#26231e] bg-[#161513] px-3 py-2 sm:px-4">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span
                            aria-hidden="true"
                            className="hidden shrink-0 items-center gap-1.5 min-[400px]:flex"
                        >
                            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]/70" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]/70" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]/70" />
                        </span>
                        <span className="min-w-0 truncate font-mono text-[0.7rem] tracking-[0.05em] text-[#8a8377] sm:text-[0.72rem] sm:tracking-[0.06em]">
                            {filename ? (
                                <>
                                    <span className="text-[#d1ba92]">
                                        {filename}
                                    </span>
                                    <span className="mx-1.5 text-[#5b554b]">
                                        ·
                                    </span>
                                    <span className="uppercase">
                                        {language}
                                    </span>
                                </>
                            ) : (
                                <span className="uppercase">{language}</span>
                            )}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleCopy}
                        aria-label={
                            copied ? "Code copied" : "Copy code snippet"
                        }
                        className="no-print inline-flex min-h-[30px] shrink-0 cursor-pointer items-center rounded px-2.5 py-1 font-mono text-[0.7rem] tracking-[0.06em] text-[#8a8377] transition-colors duration-150 hover:bg-[#24201b] hover:text-[#dec89e] active:bg-[#2e2923]"
                    >
                        <span aria-live="polite">
                            {copied ? "Copied ✓" : "Copy"}
                        </span>
                    </button>
                </div>

                {/* Syntax-highlighted editor viewport */}
                <div className="code-scroll overflow-x-auto py-3 sm:py-3.5">
                    <pre className="m-0 font-mono text-[0.76rem] leading-[1.65] sm:text-[0.86rem] sm:leading-[1.68]">
                        <code className="block min-w-max">
                            {tokenizedLines.map((tokens, lineIdx) => (
                                <div
                                    key={lineIdx}
                                    className="vscode-line flex px-3 transition-colors duration-100 hover:bg-[#1a1815] sm:px-4"
                                >
                                    {!isDiagram && (
                                        <span
                                            aria-hidden="true"
                                            className="mr-3 inline-block w-[2.2ch] shrink-0 select-none text-right font-mono text-[0.72rem] text-[#595349] sm:mr-4 sm:w-[2.4ch] sm:text-[0.76rem]"
                                        >
                                            {lineIdx + 1}
                                        </span>
                                    )}
                                    <span className="whitespace-pre">
                                        {tokens.length === 0 ? (
                                            " "
                                        ) : (
                                            tokens.map((token, tokIdx) => (
                                                <span
                                                    key={tokIdx}
                                                    className={
                                                        TOKEN_CLASS[token.type]
                                                    }
                                                >
                                                    {token.value}
                                                </span>
                                            ))
                                        )}
                                    </span>
                                </div>
                            ))}
                        </code>
                    </pre>
                </div>
            </div>

            {caption && (
                <figcaption className="mt-2.5 font-serif text-sm italic text-[var(--ink-muted)]">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}
