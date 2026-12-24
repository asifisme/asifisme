export type TokenType =
    | "plain"
    | "keyword"
    | "function"
    | "builtin"
    | "type"
    | "string"
    | "number"
    | "comment"
    | "decorator"
    | "operator"
    | "diagram";

export interface SyntaxToken {
    type: TokenType;
    value: string;
}

const KEYWORDS: Record<string, Set<string>> = {
    python: new Set([
        "def",
        "class",
        "return",
        "if",
        "elif",
        "else",
        "for",
        "while",
        "in",
        "not",
        "and",
        "or",
        "is",
        "import",
        "from",
        "as",
        "try",
        "except",
        "finally",
        "raise",
        "with",
        "async",
        "await",
        "pass",
        "break",
        "continue",
        "yield",
        "lambda",
        "assert",
    ]),
    typescript: new Set([
        "import",
        "from",
        "export",
        "const",
        "let",
        "var",
        "function",
        "return",
        "if",
        "else",
        "for",
        "while",
        "async",
        "await",
        "type",
        "interface",
        "class",
        "new",
        "try",
        "catch",
        "throw",
        "readonly",
        "extends",
        "implements",
        "typeof",
        "as",
        "in",
        "of",
    ]),
    rust: new Set([
        "use",
        "pub",
        "fn",
        "async",
        "await",
        "let",
        "mut",
        "struct",
        "enum",
        "impl",
        "trait",
        "match",
        "if",
        "else",
        "for",
        "while",
        "loop",
        "return",
        "where",
        "const",
        "static",
        "mod",
        "crate",
        "self",
        "super",
        "as",
        "in",
        "move",
        "ref",
    ]),
    sql: new Set([
        "CREATE",
        "TABLE",
        "INDEX",
        "CONCURRENTLY",
        "ALTER",
        "ADD",
        "COLUMN",
        "DROP",
        "PRIMARY",
        "KEY",
        "UNIQUE",
        "NOT",
        "NULL",
        "DEFAULT",
        "REFERENCES",
        "CHECK",
        "CONSTRAINT",
        "TRIGGER",
        "AFTER",
        "BEFORE",
        "INSERT",
        "UPDATE",
        "DELETE",
        "SELECT",
        "FROM",
        "WHERE",
        "AND",
        "OR",
        "ORDER",
        "BY",
        "DESC",
        "ASC",
        "LIMIT",
        "FOR",
        "BEGIN",
        "COMMIT",
        "ROLLBACK",
        "SET",
        "LOCAL",
        "ENABLE",
        "ROW",
        "LEVEL",
        "SECURITY",
        "POLICY",
        "ON",
        "USING",
        "WITH",
        "RECURSIVE",
        "UNION",
        "ALL",
        "AS",
        "JOIN",
        "LEFT",
        "INNER",
        "GROUP",
        "HAVING",
        "FUNCTION",
        "RETURNS",
        "LANGUAGE",
        "DECLARE",
        "IF",
        "THEN",
        "END",
        "RAISE",
        "EXCEPTION",
        "EXECUTE",
        "EACH",
        "DEFERRABLE",
        "INITIALLY",
        "DEFERRED",
        "INTO",
        "VALUES",
        "RETURNING",
        "CASE",
        "WHEN",
        "ELSE",
        "IS",
        "FORCE",
        "REPLACE",
    ]),
    lua: new Set([
        "local",
        "if",
        "then",
        "else",
        "elseif",
        "end",
        "return",
        "for",
        "while",
        "do",
        "in",
        "and",
        "or",
        "not",
        "function",
    ]),
    yaml: new Set(["true", "false", "null"]),
    go: new Set([
        "package",
        "import",
        "func",
        "return",
        "if",
        "else",
        "for",
        "range",
        "type",
        "struct",
        "interface",
        "defer",
        "go",
        "select",
        "case",
        "default",
        "var",
        "const",
        "chan",
        "map",
        "nil",
    ]),
};

const BUILTINS: Record<string, Set<string>> = {
    python: new Set([
        "print",
        "len",
        "str",
        "int",
        "float",
        "bool",
        "dict",
        "list",
        "set",
        "tuple",
        "round",
        "min",
        "max",
        "sum",
        "super",
        "isinstance",
        "getattr",
        "setattr",
        "range",
        "enumerate",
        "zip",
        "any",
        "all",
    ]),
    typescript: new Set([
        "Number",
        "String",
        "Boolean",
        "Date",
        "Math",
        "Buffer",
        "Promise",
        "Record",
        "Map",
        "Set",
        "Error",
        "JSON",
        "console",
    ]),
    rust: new Set([
        "Ok",
        "Err",
        "Some",
        "None",
        "Vec",
        "Option",
        "Result",
        "String",
        "Box",
        "Arc",
        "Duration",
    ]),
    sql: new Set([
        "NOW",
        "SUM",
        "COUNT",
        "COALESCE",
        "CURRENT_SETTING",
        "NULLIF",
        "GREATEST",
        "LEAST",
    ]),
    lua: new Set(["tonumber", "tostring", "redis", "KEYS", "ARGV"]),
};

