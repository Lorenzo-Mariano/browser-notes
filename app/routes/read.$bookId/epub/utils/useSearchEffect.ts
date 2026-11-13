import { cfiAtom, searchAtom } from "../epub-atoms";
import {
    clearHighlights,
    highlightSearchResults,
    type SearchResult,
} from "./highlight";
import type { Rendition } from "epubjs";
import { useAtom, useSetAtom } from "jotai";
import { useEffect, type RefObject } from "react";

type Props = {
    renditionRef: RefObject<Rendition | null>;
    prevResults: RefObject<SearchResult[]>;
};

export function useSearchEffect({ renditionRef, prevResults }: Props) {
    const [search, setSearch] = useAtom(searchAtom);
    const setLocation = useSetAtom(cfiAtom);

    useEffect(() => {
        clearHighlights(renditionRef.current, prevResults.current);

        if (!search.results.length) {
            setSearch((prev) => ({
                ...prev,
                currentIndex: 0,
            }));
            return;
        }

        highlightSearchResults(
            renditionRef.current,
            search.results,
            prevResults.current,
        );

        setSearch((prev) => ({
            ...prev,
            currentIndex: 0,
        }));

        setLocation(search.results[0].cfi);
    }, [search.results]);
}
