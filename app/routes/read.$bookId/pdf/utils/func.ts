import type { TextResult } from "pdf-parse";

export type Match = { page: number; snippet: string };

export function genBatch(
    pages: { current: number; total: number },
    spread: number,
    bufferSize = 10 * spread, // ten taps before making new batch
) {
    const startingPage = Math.max(1, pages.current - (spread + 1) - bufferSize);
    const endPage = Math.min(pages.total, pages.current + bufferSize);

    return Array.from(
        { length: bufferSize * 2 + spread },
        (_, index) => startingPage + index,
    ).filter((page) => page <= endPage);
}

export function makeSnippet(
    pageText: string,
    query: string,
    matchIndex: number,
    context = 15,
) {
    const start = Math.max(0, matchIndex - context);
    const end = Math.min(pageText.length, matchIndex + query.length + context);

    let snippet = pageText.slice(start, end).replace(/\s+/g, " ").trim();

    if (start > 0) snippet = `…${snippet}`;
    if (end < pageText.length) snippet = `${snippet}…`;

    return snippet;
}

export function searchPdf(query: string, pdfContents: TextResult): Match[] {
    const normalizedQuery = query.toLowerCase().trim();
    const matches: Match[] = [];

    if (!normalizedQuery) {
        return matches;
    }

    for (const page of pdfContents.pages) {
        const pageText = page.text.toLowerCase();
        let searchFrom = 0;

        while (true) {
            const matchIndex = pageText.indexOf(normalizedQuery, searchFrom);

            if (matchIndex === -1) {
                break;
            }

            matches.push({
                page: page.num,
                snippet: makeSnippet(page.text, normalizedQuery, matchIndex),
            });

            searchFrom = matchIndex + normalizedQuery.length;
        }
    }

    return matches;
}

export function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlightPattern(text: string, pattern: string) {
    if (!pattern) {
        return text;
    }

    const regex = new RegExp(`(${escapeRegExp(pattern)})`, "gi");

    return text.replace(regex, (value) => `<mark>${value}</mark>`);
}
