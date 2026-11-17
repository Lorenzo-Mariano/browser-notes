import { pageAtom, searchAtom } from "../pdf-atoms";
import { searchPdf } from "../utils/func";
import styles from "./search.module.scss";
import { useAtom, useSetAtom } from "jotai";
import { Search as SearchIcon } from "lucide-react";
import type { TextResult } from "pdf-parse";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFetcher } from "react-router";
import { controlsAtom } from "~/app-atoms";

export function Search({
    textRef,
}: {
    textRef: React.RefObject<TextResult | null>;
}) {
    const searchBarRef = useRef<HTMLInputElement>(null);

    const { Form } = useFetcher();
    const setControlsState = useSetAtom(controlsAtom);
    const [search, setSearch] = useAtom(searchAtom);
    const [showModal, setShowModal] = useState(false);

    function focusSearchBar(event: KeyboardEvent) {
        if (event.key === "/") {
            event.preventDefault();
            searchBarRef.current?.focus();
        }
    }

    useEffect(() => {
        if (searchBarRef.current) {
            window.addEventListener("keyup", focusSearchBar);
        }

        return () => {
            removeEventListener("keyup", focusSearchBar);
        };
    }, []);

    return (
        <Form
            className={styles.searchForm}
            onSubmit={() => {
                const textLayer = textRef.current;

                if (textLayer) {
                    console.log("text layer has");

                    setSearch((prev) => ({
                        ...prev,
                        matches: searchPdf(search.query, textLayer),
                    }));

                    setShowModal(true);
                }
            }}
        >
            <button type="submit">
                {/* <SearchIcon size={18} /> */}
                <SearchIcon />
            </button>

            <input
                contentEditable
                disabled={!textRef.current}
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
                createPortal(
                    <Results onClose={() => setShowModal(false)} />,
                    document.getElementById("modal-root")!,
                )}
        </Form>
    );
}

export function Results({ onClose }: { onClose: () => void }) {
    const [search, setSearch] = useAtom(searchAtom);
    const [_, setPageInfo] = useAtom(pageAtom);

    return (
        <div
            className={styles.modalShadow}
            id="matches"
            onClick={(e) => (e.target === e.currentTarget ? onClose() : null)}
        >
            <div className={styles.modal}>
                <h2>Search Results</h2>
                {search.matches.length ? (
                    <ul>
                        {search.matches.map((match, i) => (
                            <li key={i}>
                                <span>Page {match.page} - </span>
                                <button
                                    onClick={() => {
                                        setSearch((prev) => ({
                                            ...prev,
                                            focused: i,
                                        }));
                                        setPageInfo((prev) => {
                                            return {
                                                ...prev,
                                                current: match.page,
                                            };
                                        });
                                    }}
                                >
                                    {match.snippet}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div>
                        <span>No results found.</span>
                    </div>
                )}
            </div>
        </div>
    );
}
