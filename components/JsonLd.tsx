import React from "react";

interface JsonLdProps {
    data: Record<string, unknown> | readonly Record<string, unknown>[];
}

/**
 * Renders Schema.org structured data safely inside static HTML pages.
 * Escapes `<` so embedded JSON never closes the enclosing <script> tag.
 */
export function JsonLd({ data }: JsonLdProps) {
    const serialized = JSON.stringify(data).replace(/</g, "\\u003c");

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serialized }}
        />
    );
}
