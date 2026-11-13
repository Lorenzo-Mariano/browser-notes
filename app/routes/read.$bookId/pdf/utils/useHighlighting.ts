import { searchAtom } from "../pdf-atoms";
import { highlightPattern } from "./func";
import { useAtomValue } from "jotai";
import { useCallback } from "react";
import type { TextItem } from "react-pdf";

export function useHighlighting() {
    const search = useAtomValue(searchAtom);

    return useCallback(
        (textItem: TextItem) => {
            if (
                typeof search.focused === "number" &&
                search.matches[search.focused]
            ) {
                return highlightPattern(textItem.str, search.query);
            }

            return textItem.str;
        },
        [search.query, search.focused],
    );
}
