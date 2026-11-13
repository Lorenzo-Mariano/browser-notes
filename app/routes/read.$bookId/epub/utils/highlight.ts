import type { Rendition } from "epubjs";

export type SearchResult = {
    cfi: string;
    excerpt: string;
};

export function clearHighlights(
    rendition: Rendition | null,
    prevResults: SearchResult[],
) {
    if (!rendition) return;

    prevResults.forEach(({ cfi }) => {
        rendition.annotations.remove(cfi, "highlight");
    });

    prevResults = [];
}

export function highlightSearchResults(
    rendition: Rendition | null,
    results: SearchResult[],
    prevResults: SearchResult[],
) {
    if (!rendition) return;

    results.forEach(({ cfi }) => {
        rendition.annotations.add("highlight", cfi);
    });

    prevResults = results;
}
