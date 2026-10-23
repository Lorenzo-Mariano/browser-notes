import type { SelectedMatch } from "./pdf-viewer";
import styles from "./pdf-viewer.module.scss";
import { Bookmark, NotebookPen, Search, ZoomIn, ZoomOut } from "lucide-react";
import { PDFParse, type TextResult } from "pdf-parse";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";

export function Controls(props: {
    pdf: string | Uint8Array;
    searchStr: string;
    setSearchStr: React.Dispatch<React.SetStateAction<string>>;
    spread: number;
    setSpread: React.Dispatch<React.SetStateAction<number>>;
    pageInfo: {
        total: number;
        current: number;
    };
    setPageInfo: React.Dispatch<
        React.SetStateAction<{
            current: number;
            total: number;
        }>
    >;
    selectedMatch: SelectedMatch | null;
    setSelectedMatch: (match: SelectedMatch) => void;
}) {
    const { Form } = useFetcher();
    const [jump, setJump] = useState(String(props.pageInfo.current));
    const textRef = useRef<TextResult>(null);

    useEffect(() => {
        let pdfParser: PDFParse | null = null;

        async function parseTask() {
            if (typeof props.pdf === "string") {
                pdfParser = new PDFParse({ url: props.pdf });
            } else {
                pdfParser = new PDFParse({ data: props.pdf });
            }

            try {
                const text = await pdfParser.getText();
                textRef.current = text;
            } catch (error) {
                console.error("Failed to load or search PDF:", error);
            } finally {
                await pdfParser.destroy();
                pdfParser = null;
            }
        }

        parseTask();

        return () => {
            textRef.current = null;
            if (pdfParser) {
                pdfParser.destroy();
            }
        };
    }, []);

    return (
        <div className={styles.controls}>
            <SearchGroup
                textRef={textRef}
                searchStr={props.searchStr}
                setSearchStr={props.setSearchStr}
                setPageInfo={props.setPageInfo}
                onSelectMatch={props.setSelectedMatch}
                selectedMatch={props.selectedMatch}
            />

            <div className={styles.group}>
                <Bookmark />
                <NotebookPen />
                <ZoomIn />
                <ZoomOut />
                <button
                    className={`${styles.spread} ${props.spread === 1 ? styles.selected : ""}`}
                    onClick={() => props.setSpread(1)}
                >
                    sgl
                </button>
                <button
                    className={`${styles.spread} ${props.spread === 2 ? styles.selected : ""}`}
                    onClick={() => props.setSpread(2)}
                >
                    dbl
                </button>
            </div>
            <div className={styles.group}>
                <Form
                    className={styles.pageSelect}
                    onSubmit={() => {
                        props.setPageInfo((prev) => {
                            return { ...prev, current: parseInt(jump) };
                        });
                    }}
                >
                    <span>Jump To: </span>
                    <input
                        className={styles.pageSelect}
                        type="number"
                        min={1}
                        max={props.pageInfo.total}
                        value={jump}
                        onChange={(e) => setJump(e.target.value)}
                    />
                    <span>
                        {" "}
                        Page {props.pageInfo.current} of {props.pageInfo.total}
                    </span>
                </Form>
            </div>
        </div>
    );
}

function SearchGroup({
    textRef,
    setPageInfo,
    searchStr,
    setSearchStr,
    selectedMatch,
    onSelectMatch,
}: {
    textRef: React.RefObject<TextResult | null>;
    searchStr: string;
    setSearchStr: React.Dispatch<React.SetStateAction<string>>;
    setPageInfo: React.Dispatch<
        React.SetStateAction<{
            current: number;
            total: number;
        }>
    >;
    selectedMatch: SelectedMatch | null;
    onSelectMatch: (match: SelectedMatch) => void;
}) {
    const searchBarRef = useRef<HTMLInputElement>(null);
    const matchesModal = useRef<HTMLDialogElement>(null);
    const { Form } = useFetcher();
    const [matches, setMatches] = useState<{ page: number; snippet: string }[]>(
        [],
    );

    function makeSnippet(
        pageText: string,
        query: string,
        matchIndex: number,
        context = 15,
    ) {
        const start = Math.max(0, matchIndex - context);
        const end = Math.min(
            pageText.length,
            matchIndex + query.length + context,
        );

        let snippet = pageText.slice(start, end).replace(/\s+/g, " ").trim();

        if (start > 0) snippet = `…${snippet}`;
        if (end < pageText.length) snippet = `${snippet}…`;

        return snippet;
    }

    type Match = {
        page: number;
        snippet: string;
        query: string;
    };

    function search(query: string, pdfContents: TextResult): Match[] {
        const normalizedQuery = query.toLowerCase().trim();
        const matches: Match[] = [];

        if (!normalizedQuery) {
            return matches;
        }

        for (const page of pdfContents.pages) {
            const pageText = page.text.toLowerCase();
            let searchFrom = 0;

            while (true) {
                const matchIndex = pageText.indexOf(
                    normalizedQuery,
                    searchFrom,
                );

                if (matchIndex === -1) {
                    break;
                }

                matches.push({
                    page: page.num,
                    query: normalizedQuery,
                    snippet: makeSnippet(
                        page.text,
                        normalizedQuery,
                        matchIndex,
                    ),
                });

                searchFrom = matchIndex + normalizedQuery.length;
            }
        }

        return matches;
    }

    function closeModal(e: PointerEvent) {
        if (e.target === matchesModal.current) {
            matchesModal.current?.close();
        }
    }

    function focusSearchBar(event: KeyboardEvent) {
        if (event.key === "/") {
            event.preventDefault();
            searchBarRef.current?.focus();
        }

        if (
            event.key === "Escape" &&
            document.activeElement === searchBarRef.current
        ) {
            event.preventDefault();
            searchBarRef.current?.blur();
        }
    }

    useEffect(() => {
        matchesModal.current = document.querySelector("#matches");
        searchBarRef.current = document.querySelector("#search");

        if (searchBarRef.current) {
            console.log(searchBarRef.current);
            window.addEventListener("keyup", focusSearchBar);
        }

        return () => {
            removeEventListener("click", closeModal);
            removeEventListener("keyup", focusSearchBar);
        };
    }, [matches]);

    return (
        <div className={styles.group}>
            <Form
                className={styles.searchForm}
                onSubmit={() => {
                    if (!textRef.current) {
                        console.log(
                            "User is trying to search but textRef is null atm",
                        );
                        return;
                    }

                    setMatches(search(searchStr, textRef.current));

                    if (!matchesModal.current) {
                        alert("matchesModal ref is null.");
                        return;
                    }

                    matchesModal.current.showModal();
                }}
            >
                <button type="submit">
                    <Search size={18} />
                </button>
                <input
                    id="search"
                    type="text"
                    ref={searchBarRef}
                    placeholder="Search in this book..."
                    onChange={(e) => setSearchStr(e.target.value)}
                />
                <dialog
                    id="matches"
                    onClick={(e) => {
                        e.target === e.currentTarget
                            ? e.currentTarget.close()
                            : null;
                    }}
                >
                    <h2>Search Results</h2>
                    {matches.length ? (
                        <ul>
                            {matches.map((match, i) => (
                                <li key={i}>
                                    <span>Page {match.page} - </span>
                                    <button
                                        onClick={() => {
                                            onSelectMatch(match);
                                            setPageInfo((prev) => ({
                                                ...prev,
                                                current: match.page,
                                            }));
                                        }}
                                    >
                                        {match.snippet}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div>
                            <span>No results were found.</span>
                        </div>
                    )}
                </dialog>
            </Form>
        </div>
    );
}
