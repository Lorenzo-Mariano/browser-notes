import { SearchResults } from "../../components/search-results";
import { searchAtom } from "../pdf-atoms";
import { searchPdf } from "../utils/func";
import styles from "./search.module.scss";
import { useAtom, useSetAtom } from "jotai";
import { Search as SearchIcon } from "lucide-react";
import type { TextResult } from "pdf-parse";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFetcher } from "react-router";
import type { GridImperativeAPI } from "react-window";
import { controlsAtom } from "~/app-atoms";

export function Search({
    gridRef,
    text,
}: {
    text: TextResult | null;
    gridRef: GridImperativeAPI | null;
}) {
    const searchBarRef = useRef<HTMLInputElement>(null);

    const fetcher = useFetcher();
    const setControlsState = useSetAtom(controlsAtom);
    const [search, setSearch] = useAtom(searchAtom);
    const [showModal, setShowModal] = useState(false);

    const rootRef = useRef<HTMLDivElement>(null);

    function focusSearchBar(event: KeyboardEvent) {
        if (event.key === "/") {
            event.preventDefault();
            searchBarRef.current?.focus();
        }
    }

    useEffect(() => {
        rootRef.current = document.querySelector("#modal-root");

        if (searchBarRef.current) {
            window.addEventListener("keyup", focusSearchBar);
        }

        return () => {
            removeEventListener("keyup", focusSearchBar);
        };
    }, []);

    if (!rootRef.current) {
        console.log("No modal root found, not rendering search component");
        return;
    }

    return (
        <fetcher.Form
            className={styles.searchForm}
            onSubmit={() => {
                if (text) {
                    console.log("text layer has");

                    setSearch((prev) => ({
                        ...prev,
                        matches: searchPdf(search.query, text),
                    }));

                    setShowModal(true);
                }
            }}
        >
            <button type="submit">
                <SearchIcon />
            </button>

            <input
                contentEditable
                disabled={!text}
                type="text"
                ref={searchBarRef}
                placeholder="Search in this book..."
                onFocus={() =>
                    setControlsState((prev) => ({ ...prev, hide: false }))
                }
                onKeyUp={(e) => {
                    if (e.key === "Escape") {
                        e.currentTarget.blur();
                    }
                }}
                onChange={(e) =>
                    setSearch((prev) => {
                        return {
                            ...prev,
                            query: e.target.value,
                        };
                    })
                }
            />
            {showModal &&
                rootRef.current &&
                createPortal(
                    <SearchResults
                        gridRef={gridRef}
                        onClose={() => setShowModal(false)}
                    />,
                    rootRef.current,
                )}
        </fetcher.Form>
    );
}