const LITERAL_CONSTANTS = new Set([
    "True",
    "False",
    "None",
    "true",
    "false",
    "null",
    "undefined",
    "nil",
]);

const SQL_TYPES = new Set([
    "BIGSERIAL",
    "BIGINT",
    "INTEGER",
    "INT",
    "SMALLINT",
    "NUMERIC",
    "DECIMAL",
    "VARCHAR",
    "TEXT",
    "BOOLEAN",
    "TIMESTAMPTZ",
    "TIMESTAMP",
    "UUID",
    "JSONB",
    "JSON",
    "INTERVAL",
    "TRIGGER",
    "PLPGSQL",
]);

const TS_PRIMITIVE_TYPES = new Set([
    "string",
    "number",
    "boolean",
    "void",
    "never",
    "unknown",
    "any",
    "bigint",
]);

const RUST_PRIMITIVE_TYPES = new Set([
    "i8",
    "i16",
    "i32",
    "i64",
    "isize",
    "u8",
    "u16",
    "u32",
    "u64",
    "usize",
    "f32",
    "f64",
    "bool",
    "str",
]);

function normalizeLang(lang: string): string {
    const lower = lang.toLowerCase().trim();
    if (lower === "py") return "python";
    if (lower === "ts" || lower === "tsx" || lower === "js") return "typescript";
    if (lower === "rs") return "rust";
    if (lower === "postgres" || lower === "postgresql" || lower === "plpgsql") {
        return "sql";
    }
    if (lower === "yml") return "yaml";
    return lower;
}

function tokenizeArchitectureLine(line: string): SyntaxToken[] {
    const tokens: SyntaxToken[] = [];
    const regex = /([┌┐└┘─│├┤┬┴┼▼▲▶◀→←═║╔╗╚╝]+|\[[^\]]+\]|"[^"]*"|\([^)]+\))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({
                type: "plain",
                value: line.slice(lastIndex, match.index),
            });
        }
        const value = match[0];
        if (value.startsWith("[")) {
            tokens.push({ type: "function", value });
        } else if (value.startsWith('"')) {
            tokens.push({ type: "string", value });
        } else if (value.startsWith("(")) {
            tokens.push({ type: "comment", value });
        } else {
            tokens.push({ type: "diagram", value });
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
        tokens.push({ type: "plain", value: line.slice(lastIndex) });
    }
    return tokens;
}

function tokenizeYamlLine(line: string): SyntaxToken[] {
    const commentIdx = line.indexOf("#");
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";
    const tokens: SyntaxToken[] = [];

    const keyMatch = /^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(:)(.*)$/.exec(codePart);
    if (keyMatch) {
        if (keyMatch[1]) tokens.push({ type: "plain", value: keyMatch[1] });
        tokens.push({ type: "keyword", value: keyMatch[2] });
        tokens.push({ type: "operator", value: keyMatch[3] });
        const rest = keyMatch[4];
        if (rest) {
            const valTokens = tokenizeGenericLine(rest, "yaml");
            tokens.push(...valTokens);
        }
    } else if (codePart) {
        tokens.push(...tokenizeGenericLine(codePart, "yaml"));
    }

    if (commentPart) {
        tokens.push({ type: "comment", value: commentPart });
    }
    return tokens;
}

function tokenizeGenericLine(line: string, lang: string): SyntaxToken[] {
    const tokens: SyntaxToken[] = [];
    const keywords = KEYWORDS[lang] ?? new Set<string>();
    const builtins = BUILTINS[lang] ?? new Set<string>();
    const isSql = lang === "sql";
    const isPython = lang === "python";
    const isRust = lang === "rust";
    const isTs = lang === "typescript";
    const isLua = lang === "lua";

    let i = 0;
    const n = line.length;

    while (i < n) {
        const ch = line[i];
        const next = i + 1 < n ? line[i + 1] : "";

        // Line comments
        if (
            (isPython && ch === "#") ||
            ((isSql || isLua) && ch === "-" && next === "-") ||
            ((isTs || isRust || lang === "go") && ch === "/" && next === "/")
        ) {
            tokens.push({ type: "comment", value: line.slice(i) });
            break;
        }

        // Decorators / attributes / SQL positional parameters
        if (
            (isPython && ch === "@") ||
            (isRust && ch === "#" && next === "[") ||
            (isSql && ch === "$" && /[0-9]/.test(next))
        ) {
            let end = i + 1;
            if (isRust && ch === "#") {
                const close = line.indexOf("]", i);
                end = close >= 0 ? close + 1 : n;
            } else {
                while (end < n && /[A-Za-z0-9_.]/.test(line[end])) end++;
            }
            tokens.push({ type: "decorator", value: line.slice(i, end) });
            i = end;
            continue;
        }

        // Strings (double, single, backtick)
        if (ch === '"' || ch === "'" || ch === "`") {
            const quote = ch;
            let end = i + 1;
            while (end < n) {
                if (line[end] === "\\" && end + 1 < n) {
                    end += 2;
                    continue;
                }
                if (line[end] === quote) {
                    end++;
                    break;
                }
                end++;
            }
            tokens.push({ type: "string", value: line.slice(i, end) });
            i = end;
            continue;
        }

        // Numbers
        if (
            /[0-9]/.test(ch) &&
            (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))
        ) {
            let end = i + 1;
            while (end < n && /[0-9._xXa-fA-F]/.test(line[end])) end++;
            tokens.push({ type: "number", value: line.slice(i, end) });
            i = end;
            continue;
        }

        // Identifiers / keywords / types / functions
        if (/[A-Za-z_]/.test(ch)) {
            let end = i + 1;
            while (end < n && /[A-Za-z0-9_!]/.test(line[end])) end++;
            const word = line.slice(i, end);
            const upperWord = word.toUpperCase();

            // Peek ahead for function call or macro
            let peek = end;
            while (peek < n && line[peek] === " ") peek++;
            const isCall = line[peek] === "(";

            if (isSql && keywords.has(upperWord)) {
                tokens.push({ type: "keyword", value: word });
            } else if (isSql && SQL_TYPES.has(upperWord)) {
                tokens.push({ type: "type", value: word });
            } else if (isSql && builtins.has(upperWord)) {
                tokens.push({ type: "builtin", value: word });
            } else if (keywords.has(word)) {
                tokens.push({ type: "keyword", value: word });
            } else if (LITERAL_CONSTANTS.has(word)) {
                tokens.push({ type: "number", value: word });
            } else if (builtins.has(word)) {
                tokens.push({ type: "builtin", value: word });
            } else if (
                (isTs && TS_PRIMITIVE_TYPES.has(word)) ||
                (isRust && RUST_PRIMITIVE_TYPES.has(word))
            ) {
                tokens.push({ type: "type", value: word });
            } else if (word.endsWith("!")) {
                tokens.push({ type: "function", value: word });
            } else if (isCall) {
                tokens.push({ type: "function", value: word });
            } else if (
                /^[A-Z][A-Za-z0-9_]*$/.test(word) &&
                !/^[A-Z0-9_]+$/.test(word)
            ) {
                tokens.push({ type: "type", value: word });
            } else {
                tokens.push({ type: "plain", value: word });
            }

            i = end;
            continue;
        }

        // Multi-char & single-char operators
        if (/[=<>!+\-*/%&|^~:?]/.test(ch)) {
            let end = i + 1;
            if (
                end < n &&
                ["==", "!=", "<=", ">=", "->", "=>", "::", "&&", "||", "+=", "-=", "<>"].includes(
                    ch + line[end],
                )
            ) {
                end++;
                if (end < n && line[end] === "=") end++;
            }
            tokens.push({ type: "operator", value: line.slice(i, end) });
            i = end;
            continue;
        }

        // Everything else (spaces, braces, commas, dots, semicolons)
        let end = i + 1;
        while (
            end < n &&
            !/[A-Za-z0-9_"'`#@$=<>!+\-*/%&|^~:?]/.test(line[end])
        ) {
            end++;
        }
        tokens.push({ type: "plain", value: line.slice(i, end) });
        i = end;
    }

    return tokens;
}

export function tokenizeCodeLines(
    content: string,
    language: string,
): SyntaxToken[][] {
    const lang = normalizeLang(language);
    const lines = content.split("\n");

    return lines.map((line) => {
        if (lang === "architecture" || lang === "diagram") {
            return tokenizeArchitectureLine(line);
        }
        if (lang === "yaml") {
            return tokenizeYamlLine(line);
        }
        return tokenizeGenericLine(line, lang);
    });
}
